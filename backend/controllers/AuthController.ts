import { JWT_SECRET } from "../config";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import axios from "axios";
import { db, User } from "../db";
import { createNotification } from "./NotificationController";
import { sendEmail, getOTPTemplate, generateOTP } from "../utils/emailUtils";
import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from "otplib";
import QRCode from "qrcode";

const authenticator = new TOTP({
  crypto: new NobleCryptoPlugin(),
  base32: new ScureBase32Plugin(),
});

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

const DEMO_ACCOUNTS: Record<string, string> = {
  admin: "demo.admin@cafedev.com",
  barista: "demo.barista@cafedev.com",
  customer: "demo.customer@cafedev.com",
};
const DEMO_EMAILS = new Set(Object.values(DEMO_ACCOUNTS));
const isDemoModeEnabled = () => process.env.DEMO_MODE === "true";

export const getDemoStatus = async (_req: Request, res: Response) => {
  const enabled = isDemoModeEnabled();
  res.json({
    enabled,
    roles: enabled ? ["admin", "barista", "customer"] : [],
  });
};

export const demoLogin = async (req: Request, res: Response) => {
  try {
    if (!isDemoModeEnabled()) {
      return res.status(403).json({ error: "Demo mode is disabled" });
    }

    const role = String(req.body.role || "").toLowerCase().trim();
    const email = DEMO_ACCOUNTS[role];
    if (!email) {
      return res.status(400).json({ error: "Invalid demo role. Use admin, barista, or customer." });
    }

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return res.status(404).json({ error: `Demo ${role} account is not seeded yet.` });
    }

    const token = jwt.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    await User.findByIdAndUpdate(user._id, { lastVisit: new Date() });

    const { password: _, twoFactorSecret: __, backupCodes: ___, ...userWithoutSecrets } = user as any;

    res.json({
      user: {
        ...userWithoutSecrets,
        id: user._id.toString(),
      },
      token,
    });
  } catch (error: any) {
    console.error("[DemoLogin] Error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const requestEmailOTP = async (req: any, res: Response) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "Email is required" });

    // Spam protection: check for recent requests (within last 60 seconds)
    const recentVerification = await db.findOne("verifications", { 
      email, 
      type: "email",
      createdAt: { $gte: new Date(Date.now() - 60000) } 
    });

    if (recentVerification) {
      return res.status(429).json({ error: "Please wait 60 seconds before requesting a new code." });
    }

    const otp = generateOTP();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 5);

    await db.insert("verifications", {
      email,
      otp,
      type: "email",
      expiry,
      verified: false,
      createdAt: new Date()
    });

    const success = await sendEmail(
      email, 
      "CafeDev Verification Code", 
      getOTPTemplate(otp)
    );

    if (success) {
      res.json({ message: "Verification code sent to your email", email });
    } else {
      res.status(500).json({ error: "Failed to send email. Please check your email address." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const requestPasswordResetOTP = async (req: any, res: Response) => {
  try {
    const email = req.body.email?.toLowerCase().trim();
    if (!email) return res.status(400).json({ error: "Email is required" });

    // Check if user exists
    const user = await db.findOne("users", { email });
    if (!user) {
      // For security, don't reveal if user exists or not, but in this specific app we can be more transparent
      return res.status(404).json({ error: "Account with this email does not exist." });
    }

    // Spam protection: check for recent requests
    const recentVerification = await db.findOne("verifications", { 
      email, 
      type: "password-reset",
      createdAt: { $gte: new Date(Date.now() - 60000) } 
    });

    if (recentVerification) {
      return res.status(429).json({ error: "Please wait 60 seconds before requesting a new code." });
    }

    const otp = generateOTP();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 10); // 10 mins for reset

    await db.insert("verifications", {
      email,
      otp,
      type: "password-reset",
      expiry,
      verified: false,
      createdAt: new Date()
    });

    const success = await sendEmail(
      email, 
      "CafeDev Password Reset", 
      `
        <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border-radius: 24px; background-color: #ffffff; border: 1px solid #e5e7eb;">
          <h2 style="color: #111827; margin-bottom: 20px;">Reset Your Password</h2>
          <p style="color: #4b5563; margin-bottom: 25px;">You requested a password reset. Use the code below to set a new password:</p>
          <div style="background-color: #f9fafb; border-radius: 16px; padding: 30px; text-align: center; margin-bottom: 25px;">
            <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #111827;">${otp}</span>
          </div>
          <p style="color: #6b7280; font-size: 14px;">This code expires in 10 minutes. If you didn't request this, you can ignore this email.</p>
        </div>
      `
    );

    if (success) {
      res.json({ message: "Password reset code sent to your email", email });
    } else {
      res.status(500).json({ error: "Failed to send email. Please try again." });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyPasswordResetOTP = async (req: any, res: Response) => {
  try {
    const { otp } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const verification = await db.findOne("verifications", { 
      email, 
      otp, 
      type: "password-reset",
      verified: false 
    });

    if (!verification) {
      return res.status(400).json({ error: "Invalid reset code" });
    }

    if (new Date(verification.expiry) < new Date()) {
      return res.status(400).json({ error: "Reset code has expired" });
    }

    // Return a temporary "reset token" or just mark it as verified for the next step
    // For simplicity, we'll just check verified: true in the final step
    await db.update("verifications", verification.id, { verified: true });

    res.json({ message: "Code verified successfully! You can now reset your password." });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req: any, res: Response) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    console.log(`[ResetPassword] Attempting to reset password for ${email}`);

    // Verify the code was actually verified by the previous step
    const verification = await db.findOne("verifications", {
      email: email.toLowerCase().trim(),
      otp,
      type: "password-reset",
      verified: true
    });

    if (!verification) {
      console.log(`[ResetPassword] No verified code found for ${email}`);
      return res.status(400).json({ error: "Please verify your code first" });
    }

    const user = await db.findOne("users", { email: email.toLowerCase().trim() });
    if (!user) {
      console.log(`[ResetPassword] User ${email} not found`);
      return res.status(404).json({ error: "User not found" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    console.log(`[ResetPassword] Hashed new password for ${email}. Hash length: ${hashedPassword.length}`);
    
    // Use Mongoose model directly for more robust update
    const userModel = await User.findById(user.id);
    if (!userModel) {
      console.error(`[ResetPassword] User model not found for ID: ${user.id}`);
      return res.status(404).json({ error: "User not found" });
    }
    
    userModel.password = hashedPassword;
    userModel.isEmailVerified = true;
    await userModel.save();
    
    console.log(`[ResetPassword] Updated user ${user.id} password and verification status via save()`);

    // Mark verification as fully consumed
    await db.delete("verifications", verification.id);

    res.json({ message: "Password reset successful! You can now log in with your new password." });
  } catch (error: any) {
    console.error(`[ResetPassword] Error:`, error);
    res.status(500).json({ error: error.message });
  }
};

export const verifyEmailOTP = async (req: any, res: Response) => {
  try {
    const { otp } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    if (!email || !otp) {
      return res.status(400).json({ error: "Email and OTP are required" });
    }

    const verification = await db.findOne("verifications", { 
      email, 
      otp, 
      type: "email",
      verified: false 
    });

    if (!verification) {
      return res.status(400).json({ error: "Invalid verification code" });
    }

    if (new Date(verification.expiry) < new Date()) {
      return res.status(400).json({ error: "Verification code has expired" });
    }

    await db.update("verifications", verification.id, { verified: true });

    // Update user: find by email and activate
    const user = await db.findOne("users", { email });
    if (user) {
      const userModel = await User.findById(user.id);
      if (userModel) {
        userModel.isEmailVerified = true;
        userModel.points = (userModel.points || 0) + 50;
        await userModel.save();
        
        await createNotification({
          title: "Email Verified!",
          message: "Welcome to CafeDev! You've earned 50 bonus points.",
          type: "success",
          category: "message",
          userId: user.id
        });

        // Generate token for auto-login
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "7d" });
        const { password: _, ...userWithoutPassword } = userModel.toObject();
        
        return res.json({ 
          message: "Email verified successfully!", 
          user: { ...userWithoutPassword, id: user.id },
          token 
        });
      }
    }

    res.json({ message: "Email verified successfully!" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};



export const getGoogleAuthUrl = async (req: Request, res: Response) => {
  try {
    let baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
    
    // Clean up baseUrl
    baseUrl = baseUrl.trim().replace(/\/$/, "");
    
    // Force HTTPS in production environment if not already
    if (!baseUrl.startsWith('http://localhost') && baseUrl.startsWith('http://')) {
      baseUrl = baseUrl.replace('http://', 'https://');
    }
    
    const redirectUri = `${baseUrl}/api/auth/google/callback`;
    
    console.log("[GoogleAuth] Generating URL. Base:", baseUrl, "Redirect:", redirectUri);
    
    const url = googleClient.generateAuthUrl({
      access_type: "offline",
      scope: [
        "https://www.googleapis.com/auth/userinfo.profile",
        "https://www.googleapis.com/auth/userinfo.email",
      ],
      redirect_uri: redirectUri,
      prompt: 'consent'
    });
    res.json({ url });
  } catch (error: any) {
    console.error("[GoogleAuth] Error generating URL:", error);
    res.status(500).json({ error: error.message });
  }
};

export const googleCallback = async (req: Request, res: Response) => {
  let baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
  
  baseUrl = baseUrl.trim().replace(/\/$/, "");
  
  if (!baseUrl.startsWith('http://localhost') && baseUrl.startsWith('http://')) {
    baseUrl = baseUrl.replace('http://', 'https://');
  }
  
  const redirectUri = `${baseUrl}/api/auth/google/callback`;
  
  try {
    const { code } = req.query;
    
    if (!code) {
      console.error("[GoogleAuth] Callback hit without code parameter");
      throw new Error("Missing required parameter: code");
    }
    
    console.log("[GoogleAuth] Processing callback with redirectUri:", redirectUri);
    
    const { tokens } = await googleClient.getToken({
      code: code as string,
      redirect_uri: redirectUri,
    });
    
    const googleUserRes = await axios.get(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      }
    );

    const googleUser = googleUserRes.data;
    const email = googleUser.email?.toLowerCase().trim();

    // Check if user exists
    let user = await db.findOne("users", { email });

    // Define owner emails that should automatically get admin role
    const ownerEmails = ["dketkhut@gmail.com", "admin@coffee.com"];
    const isOwner = ownerEmails.includes(email);

    if (!user) {
      // Create new user
      user = await db.insert("users", {
        name: googleUser.name,
        email: email,
        password: await bcrypt.hash(Math.random().toString(36), 10),
        role: isOwner ? "admin" : "customer",
        status: "Active",
        points: 0,
        totalSpent: 0,
        lastVisit: new Date(),
        membershipLevel: "Bronze",
        image: googleUser.picture,
        isEmailVerified: true,
      });
    } else {
      // Update last visit and ensure owner has admin role
      const userModel = await User.findById(user.id);
      if (userModel) {
        userModel.lastVisit = new Date();
        if (isOwner && userModel.role !== "admin") {
          userModel.role = "admin" as any;
        }
        userModel.isEmailVerified = true;
        if (googleUser.picture) userModel.image = googleUser.picture;
        await userModel.save();
        user = { ...userModel.toObject(), id: userModel._id.toString() };
      }
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, {
      expiresIn: "7d",
    });

    console.log(`[GoogleAuth] Successfully authenticated user: ${email}, Role: ${user.role}, ID: ${user.id}`);

    const userData = {
      user: {
        ...user,
        id: user.id || user._id,
      },
      token,
    };

    // Send success message to parent window and close popup
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_SUCCESS', 
                payload: ${JSON.stringify(userData)} 
              }, '*');
              setTimeout(function() { window.close(); }, 500);
            } else {
              var payload = ${JSON.stringify(userData)};
              localStorage.setItem('token', payload.token);
              localStorage.setItem('user', JSON.stringify(payload.user));
              window.location.href = ['admin', 'manager'].includes(payload.user.role) ? '/admin' : '/';
            }
          </script>
          <div style="font-family: sans-serif; text-align: center; padding-top: 50px;">
            <h2>Authentication successful!</h2>
            <p>This window will close automatically.</p>
          </div>
        </body>
      </html>
    `);
  } catch (error: any) {
    console.error("Google Auth Error:", error);
    const errorMessage = error.response?.data?.error_description || error.message;
    res.status(500).send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_ERROR', 
                error: ${JSON.stringify(errorMessage)} 
              }, '*');
              setTimeout(function() { window.close(); }, 3000);
            }
          </script>
          <div style="font-family: sans-serif; text-align: center; padding-top: 50px; color: #dc2626;">
            <h2>Authentication failed</h2>
            <p>${errorMessage}</p>
            <p>This window will close in 3 seconds.</p>
          </div>
        </body>
      </html>
    `);
  }
};

export const signup = async (req: Request, res: Response) => {
  try {
    const { name, password, locationId } = req.body;
    const email = req.body.email?.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await db.findOne("users", { email });
    if (existingUser) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user (initially unverified)
    const user = await db.insert("users", {
      name,
      email,
      password: hashedPassword,
      role: "customer",
      status: "Active",
      locationId: locationId || undefined,
      locationIds: locationId ? [locationId] : [],
      points: 0,
      totalSpent: 0,
      lastVisit: new Date(),
      membershipLevel: "Bronze",
      isEmailVerified: false,
    });

    // Send OTP immediately
    const otp = generateOTP();
    const expiry = new Date();
    expiry.setMinutes(expiry.getMinutes() + 5);

    await db.insert("verifications", {
      userId: user.id,
      email,
      otp,
      type: "email",
      expiry,
      verified: false,
      createdAt: new Date()
    });

    await sendEmail(email, "CafeDev Verification Code", getOTPTemplate(otp));

    const { password: _, ...userWithoutPassword } = user;

    res.status(201).json({
      message: "Registration successful! Please check your email for the verification code.",
      requiresVerification: true,
      user: {
        ...userWithoutPassword,
        id: user.id || user._id,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const password = req.body.password;
    const email = req.body.email?.toLowerCase().trim();
    
    console.log(`[Login] Attempting login for ${email}`);
    
    // Explicitly select password since we often exclude it
    const user = await User.findOne({ email }).select("+password +status +isEmailVerified").lean();

    if (!user) {
      console.log(`[Login] User not found: "${email}"`);
      return res.status(401).json({ error: "Invalid login credentials" });
    }

    console.log(`[Login] User found: ${user._id}, Verified: ${user.isEmailVerified}, Status: ${user.status}`);

    const isMatch = await bcrypt.compare(password, user.password);
    console.log(`[Login] Password check for ${email}: ${isMatch ? 'MATCH' : 'MISMATCH'} (Password provided: ${password ? 'Yes' : 'No'}, Hash exists: ${user.password ? 'Yes' : 'No'})`);

    if (!isMatch) {
      return res.status(401).json({ error: "Invalid login credentials" });
    }

    if (!user.isEmailVerified) {
      console.log(`[Login] User email not verified: ${email}`);
      return res.status(403).json({ 
        error: "Email not verified", 
        requiresVerification: true,
        email: user.email 
      });
    }

    if (user.status && user.status.toLowerCase() === "inactive") {
      return res.status(403).json({ error: "Account is disabled" });
    }

    if (user.twoFactorEnabled) {
      // Create a temporary "pre-auth" token that only allows 2FA verification
      const preAuthToken = jwt.sign({ id: user._id.toString(), isPreAuth: true }, JWT_SECRET, {
        expiresIn: "10m",
      });

      return res.json({
        requires2FA: true,
        preAuthToken,
      });
    }

    const token = jwt.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    await User.findByIdAndUpdate(user._id, { lastVisit: new Date() });

    const { password: _, ...userWithoutPassword } = user;

    res.json({
      user: {
        ...userWithoutPassword,
        id: user._id.toString(),
      },
      token,
    });
  } catch (error: any) {
    console.error("[Login] Error:", error);
    res.status(500).json({ error: error.message });
  }
};

export const logout = async (req: Request, res: Response) => {
  res.json({ message: "Logged out successfully" });
};

export const setup2FA = async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    if (DEMO_EMAILS.has(user.email?.toLowerCase())) {
      return res.status(403).json({ error: "2FA cannot be enabled on demo accounts" });
    }

    // Generate a new secret if not already set or if forcing re-setup
    const secret = authenticator.generateSecret();
    const uri = authenticator.toURI({ label: user.email, issuer: "CafeDev", secret });
    const qrCodeData = await QRCode.toDataURL(uri);

    // Don't save yet, wait for verification
    res.json({
      secret,
      qrCode: qrCodeData,
      uri
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyAndEnable2FA = async (req: any, res: Response) => {
  try {
    const { secret, token } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const verifyResult: any = await authenticator.verify(token, { secret });
    const isValid = verifyResult.valid;
    if (!isValid) {
      return res.status(400).json({ error: "Invalid verification code" });
    }

    // Generate backup codes
    const backupCodes = Array.from({ length: 10 }, () => Math.random().toString(36).substring(2, 10).toUpperCase());
    const hashedBackupCodes = await Promise.all(backupCodes.map(code => bcrypt.hash(code, 10)));

    user.twoFactorEnabled = true;
    user.twoFactorSecret = secret;
    user.backupCodes = hashedBackupCodes;
    await user.save();

    res.json({
      message: "Two-factor authentication enabled successfully",
      backupCodes
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const disable2FA = async (req: any, res: Response) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid password" });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.backupCodes = [];
    await user.save();

    res.json({ message: "Two-factor authentication disabled successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const verifyLogin2FA = async (req: any, res: Response) => {
  try {
    const { token, preAuthToken } = req.body;
    
    let decoded: any;
    try {
      decoded = jwt.verify(preAuthToken, JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ error: "Session expired, please login again" });
    }

    if (!decoded.isPreAuth) {
      return res.status(401).json({ error: "Invalid authentication attempt" });
    }

    const user = await User.findById(decoded.id).select("+twoFactorSecret +backupCodes");
    if (!user || !user.twoFactorEnabled) {
      return res.status(404).json({ error: "Verification failed" });
    }

    // Check TOTP token
    const verifyResult: any = await authenticator.verify(token, { secret: user.twoFactorSecret! });
    const isValid = verifyResult.valid;
    
    // Check backup codes if not a valid TOTP
    let isBackupUsed = false;
    if (!isValid && user.backupCodes && user.backupCodes.length > 0) {
      for (let i = 0; i < user.backupCodes.length; i++) {
        const match = await bcrypt.compare(token, user.backupCodes[i]);
        if (match) {
          user.backupCodes.splice(i, 1);
          await user.save();
          isBackupUsed = true;
          break;
        }
      }
    }

    if (!isValid && !isBackupUsed) {
      return res.status(400).json({ error: "Invalid verification code" });
    }

    // All good, generate real token
    const authToken = jwt.sign({ id: user._id.toString() }, JWT_SECRET, {
      expiresIn: "7d",
    });

    const { password: _, twoFactorSecret: __, backupCodes: ___, ...userWithoutSecrets } = user.toObject();

    res.json({
      user: {
        ...userWithoutSecrets,
        id: user._id.toString(),
      },
      token: authToken,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const changePassword = async (req: any, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await db.findById("users", req.user.id);

    if (user && DEMO_EMAILS.has(user.email?.toLowerCase())) {
      return res.status(403).json({ error: "Password cannot be changed on demo accounts" });
    }

    if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ error: "Invalid current password" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    await db.update("users", user.id, { password: hashedPassword });

    res.json({ message: "Password changed successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const getProfile = async (req: any, res: Response) => {
  try {
    let user = await db.findById("users", req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Data Repair: If user has points but 0 totalSpent, estimate it based on 10 pts = $1 ratio
    if (user.role === "customer" && (user.points || 0) > 0 && (user.totalSpent || 0) <= 0) {
      const estimatedSpent = Number((user.points / 10).toFixed(2));
      user = await db.update("users", user.id, { totalSpent: estimatedSpent });
    }

    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const updateProfile = async (req: any, res: Response) => {
  try {
    const { name, image, phone, bio, notificationPreferences } = req.body;
    const email = req.body.email?.toLowerCase().trim();
    const userId = req.user.id;

    // Check if email is being changed and if it's already taken
    if (email) {
      const existingUser = await db.findOne("users", { email });
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ error: "Email already in use" });
      }
    }

    const updateData: any = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (image !== undefined) updateData.image = image;
    if (phone !== undefined) updateData.phone = phone;
    if (bio !== undefined) updateData.bio = bio;
    if (notificationPreferences !== undefined) updateData.notificationPreferences = notificationPreferences;

    console.log("Updating profile for user:", userId, "with data:", updateData);
    const updatedUser = await db.update("users", userId, updateData);
    console.log("Updated user result:", updatedUser);

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const { password: _, ...userWithoutPassword } = updatedUser;
    res.json({
      message: "Profile updated successfully",
      user: userWithoutPassword
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const redeemPoints = async (req: any, res: Response) => {
  try {
    const { cost, rewardName, locationId } = req.body;
    const userId = req.user.id;
    const user = await db.findById("users", userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if ((user.points || 0) < cost) {
      return res.status(400).json({ error: "Insufficient points" });
    }

    const newPoints = user.points - cost;
    const updatedUser = await db.update("users", userId, { points: newPoints });

    // Create redemption record for staff to see
    await db.insert("redemptions", {
      userId,
      userName: user.name,
      rewardName,
      cost,
      locationId: locationId || user.locationId,
      status: "Pending",
      redeemedAt: new Date()
    });

    // Notify staff about new redemption
    await createNotification({
      title: "New Reward Redemption",
      message: `${user.name} redeemed ${rewardName}.`,
      type: "info",
      category: "order", // Redemptions are treated as order-related alerts for staff
      locationId: locationId || user.locationId,
      link: "/staff"
    });

    const { password: _, ...userWithoutPassword } = updatedUser;
    res.json({
      message: `Successfully redeemed ${rewardName}!`,
      user: userWithoutPassword
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
