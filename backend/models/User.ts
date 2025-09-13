import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: 'user' | 'therapist' | 'admin';
  specialization?: string;
  availability?: string[];
  createdAt: Date;
  lastLogin?: Date;
  lastActivity?: Date;
  loginHistory?: { timestamp: Date; ip: string }[];
  locked?: boolean;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'therapist', 'admin'], required: true },
  specialization: { type: String },
  availability: [{ type: String }],
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date },
  lastActivity: { type: Date },
  loginHistory: [{ timestamp: Date, ip: String }],
  locked: { type: Boolean, default: false },
});

export default mongoose.model<IUser>('User', UserSchema); 