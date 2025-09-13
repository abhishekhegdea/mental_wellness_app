import React from 'react';
import { motion } from 'framer-motion';

export default function TherapistRecommendations({ therapists }: { therapists: any[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
      {therapists.map((t, i) => (
        <motion.div
          key={t._id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-pastelGreen rounded-xl shadow p-4 flex flex-col items-center"
        >
          <span className="text-3xl mb-2">{t.specialization === 'anxiety' ? '🧠' : t.specialization === 'relationship' ? '💞' : '💬'}</span>
          <div className="font-bold">{t.name}</div>
          <div className="text-sm text-gray-600">{t.specialization}</div>
          <button className="mt-2 bg-accent text-white rounded-2xl px-4 py-1 shadow hover:bg-pastelBlue transition">Book Now</button>
        </motion.div>
      ))}
    </div>
  );
} 