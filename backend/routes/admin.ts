import express from 'express';
import type { Request, Response } from 'express';
import User from '../models/User';
import Appointment from '../models/Appointment';
import Chat from '../models/Chat';
import bcrypt from 'bcryptjs';

const router = express.Router();

// Get all users and therapists
router.get('/users', async (_req: Request, res: Response) => {
  const users = await User.find();
  res.json(users);
});

// Delete a user or therapist
router.delete('/users/:id', async (req: Request, res: Response) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
});

// Get all appointments
router.get('/appointments', async (_req: Request, res: Response) => {
  const appts = await Appointment.find().populate('user').populate('therapist');
  res.json(appts);
});

// Get all therapists' slots
router.get('/slots', async (_req: Request, res: Response) => {
  const therapists = await User.find({ role: 'therapist' }, 'name availability specialization');
  res.json(therapists);
});

// Mock chatbot usage data
router.get('/chatbot/usage', async (_req: Request, res: Response) => {
  res.json({ totalChats: 42, escalations: 3, last24h: 10 });
});

// Get a user's login history and last activity
router.get('/users/:id/activity', async (req: Request, res: Response) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ lastLogin: user.lastLogin, lastActivity: user.lastActivity, loginHistory: user.loginHistory || [] });
});

// Activity: logins per day (last 30 days)
router.get('/activity/logins', async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const users = await User.find({ 'loginHistory.timestamp': { $gte: since } }, 'loginHistory');
  const counts: Record<string, number> = {};
  users.forEach(u => {
    (u.loginHistory || []).forEach(entry => {
      const d = new Date(entry.timestamp).toISOString().slice(0, 10);
      if (new Date(entry.timestamp) >= since) counts[d] = (counts[d] || 0) + 1;
    });
  });
  res.json(counts);
});

// Activity: bookings per day (last 30 days)
router.get('/activity/bookings', async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const appts = await Appointment.find({ createdAt: { $gte: since } }, 'createdAt');
  const counts: Record<string, number> = {};
  appts.forEach(a => {
    const d = new Date(a.createdAt).toISOString().slice(0, 10);
    counts[d] = (counts[d] || 0) + 1;
  });
  res.json(counts);
});

// Activity: chats per day (last 30 days)
router.get('/activity/chats', async (_req, res) => {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const chats = await Chat.find({ 'messages.timestamp': { $gte: since } }, 'messages');
  const counts: Record<string, number> = {};
  chats.forEach(chat => {
    (chat.messages || []).forEach(m => {
      if (new Date(m.timestamp) >= since) {
        const d = new Date(m.timestamp).toISOString().slice(0, 10);
        counts[d] = (counts[d] || 0) + 1;
      }
    });
  });
  res.json(counts);
});

// Get all chat logs for export
router.get('/chats', async (_req, res) => {
  const chats = await Chat.find({}, 'user messages').lean();
  res.json(chats);
});

// Promote/demote user (change role)
router.patch('/users/:id/role', async (req: Request, res: Response) => {
  const { role } = req.body;
  if (!['user', 'therapist', 'admin'].includes(role)) return res.status(400).json({ message: 'Invalid role' });
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// Lock/unlock user account
router.patch('/users/:id/lock', async (req: Request, res: Response) => {
  const { locked } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { locked }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// Reset user password
router.patch('/users/:id/password', async (req: Request, res: Response) => {
  const { password } = req.body;
  if (!password || password.length < 6) return res.status(400).json({ message: 'Password too short' });
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.findByIdAndUpdate(req.params.id, { password: hashed }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

export default router; 