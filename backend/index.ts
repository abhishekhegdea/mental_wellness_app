import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import authRoutes from './routes/auth';
import appointmentRoutes from './routes/appointments';
import chatbotRoutes from './routes/chatbot';
import adminRoutes from './routes/admin';
import therapistRoutes from './routes/therapist';
import therapistCollabRoutes from './routes/therapistCollab';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mental_wellness';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

app.use('/api/auth', authRoutes); // Auth routes
app.use('/api/appointments', appointmentRoutes); // Appointment routes
app.use('/api/chatbot', chatbotRoutes); // Chatbot routes
app.use('/api/admin', adminRoutes); // Admin routes
app.use('/api/therapist', therapistRoutes); // Therapist routes
app.use('/api/therapist-collab', therapistCollabRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});