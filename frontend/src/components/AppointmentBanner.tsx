import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function AppointmentBanner({ appointment }: { appointment: { date: string, time: string, therapistName: string, dateTime: string } }) {
  const [timeLeft, setTimeLeft] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft(new Date(appointment.dateTime).getTime() - new Date().getTime());
    }, 60000);
    return () => clearInterval(interval);
  }, [appointment.dateTime]);

  const hoursLeft = Math.max(0, Math.floor(timeLeft / (1000 * 60 * 60)));
  const progress = Math.min(100, 100 - (hoursLeft / 6) * 100);

  return (
    <motion.div
      animate={hoursLeft < 6 ? { scale: 1.05 } : { scale: 1 }}
      className="bg-pastelLavender rounded-xl shadow p-4 flex flex-col items-center mb-4"
    >
      <div className="font-bold text-lg">{appointment.therapistName}</div>
      <div className="text-sm">{appointment.date} at {appointment.time}</div>
      <div className="w-full bg-pastelBlue h-2 rounded mt-2">
        <div className="bg-accent h-2 rounded" style={{ width: `${progress}%` }} />
      </div>
      {hoursLeft < 6 && <div className="text-red-500 mt-2 animate-pulse">Less than 6 hours left!</div>}
    </motion.div>
  );
} 