import mongoose, { Schema, Document } from 'mongoose';

export interface IEscalatedChat extends Document {
  user: mongoose.Types.ObjectId;
  question: string;
  specialization: string;
  assignedTherapist: mongoose.Types.ObjectId;
  status: 'open' | 'answered';
  answer?: string;
  createdAt: Date;
  answeredAt?: Date;
}

const EscalatedChatSchema = new Schema<IEscalatedChat>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  question: { type: String, required: true },
  specialization: { type: String, required: true },
  assignedTherapist: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['open', 'answered'], default: 'open' },
  answer: { type: String },
  createdAt: { type: Date, default: Date.now },
  answeredAt: { type: Date },
});

export default mongoose.model<IEscalatedChat>('EscalatedChat', EscalatedChatSchema); 