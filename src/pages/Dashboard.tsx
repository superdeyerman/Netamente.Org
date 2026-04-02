import { useAuth } from '../AuthContext';
import { motion } from 'motion/react';
import { 
  Rocket, 
  Target, 
  Users, 
  ShoppingBag, 
  Brain, 
  MapPin, 
  Trophy, 
  Zap, 
  ChevronRight,
  BookOpen,
  MessageSquare,
  Star,
  ArrowRight,
  Lock,
  CheckCircle2,
  Flame
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { db, collection, query, where, onSnapshot, orderBy, limit, handleFirestoreError, OperationType, doc, setDoc, updateDoc, increment, serverTimestamp, Timestamp } from '../firebase';

export default function Dashboard() {
  const { user, profile: initialProfile } = useAuth();
  const [profile, setProfile] = useState<any>(initialProfile);
  const [recentPosts, setRecentPosts] = useState<any[]>([]);
  const [dailyTasks, setDailyTasks] = useState<any[]>([]);
  const [completedTasks, setCompletedTasks] = useState<Set<string>>(new Set());
  const [isCompleting, setIsCompleting] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    // Real-time profile listener
    const profilePath = `users/${user.uid}`;
    const unsubscribeProfile = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        setProfile(doc.data());
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, profilePath));

    // Fetch recent posts
    const postsPath = 'posts';
    const postsQuery = query(collection(db, postsPath), orderBy('createdAt', 'desc'), limit(3));
    const unsubscribePosts = onSnapshot(postsQuery, (snapshot) => {
      setRecentPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, postsPath));

    // Fetch daily tasks
    const tasksPath = 'dailyTasks';
    const tasksQuery = query(collection(db, tasksPath), limit(3));
    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      setDailyTasks(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.GET, tasksPath));

    // Fetch completed tasks for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const completedPath = `users/${user.uid}/completedTasks`;
    const completedQuery = query(
      collection(db, 'users', user.uid, 'completedTasks'),
      where('completedAt', '>=', Timestamp.fromDate(today))
    );
    const unsubscribeCompleted = onSnapshot(completedQuery, (snapshot) => {
      setCompletedTasks(new Set(snapshot.docs.map(doc => doc.id)));
    }, (error) => handleFirestoreError(error, OperationType.GET, completedPath));

    return () => {
      unsubscribeProfile();
      unsubscribePosts();
      unsubscribeTasks();
      unsubscribeCompleted();
    };
  }, [user]);

  const handleCompleteTask = async (task: any) => {
    if (!user || completedTasks.has(task.id) || isCompleting) return;

    setIsCompleting(task.id);
    const taskPath = `users/${user.uid}/completedTasks/${task.id}`;
    
    try {
      // Mark as complete
      await setDoc(doc(db, 'users', user.uid, 'completedTasks', task.id), {
        completedAt: serverTimestamp(),
        pointsEarned: task.points
      });

      // Update user points and check for level up
      const newPoints = (profile?.points || 0) + task.points;
      const newLevel = Math.floor(newPoints / 1000) + 1;

      await updateDoc(doc(db, 'users', user.uid), {
        points: increment(task.points),
        level: newLevel,
        // Simple streak logic: if it's the first task of the day, we could increment streak
        // For now, let's just increment it if they haven't completed any tasks today yet
        streak: completedTasks.size === 0 ? increment(1) : profile?.streak || 0
      });

    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, taskPath);
    } finally {
      setIsCompleting(null);
    }
  };

  const progress = ((profile?.points || 0) % 1000) / 10;

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-24">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6">
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2 text-orange-600 mb-2"
          >
            <Rocket size={20} />
            <span className="text-xs font-black uppercase tracking-widest">Infraestructura Digital</span>
          </motion.div>
          <h1 className="text-5xl md:text-6xl font-black tracking-tighter uppercase italic">
            HOLA, <span className="text-orange-500">{profile?.displayName?.split(' ')[0] || user?.displayName?.split(' ')[0]}</span>
          </h1>
          <p className="text-xl text-gray-500 font-medium mt-2">¿Qué vamos a ejecutar hoy?</p>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="bg-black text-white p-6 rounded-[32px] shadow-[8px_8px_0px_0px_rgba(249,115,22,1)] flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500 rounded-2xl flex items-center justify-center">
              <Trophy className="text-white" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Nivel Actual</p>
              <p className="text-2xl font-black italic">LVL {profile?.level || 1}</p>
            </div>
          </div>
          <div className="bg-white border-4 border-black p-6 rounded-[32px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center gap-4">
            <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center">
              <Zap className="text-orange-500" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Puntos XP</p>
              <p className="text-2xl font-black italic">{profile?.points || 0}</p>
            </div>
          </div>
          <div className="bg-white border-4 border-black p-6 rounded-[32px] shadow-[8px_8px_0px_0px_rgba(255,165,0,1)] flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
              <Flame className="text-orange-600" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Racha</p>
              <p className="text-2xl font-black italic">{profile?.streak || 0} Días</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-12 bg-gray-100 h-8 rounded-full border-4 border-black overflow-hidden relative shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-orange-500"
        />
        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black uppercase tracking-widest text-black mix-blend-difference">
          {Math.floor(progress)}% para el siguiente nivel
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Tasks & Actions */}
        <div className="lg:col-span-2 space-y-8">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: <MapPin />, label: "Mapa", path: "/map", color: "bg-blue-500" },
              { icon: <ShoppingBag />, label: "Vender", path: "/marketplace", color: "bg-green-500" },
              { icon: <Brain />, label: "Asesor", path: "/ai-advisor", color: "bg-purple-500" },
              { icon: <BookOpen />, label: "Cursos", path: "/courses", color: "bg-orange-500" },
            ].map((action, i) => (
              <Link 
                key={i} 
                to={action.path}
                className="p-6 bg-white border-4 border-black rounded-[32px] shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col items-center gap-3 text-center group"
              >
                <div className={`w-12 h-12 ${action.color} text-white rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  {action.icon}
                </div>
                <span className="text-xs font-black uppercase tracking-tighter">{action.label}</span>
              </Link>
            ))}
          </div>

          {/* Daily Tasks */}
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">Tareas de Ejecución</h2>
              <Link to="/execution" className="text-xs font-black uppercase tracking-widest text-orange-600 hover:underline">Ver todas</Link>
            </div>
            <div className="space-y-4">
              {dailyTasks.map((task, i) => {
                const isCompleted = completedTasks.has(task.id);
                return (
                  <div key={i} className={`flex items-center justify-between p-6 rounded-[24px] border-2 transition-all group ${isCompleted ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-transparent hover:border-black'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black border-2 ${isCompleted ? 'bg-green-500 border-green-600 text-white' : 'bg-white border-black'}`}>
                        {isCompleted ? <CheckCircle2 size={20} /> : i + 1}
                      </div>
                      <div>
                        <h3 className={`font-black uppercase tracking-tighter text-lg ${isCompleted ? 'text-green-800 line-through opacity-50' : ''}`}>{task.title}</h3>
                        <p className="text-sm text-gray-500 font-medium">{task.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-xs font-black ${isCompleted ? 'text-green-600' : 'text-orange-600'}`}>
                        {isCompleted ? 'Completado' : `+${task.points} XP`}
                      </span>
                      {!isCompleted && (
                        <button 
                          onClick={() => handleCompleteTask(task)}
                          disabled={isCompleting === task.id}
                          className="p-2 bg-black text-white rounded-xl hover:bg-orange-500 transition-colors disabled:opacity-50"
                        >
                          {isCompleting === task.id ? (
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <ChevronRight size={20} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              {dailyTasks.length === 0 && (
                <div className="text-center py-12 border-4 border-dashed border-gray-200 rounded-[32px]">
                  <p className="text-gray-400 font-black uppercase tracking-widest text-xs">No hay tareas disponibles hoy</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Community & Stats */}
        <div className="space-y-8">
          {/* Community Feed Preview */}
          <div className="bg-black text-white rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(249,115,22,1)]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black tracking-tighter uppercase italic">Comunidad</h2>
              <Link to="/community" className="text-[10px] font-black uppercase tracking-widest text-orange-400 hover:underline">Ir al feed</Link>
            </div>
            <div className="space-y-6">
              {recentPosts.map((post, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <img 
                    src={post.authorPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.authorUid}`} 
                    className="w-10 h-10 rounded-xl border-2 border-orange-500"
                    alt={post.authorName}
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1">
                    <p className="text-xs font-black uppercase tracking-tighter text-orange-500">{post.authorName}</p>
                    <p className="text-sm text-gray-300 line-clamp-2 mt-1">{post.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Tip of the Day */}
          <div className="bg-orange-50 border-4 border-orange-200 rounded-[40px] p-8">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="text-orange-600" />
              <h3 className="text-lg font-black uppercase tracking-tighter text-orange-600 italic">Tip de Ejecución</h3>
            </div>
            <p className="text-orange-900 font-medium leading-relaxed">
              "No esperes a que el producto sea perfecto. Lánzalo hoy, recibe feedback y itera. La perfección es el enemigo de la ejecución."
            </p>
            <div className="mt-6 pt-6 border-t border-orange-200">
              <Link to="/ai-advisor" className="flex items-center justify-between group">
                <span className="text-xs font-black uppercase tracking-widest text-orange-600">Consultar a la IA</span>
                <ArrowRight size={16} className="text-orange-600 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Club Benefits */}
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <div className="flex items-center gap-3 mb-6">
              <Star className="text-yellow-500 fill-yellow-500" />
              <h3 className="text-lg font-black uppercase tracking-tighter italic">Club de Beneficios</h3>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                <span className="text-sm font-bold">Descuento en Ferias</span>
                <span className="px-2 py-1 bg-green-100 text-green-600 rounded-lg text-[10px] font-black uppercase">Activo</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl opacity-50">
                <span className="text-sm font-bold">Asesoría Premium</span>
                <Lock size={14} />
              </div>
            </div>
            <Link to="/club" className="block w-full mt-6 py-4 bg-black text-white rounded-2xl text-center font-black uppercase tracking-widest text-xs hover:bg-orange-500 transition-colors">
              Ver Beneficios
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
