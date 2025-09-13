import mongoose, { Schema, Document } from 'mongoose';

export interface ICollabMessage {
  sender: mongoose.Types.ObjectId;
  text: string;
  timestamp: Date;
}

export interface ICollabThread extends Document {
  title: string;
  createdBy: mongoose.Types.ObjectId;
  participants: mongoose.Types.ObjectId[];
  messages: ICollabMessage[];
  patientInfo?: string;
  createdAt: Date;
}

const CollabMessageSchema = new Schema<ICollabMessage>({
  sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const CollabThreadSchema = new Schema<ICollabThread>({
  title: { type: String, required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  messages: [CollabMessageSchema],
  patientInfo: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<ICollabThread>('CollabThread', CollabThreadSchema); 