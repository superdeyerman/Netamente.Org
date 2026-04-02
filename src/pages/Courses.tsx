import { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { BookOpen, Play, CheckCircle, Trophy, Star, Search, Filter, Loader2, ChevronRight, Clock, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Courses() {
  const { user, profile } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const path = 'courses';
    const q = query(collection(db, path));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-orange-600" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-black text-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(249,115,22,1)]">
              <BookOpen size={32} />
            </div>
            <div>
              <h1 className="text-5xl font-black tracking-tighter uppercase italic">CURSOS</h1>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Universidad Práctica para la Vida</p>
            </div>
          </div>
          <p className="text-xl text-gray-600 font-medium">
            Aprende habilidades reales que puedes aplicar hoy mismo. Sin teoría vacía, solo ejecución pura.
          </p>
        </div>
        <div className="w-full md:w-80 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Buscar por categoría o título..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredCourses.map((course) => (
          <motion.div
            key={course.id}
            whileHover={{ y: -10 }}
            className="brutalist-card group"
          >
            <div className="aspect-video bg-gray-100 rounded-2xl mb-6 overflow-hidden relative border-2 border-black">
              <img 
                src={course.thumbnail || `https://picsum.photos/seed/${course.id}/600/400`} 
                alt={course.title}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center border-2 border-black shadow-lg">
                  <Play size={32} className="text-black fill-black ml-1" />
                </div>
              </div>
              {course.isPremium && (
                <div className="absolute top-4 right-4 px-3 py-1 bg-yellow-400 border-2 border-black rounded-full flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Star size={14} className="text-black fill-black" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Premium</span>
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">{course.category}</span>
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <Clock size={12} /> 2.5h
              </span>
            </div>
            
            <h3 className="text-2xl font-black tracking-tighter mb-2 group-hover:text-orange-600 transition-colors uppercase italic">{course.title}</h3>
            <p className="text-sm text-gray-500 mb-6 line-clamp-2 font-medium">{course.description}</p>
            
            <button 
              onClick={() => setSelectedCourse(course)}
              className="w-full brutalist-button flex items-center justify-center gap-2 text-sm py-3"
            >
              Empezar a Aprender
              <ChevronRight size={18} />
            </button>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selectedCourse && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-4 border-black rounded-[40px] w-full max-w-4xl overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]"
            >
              <div className="flex justify-between items-center p-8 border-b-2 border-black bg-gray-50">
                <div>
                  <h2 className="text-3xl font-black tracking-tighter uppercase italic">{selectedCourse.title}</h2>
                  <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">{selectedCourse.category}</p>
                </div>
                <button onClick={() => setSelectedCourse(null)} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-8">
                <div className="aspect-video bg-black rounded-3xl mb-8 flex items-center justify-center border-4 border-black overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <Play size={64} className="text-white opacity-50" />
                </div>
                <div className="space-y-6">
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic">Módulos del Curso</h3>
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="p-6 border-2 border-black rounded-2xl flex items-center justify-between hover:bg-gray-50 transition-all cursor-pointer group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-gray-100 border-2 border-black flex items-center justify-center font-black group-hover:bg-black group-hover:text-white transition-all">
                            {i}
                          </div>
                          <div>
                            <p className="font-black uppercase tracking-tighter">Lección {i}: Título de la Lección</p>
                            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">15 minutos • Práctico</p>
                          </div>
                        </div>
                        <CheckCircle className="text-gray-200" size={24} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
