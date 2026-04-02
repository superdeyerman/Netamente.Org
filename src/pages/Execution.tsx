import { useState, useEffect } from 'react';
import { db, collection, query, onSnapshot, doc, setDoc, Timestamp, updateDoc, increment, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { Trophy, Zap, Calendar, CheckCircle2, Clock, Target, Rocket, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Execution() {
  const { user, profile } = useAuth();
  const [tasks, setTasks] = useState<any[]>([]);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [isCompleting, setIsCompleting] = useState<string | null>(null);

  useEffect(() => {
    const path = 'dailyTasks';
    const q = collection(db, path);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, path));
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user) return;
    const path = `users/${user.uid}/completedTasks`;
    const q = collection(db, path);
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCompletedIds(snapshot.docs.map(doc => doc.id));
    }, (error) => handleFirestoreError(error, OperationType.GET, path));
    return unsubscribe;
  }, [user]);

  const handleCompleteTask = async (task: any) => {
    if (!user || isCompleting || completedIds.includes(task.id)) return;

    setIsCompleting(task.id);
    const path = `users/${user.uid}/completedTasks/${task.id}`;
    try {
      // Mark as completed
      await setDoc(doc(db, 'users', user.uid, 'completedTasks', task.id), {
        userId: user.uid,
        taskId: task.id,
        completedAt: Timestamp.now(),
        points: task.points
      });

      // Update user points and level
      const userRef = doc(db, 'users', user.uid);
      const currentPoints = profile?.points || 0;
      const newPoints = currentPoints + task.points;
      const newLevel = Math.floor(newPoints / 1000) + 1;

      await updateDoc(userRef, {
        points: increment(task.points),
        level: newLevel,
        lastActive: Timestamp.now()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsCompleting(null);
    }
  };

  const activeTasks = tasks.filter(t => !completedIds.includes(t.id));
  const completedTasks = tasks.filter(t => completedIds.includes(t.id));

  return (
    <div className="max-w-6xl mx-auto pt-24 px-4 pb-24">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8">
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-600 rounded-full font-black uppercase tracking-widest text-xs border-2 border-orange-200"
          >
            <Target size={14} />
            Centro de Ejecución
          </motion.div>
          <h1 className="text-6xl font-black tracking-tighter uppercase italic leading-none">
            DEJA DE PENSAR.<br />
            <span className="text-orange-500">EMPIEZA A HACER.</span>
          </h1>
          <p className="text-xl text-gray-500 font-medium max-w-xl">
            La ejecución es la única métrica que importa. Completa tus tareas diarias para ganar XP y desbloquear nuevas funcionalidades.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="bg-black text-white p-8 rounded-[40px] shadow-[12px_12px_0px_0px_rgba(249,115,22,1)]">
            <div className="flex items-center gap-4 mb-4">
              <Zap className="text-orange-500" size={32} />
              <h3 className="text-2xl font-black uppercase tracking-tighter italic">Racha</h3>
            </div>
            <p className="text-5xl font-black italic">{profile?.streak || 0} DÍAS</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-400 mt-2">¡No rompas la cadena!</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Active Tasks */}
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-black tracking-tighter uppercase italic">Tareas Pendientes</h2>
            <span className="px-4 py-1 bg-gray-100 rounded-full text-[10px] font-black uppercase tracking-widest">
              {activeTasks.length} Disponibles
            </span>
          </div>

          <div className="space-y-6">
            <AnimatePresence mode="popLayout">
              {activeTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, x: 100 }}
                  className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all group"
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                          task.type === 'business' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'
                        }`}>
                          {task.type === 'business' ? 'Negocio' : 'Personal'}
                        </span>
                        <span className="text-xs font-black text-orange-600">+{task.points} XP</span>
                      </div>
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic">{task.title}</h3>
                      <p className="text-gray-500 font-medium leading-relaxed max-w-lg">{task.description}</p>
                    </div>
                    <button
                      onClick={() => handleCompleteTask(task)}
                      disabled={isCompleting === task.id}
                      className="w-full md:w-auto px-8 py-4 bg-black text-white rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-orange-500 transition-all flex items-center justify-center gap-2"
                    >
                      {isCompleting === task.id ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          Completar Tarea
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {activeTasks.length === 0 && (
              <div className="py-20 text-center bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-200">
                <Rocket size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-2xl font-black uppercase tracking-tighter text-gray-400 italic">¡Todo ejecutado!</h3>
                <p className="text-gray-500 font-medium">Vuelve mañana para nuevos retos.</p>
              </div>
            )}
          </div>
        </div>

        {/* Completed & Stats */}
        <div className="space-y-8">
          <div className="bg-gray-50 border-4 border-black rounded-[40px] p-8">
            <h2 className="text-2xl font-black tracking-tighter uppercase italic mb-8">Historial de Hoy</h2>
            <div className="space-y-4">
              {completedTasks.map((task) => (
                <div key={task.id} className="flex items-center gap-4 p-4 bg-white border-2 border-black rounded-2xl opacity-60">
                  <CheckCircle2 className="text-green-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-black uppercase tracking-tighter truncate">{task.title}</p>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Completado</p>
                  </div>
                  <span className="text-xs font-black text-orange-500 shrink-0">+{task.points} XP</span>
                </div>
              ))}
              {completedTasks.length === 0 && (
                <p className="text-center text-gray-400 font-bold py-8 italic">Aún no has completado nada hoy.</p>
              )}
            </div>
          </div>

          <div className="bg-orange-500 text-white rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-xl font-black uppercase tracking-tighter italic mb-4">¿Por qué ejecutar?</h3>
            <p className="text-orange-100 font-medium leading-relaxed text-sm">
              "La diferencia entre un soñador y un emprendedor es la capacidad de tomar acción imperfecta hoy mismo."
            </p>
            <div className="mt-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <Trophy size={16} />
              </div>
              <span className="text-xs font-black uppercase tracking-widest">Próximo Hito: Nivel { (profile?.level || 1) + 1 }</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
