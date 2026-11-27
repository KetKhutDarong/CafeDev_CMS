import express from "express";
import { login, logout, changePassword, signup, getProfile, updateProfile, redeemPoints, getGoogleAuthUrl, googleCallback, requestEmailOTP, verifyEmailOTP, requestPasswordResetOTP, verifyPasswordResetOTP, resetPassword, setup2FA, verifyAndEnable2FA, disable2FA, verifyLogin2FA, getDemoStatus, demoLogin } from "../controllers/AuthController";
import { upload, uploadFile } from "../controllers/UploadController";
import { authenticate } from "../middleware/authMiddleware";

const router = express.Router();

router.get("/demo-status", getDemoStatus);
router.post("/demo-login", demoLogin);
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/google/url", getGoogleAuthUrl);
router.get("/google/callback", googleCallback);
router.get("/profile", authenticate, getProfile);
router.put("/profile", authenticate, updateProfile);
router.post("/redeem-points", authenticate, redeemPoints);
router.post("/change-password", authenticate, changePassword);
router.post("/upload", authenticate, upload.single("image"), uploadFile);
router.post("/request-email-otp", requestEmailOTP);
router.post("/verify-email-otp", verifyEmailOTP);
router.post("/forgot-password", requestPasswordResetOTP);
router.post("/verify-reset-otp", verifyPasswordResetOTP);
router.post("/reset-password", resetPassword);

// 2FA Routes
router.get("/2fa/setup", authenticate, setup2FA);
router.post("/2fa/verify", authenticate, verifyAndEnable2FA);
router.post("/2fa/disable", authenticate, disable2FA);
router.post("/2fa/verify-login", verifyLogin2FA);

export default router;
