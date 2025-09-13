import mongoose, { Schema, Document } from 'mongoose';

interface IMessage {
  sender: string;
  text: string;
  timestamp: Date;
}

export interface IChat extends Document {
  user: mongoose.Types.ObjectId;
  messages: IMessage[];
  summary?: string;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  sender: { type: String, required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const ChatSchema = new Schema<IChat>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [MessageSchema],
  summary: { type: String },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IChat>('Chat', ChatSchema); 