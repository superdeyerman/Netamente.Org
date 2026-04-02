import React, { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType, addDoc, serverTimestamp } from '../firebase';
import { useAuth } from '../AuthContext';
import { Briefcase, Plus, Search, MapPin, DollarSign, Calendar, Zap, BadgeCheck, Loader2, CheckCircle2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Projects() {
  const { user, profile } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    budget: '',
    category: 'Diseño'
  });

  useEffect(() => {
    const path = 'projects';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProjects(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'projects'), {
        ...newProject,
        budget: Number(newProject.budget),
        clientUid: user.uid,
        clientName: profile?.displayName || 'Cliente Anónimo',
        status: 'open',
        createdAt: serverTimestamp()
      });
      setShowForm(false);
      setNewProject({ title: '', description: '', budget: '', category: 'Diseño' });
    } catch (error) {
      console.error('Error creating project:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredProjects = projects.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isGraduated = profile?.isGraduated;

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-2 text-orange-600 mb-4">
            <Briefcase size={24} />
            <span className="text-sm font-black uppercase tracking-widest">Bolsa de Proyectos Reales</span>
          </div>
          <h1 className="text-6xl font-black tracking-tighter mb-4 italic uppercase leading-none">OPORTUNIDADES <br /><span className="text-orange-500">LABORALES</span></h1>
          <p className="text-xl text-gray-600 font-medium leading-relaxed">
            Conectamos a empresas y clientes con nuestros <span className="font-black text-black italic">Empresarios Validados</span>. Proyectos reales con impacto real.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Buscar proyectos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            />
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          >
            <Plus size={20} />
            Publicar Proyecto
          </button>
        </div>
      </div>

      {!isGraduated && (
        <div className="mb-12 p-8 bg-purple-50 border-4 border-purple-200 rounded-[40px] flex flex-col md:flex-row items-center gap-8 shadow-[8px_8px_0px_0px_rgba(168,85,247,0.1)]">
          <div className="w-20 h-20 bg-purple-100 rounded-3xl flex items-center justify-center text-purple-600 shrink-0">
            <Zap size={40} fill="currentColor" />
          </div>
          <div>
            <h4 className="text-2xl font-black tracking-tighter text-purple-900 uppercase italic mb-2">Acceso Exclusivo para Graduados</h4>
            <p className="text-purple-800 font-medium leading-relaxed">
              Solo los <span className="font-black italic">Empresarios Validados</span> pueden postularse a estos proyectos. Gradúate en la Academia para desbloquear estas oportunidades y empezar a generar ingresos reales dentro del ecosistema.
            </p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-purple-600 text-white rounded-2xl font-black uppercase tracking-tighter shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] whitespace-nowrap"
          >
            Ir a la Academia
          </motion.button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProjects.map((project) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col"
          >
            <div className="flex justify-between items-start mb-6">
              <span className="px-3 py-1 bg-orange-100 text-orange-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-200">
                {project.category}
              </span>
              <div className="flex items-center gap-1 text-green-600 font-black italic">
                <DollarSign size={16} />
                {project.budget}
              </div>
            </div>
            
            <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-4 leading-tight">{project.title}</h3>
            <p className="text-gray-500 font-medium mb-8 line-clamp-3 flex-grow leading-relaxed">{project.description}</p>
            
            <div className="space-y-4 mb-8 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                <Clock size={14} />
                Publicado por {project.clientName}
              </div>
              <div className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest">
                <CheckCircle2 size={14} className={project.status === 'open' ? 'text-green-500' : 'text-orange-500'} />
                Estado: {project.status === 'open' ? 'Abierto' : 'En Proceso'}
              </div>
            </div>

            <button 
              disabled={!isGraduated || project.status !== 'open'}
              className={`w-full py-4 rounded-2xl font-black uppercase tracking-tighter transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2 ${
                isGraduated && project.status === 'open' 
                ? 'bg-black text-white hover:bg-orange-600' 
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Zap size={18} />
              {isGraduated ? 'Postularme Ahora' : 'Solo Graduados'}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Project Creation Modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white border-4 border-black rounded-[48px] p-10 max-w-2xl w-full shadow-[20px_20px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-4xl font-black tracking-tighter uppercase italic">Publicar Proyecto</h2>
                <button onClick={() => setShowForm(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <Zap className="rotate-45" />
                </button>
              </div>

              <form onSubmit={handleCreateProject} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400">Título del Proyecto</label>
                  <input
                    required
                    type="text"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Ej: Rediseño de Identidad Visual para Panadería"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400">Descripción Detallada</label>
                  <textarea
                    required
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    className="w-full h-32 p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Describe lo que necesitas, los entregables y el plazo..."
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Presupuesto Estimado ($)</label>
                    <input
                      required
                      type="number"
                      value={newProject.budget}
                      onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
                      className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black uppercase tracking-widest text-gray-400">Categoría</label>
                    <select
                      value={newProject.category}
                      onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                      className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500 appearance-none"
                    >
                      <option>Diseño</option>
                      <option>Marketing</option>
                      <option>Desarrollo</option>
                      <option>Consultoría</option>
                      <option>Ventas</option>
                    </select>
                  </div>
                </div>

                <button
                  disabled={isSubmitting}
                  className="w-full py-5 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <CheckCircle2 size={24} />}
                  Publicar Oportunidad
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
