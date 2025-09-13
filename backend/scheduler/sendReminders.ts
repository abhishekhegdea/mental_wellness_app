import cron from 'node-cron';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';
import Appointment from '../models/Appointment';
import User, { type IUser } from '../models/User';
import dotenv from 'dotenv';

dotenv.config();

mongoose.connect(process.env.MONGO_URI!);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

function getAppointmentDateTime(date: string, time: string): Date {
  // date: 'YYYY-MM-DD', time: 'HH:mm'
  return new Date(`${date}T${time}:00`);
}

async function sendReminders() {
  const now = new Date();
  const sixHoursLater = new Date(now.getTime() + 6 * 60 * 60 * 1000);

  // Find appointments 6 hours from now, not already notified
  const appointments = await Appointment.find({
    status: 'accepted',
    $or: [
      { notified: { $exists: false } },
      { notified: false }
    ]
  }).populate('user').populate('therapist');

  for (const appt of appointments) {
    const apptDateTime = getAppointmentDateTime(appt.date, appt.time);
    if (apptDateTime > now && apptDateTime <= sixHoursLater) {
      // Type cast to access populated fields (via unknown)
      const user = appt.user as unknown as IUser;
      const therapist = appt.therapist as unknown as IUser;
      if (!user?.email) continue;
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: user.email,
        subject: 'Upcoming Appointment Reminder',
        text: `Dear ${user.name},\n\nThis is a reminder for your appointment with ${therapist.name} at ${appt.date} ${appt.time}.\nSession mode: Online/Offline.\n\nBest regards,\nYour Wellness App`,
      });
      // Use flexible property for notified
      (appt as any).notified = true;
      await appt.save();
      console.log(`Sent reminder to ${user.email} for appointment at ${appt.date} ${appt.time}`);
    }
  }
}

// Run every 30 minutes
cron.schedule('*/30 * * * *', sendReminders);

// For manual run/debug
if (require.main === module) sendReminders(); 