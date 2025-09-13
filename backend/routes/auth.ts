import express from 'express';
import type { Request, Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret';

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { name, email, password, role, specialization, availability } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed, role, specialization, availability });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    if (user.locked) return res.status(403).json({ message: 'Account is locked. Please contact support.' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });
    const now = new Date();
    user.lastLogin = now;
    user.lastActivity = now;
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    if (!user.loginHistory) user.loginHistory = [];
    user.loginHistory.push({ timestamp: now, ip: Array.isArray(ip) ? ip[0] : ip });
    await user.save();
    const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, lastLogin: user.lastLogin, lastActivity: user.lastActivity } });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router; 