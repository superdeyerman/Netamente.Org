import { useState, useEffect } from 'react';
import { db, collection, query, onSnapshot, doc, setDoc, Timestamp, updateDoc, increment } from '../firebase';
import { useAuth } from '../AuthContext';
import ChallengeCard from '../components/ChallengeCard';
import { Trophy, Zap, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

export default function Challenges() {
  const { user, profile } = useAuth();
  const [challenges, setChallenges] = useState<any[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const q = collection(db, 'challenges');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setChallenges(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;
    const q = collection(db, 'users', user.uid, 'completedChallenges');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCompletedIds(snapshot.docs.map(doc => doc.id));
    });
    return unsubscribe;
  }, [user]);

  const handleComplete = async (challenge: any) => {
    if (!user) return;

    try {
      // Mark as completed
      await setDoc(doc(db, 'users', user.uid, 'completedChallenges', challenge.id), {
        userId: user.uid,
        challengeId: challenge.id,
        completedAt: Timestamp.now(),
        status: 'completed'
      });

      // Update user points and level
      const userRef = doc(db, 'users', user.uid);
      const newPoints = (profile?.points || 0) + challenge.points;
      const newLevel = Math.floor(newPoints / 1000) + 1;

      await updateDoc(userRef, {
        points: increment(challenge.points),
        level: newLevel,
        lastActive: Timestamp.now()
      });
    } catch (error) {
      console.error('Error completing challenge:', error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-gray-900 mb-2">RETOS DIARIOS</h1>
          <p className="text-gray-500 font-medium">La disciplina es el puente entre tus metas y tus logros.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-orange-50 border border-orange-100 p-4 rounded-2xl flex items-center gap-3">
            <Zap className="text-orange-600" />
            <div>
              <p className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Racha Actual</p>
              <p className="text-xl font-black text-orange-600">{profile?.streak || 0} DÍAS</p>
            </div>
          </div>
          <div className="bg-black p-4 rounded-2xl flex items-center gap-3">
            <Trophy className="text-yellow-400" />
            <div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Puntos Totales</p>
              <p className="text-xl font-black text-white">{profile?.points || 0} XP</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {challenges.length === 0 && (
          <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <Calendar size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 font-bold">No hay retos disponibles hoy. ¡Vuelve pronto!</p>
          </div>
        )}
        {challenges.map((challenge) => (
          <ChallengeCard
            key={challenge.id}
            challenge={challenge}
            isCompleted={completedIds.includes(challenge.id)}
            onComplete={() => handleComplete(challenge)}
          />
        ))}
      </div>
    </div>
  );
}
