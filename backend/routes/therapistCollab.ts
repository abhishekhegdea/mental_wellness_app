import express from 'express';
import type { Request, Response } from 'express';
import CollabThread from '../models/CollabThread';
import User from '../models/User';

const router = express.Router();

// List all threads
router.get('/threads', async (_req: Request, res: Response) => {
  const threads = await CollabThread.find().populate('createdBy participants messages.sender');
  res.json(threads);
});

// Create a new thread
router.post('/threads', async (req: Request, res: Response) => {
  const { title, patientInfo, createdBy } = req.body;
  const thread = new CollabThread({
    title,
    patientInfo,
    createdBy,
    participants: [createdBy],
    messages: [],
  });
  await thread.save();
  res.status(201).json(thread);
});

// Get a thread by id
router.get('/threads/:id', async (req: Request, res: Response) => {
  const thread = await CollabThread.findById(req.params.id).populate('createdBy participants messages.sender');
  if (!thread) return res.status(404).json({ message: 'Thread not found' });
  res.json(thread);
});

// Add a message to a thread
router.post('/threads/:id/message', async (req: Request, res: Response) => {
  const { sender, text } = req.body;
  const thread = await CollabThread.findById(req.params.id);
  if (!thread) return res.status(404).json({ message: 'Thread not found' });
  thread.messages.push({ sender, text, timestamp: new Date() });
  if (!thread.participants.includes(sender)) thread.participants.push(sender);
  await thread.save();
  res.json(thread);
});

// List all therapists
router.get('/therapists', async (_req: Request, res: Response) => {
  const therapists = await User.find({ role: 'therapist' }, 'name specialization _id');
  res.json(therapists);
});

export default router; 