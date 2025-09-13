import express from 'express';
import User from '../models/User';
import natural from 'natural';

const router = express.Router();

const classifier = new natural.BayesClassifier();
classifier.addDocument('I feel stressed', 'stress');
classifier.addDocument('I am anxious', 'anxiety');
classifier.addDocument('relationship issues', 'relationship');
classifier.addDocument('I feel lonely', 'lonely');
classifier.addDocument('I am depressed', 'depression');
classifier.train();

function extractKeywords(messages: string[]) {
  return messages.map(m => classifier.classify(m)).filter(Boolean);
}

router.post('/', async (req, res) => {
  const { userId, messages } = req.body;
  const keywords = extractKeywords(messages);
  const therapists = await User.find({
    role: 'therapist',
    specialization: { $in: keywords }
  }).limit(3);
  res.json(therapists);
});

export default router; 