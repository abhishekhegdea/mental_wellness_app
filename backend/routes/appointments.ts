import express from 'express';
import type { Request, Response } from 'express';
import Appointment from '../models/Appointment';
import User from '../models/User';

const router = express.Router();

// Book appointment
router.post('/', async (req: Request, res: Response) => {
  try {
    const { user, therapist, date, time, reason, notes } = req.body;
    const appointment = new Appointment({ user, therapist, date, time, reason, notes });
    await appointment.save();
    // Update lastActivity for user and therapist
    const now = new Date();
    await User.findByIdAndUpdate(user, { lastActivity: now });
    await User.findByIdAndUpdate(therapist, { lastActivity: now });
    res.status(201).json({ message: 'Appointment booked', appointment });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get appointments for user
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const appointments = await Appointment.find({ user: req.params.userId }).populate('therapist');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get appointments for therapist
router.get('/therapist/:therapistId', async (req: Request, res: Response) => {
  try {
    const appointments = await Appointment.find({ therapist: req.params.therapistId }).populate('user');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update appointment status (accept/reject)
router.patch('/:id/status', async (req: Request, res: Response) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (appointment && appointment.therapist) {
      await User.findByIdAndUpdate(appointment.therapist, { lastActivity: new Date() });
    }
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router; 