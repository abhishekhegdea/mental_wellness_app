import mongoose, { Schema, Document } from 'mongoose';

export interface IAppointment extends Document {
  user: mongoose.Types.ObjectId;
  therapist: mongoose.Types.ObjectId;
  date: string;
  time: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  reason?: string;
  notes?: string;
}

const AppointmentSchema = new Schema<IAppointment>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  therapist: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
  createdAt: { type: Date, default: Date.now },
  reason: { type: String },
  notes: { type: String },
});

export default mongoose.model<IAppointment>('Appointment', AppointmentSchema); 