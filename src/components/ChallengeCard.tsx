import * as React from 'react';
import { Trophy, CheckCircle2, Flame, Target } from 'lucide-react';
import { motion } from 'motion/react';

interface ChallengeProps {
  challenge: {
    id: string;
    title: string;
    description: string;
    points: number;
    category: string;
  };
  isCompleted?: boolean;
  onComplete?: () => void;
}

export default function ChallengeCard({ challenge, isCompleted, onComplete }: any) {
  const categoryColors: Record<string, string> = {
    discipline: 'bg-red-50 text-red-600 border-red-100',
    mindset: 'bg-blue-50 text-blue-600 border-blue-100',
    habits: 'bg-green-50 text-green-600 border-green-100',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative overflow-hidden border-2 rounded-3xl p-6 transition-all ${
        isCompleted ? 'bg-gray-50 border-gray-200' : 'bg-white border-black'
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${categoryColors[challenge.category] || 'bg-gray-100'}`}>
          {challenge.category}
        </span>
        <div className="flex items-center gap-1 text-orange-600 font-black italic">
          <Flame size={16} />
          <span>+{challenge.points} XP</span>
        </div>
      </div>

      <h3 className={`text-xl font-black tracking-tighter mb-2 ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
        {challenge.title}
      </h3>
      <p className={`text-sm mb-6 ${isCompleted ? 'text-gray-400' : 'text-gray-600'}`}>
        {challenge.description}
      </p>

      {isCompleted ? (
        <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
          <CheckCircle2 size={20} />
          Completado
        </div>
      ) : (
        <button
          onClick={onComplete}
          className="w-full py-3 bg-black text-white rounded-2xl font-bold text-sm hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
        >
          <Target size={18} />
          Marcar como hecho
        </button>
      )}
    </motion.div>
  );
}
