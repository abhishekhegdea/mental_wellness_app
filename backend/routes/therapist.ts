import express from 'express';
import type { Request, Response } from 'express';
import User from '../models/User';
import jwt from 'jsonwebtoken';

const router = express.Router();

// Middleware to get therapist from JWT
// Extend Request type to include therapistId
interface TherapistRequest extends Request {
  therapistId?: string;
}

async function authTherapist(req: Request, res: Response, next: () => void) {
  const auth = req.headers.authorization;
  console.log('Auth header:', auth);
  if (!auth) return res.status(401).json({ message: 'No token' });
  const token = auth.split(' ')[1];
  console.log('Token:', token.substring(0, 20) + '...');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret') as any;
    console.log('Decoded token:', decoded);
    // Verify the user exists and is a therapist
    const user = await User.findById(decoded.id);
    console.log('Found user:', user ? { id: user._id, role: user.role } : 'Not found');
    if (!user) return res.status(401).json({ message: 'User not found' });
    if (user.role !== 'therapist') return res.status(403).json({ message: 'Access denied. Therapist role required.' });
    (req as TherapistRequest).therapistId = decoded.id;
    next();
  } catch (err) {
    console.error('Token verification error:', err);
    res.status(401).json({ message: 'Invalid token' });
  }
}

// Get therapist's slots
router.get('/slots', authTherapist, async (req: Request, res: Response) => {
  const therapist = await User.findById((req as any).therapistId);
  if (!therapist) return res.status(404).json({ message: 'Not found' });
  res.json({ availability: therapist.availability || [] });
});

// Add/remove slots
router.patch('/slots', authTherapist, async (req: Request, res: Response) => {
  const therapist = await User.findById((req as any).therapistId);
  if (!therapist) return res.status(404).json({ message: 'Not found' });
  if (req.body.add) {
    therapist.availability = [...(therapist.availability || []), req.body.add];
  }
  if (req.body.remove) {
    therapist.availability = (therapist.availability || []).filter((s: string) => s !== req.body.remove);
  }
  await therapist.save();
  res.json({ availability: therapist.availability });
});

export default router; 