import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db, User } from "../db";

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { locationId } = req.query;
    const query = locationId ? { locationId } : {};
    const users = await db.find("users", query);
    const usersWithoutPassword = users.map(({ password, ...user }: any) => user);
    res.json(usersWithoutPassword);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};

export const createUser = async (req: Request, res: Response) => {
  try {
    const { password, ...rest } = req.body;
    const email = rest.email?.toLowerCase().trim();
    if (email) rest.email = email;

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = await db.insert("users", { ...rest, password: hashedPassword });
    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json(userWithoutPassword);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { password, id, _id, email, ...rest } = req.body;
    const updateData: any = { ...rest };
    
    console.log(`[UserController] updateData keys:`, Object.keys(updateData));

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();
      console.log(`[UserController] Checking email uniqueness for: ${normalizedEmail} (excluding self: ${req.params.id})`);
      
      const existingUser = await User.findOne({ 
        email: normalizedEmail, 
        _id: { $ne: req.params.id } 
      });
      
      if (existingUser) {
        console.warn(`[UserController] Duplicate email found: ${normalizedEmail} belongs to ${existingUser._id}`);
        return res.status(400).json({ error: "Email already in use by another user" });
      }
      updateData.email = normalizedEmail;
    }

    if (password && password.trim() !== "") {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
      updateData.isEmailVerified = true; // Setting password via management/reset implies verification
      console.log(`[UserController] Hashed new password and verified email for user ${req.params.id}. Hash length: ${updateData.password.length}`);
    } else {
      console.log(`[UserController] No password update for user ${req.params.id}`);
    }
    
    const user = await db.update("users", req.params.id, updateData);
    if (!user) {
      console.error(`[UserController] User not found for update: ${req.params.id}`);
      return res.status(404).json({ error: "User not found" });
    }
    
    console.log(`[UserController] Successfully updated user ${req.params.id}`);
    const { password: _, ...userWithoutPassword } = user;
    res.json(userWithoutPassword);
  } catch (error: any) {
    console.error(`[UserController] Update error for ${req.params.id}:`, error);
    if (error.code === 11000) {
      return res.status(400).json({ error: "Email address is already in use." });
    }
    res.status(500).json({ error: error.message });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const success = await db.delete("users", req.params.id);
    if (!success) return res.status(404).json({ error: "User not found" });
    res.json({ message: "User deleted successfully" });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
};
