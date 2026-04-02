import { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { 
  BookOpen, 
  Star, 
  Lock, 
  Trophy, 
  TrendingUp, 
  Users, 
  Target, 
  Zap, 
  GraduationCap, 
  Briefcase,
  CheckCircle2,
  ArrowRight,
  BadgeCheck
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

const ACADEMY_STAGES = [
  {
    id: 'initial',
    title: 'Nivel Inicial',
    description: 'Sin conocimientos previos. Comienza con bases sólidas y ejecuta tus primeras acciones.',
    focus: ['Cursos básicos', 'Primeras misiones', 'Mentalidad emprendedora'],
    color: 'bg-blue-500'
  },
  {
    id: 'intermediate',
    title: 'Nivel Intermedio',
    description: 'Ya tienes una idea. Aplica estrategias reales y comienza a generar tus primeros ingresos.',
    focus: ['Validación de mercado', 'Estrategia de ventas', 'Primeros clientes'],
    color: 'bg-purple-500'
  },
  {
    id: 'advanced',
    title: 'Nivel Avanzado',
    description: 'Negocio activo. Optimiza tus procesos internos y escala tus ventas de forma sistemática.',
    focus: ['Optimización de procesos', 'Escalamiento', 'Marketing avanzado'],
    color: 'bg-orange-500'
  },
  {
    id: 'expert',
    title: 'Nivel Experto',
    description: 'Empresa consolidada. Genera ingresos estables y ofrece tus servicios al ecosistema.',
    focus: ['Consolidación empresarial', 'Liderazgo', 'Mentoría y Servicios'],
    color: 'bg-black'
  }
];

export default function University() {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);

  const [isRequesting, setIsRequesting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const path = 'courses';
    const q = query(collection(db, path), orderBy('title'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, []);

  const currentStageIndex = ACADEMY_STAGES.findIndex(s => s.id === (profile?.academyStage || 'initial'));

  const handleRequestGraduation = async () => {
    if (!profile || profile.isGraduated) return;
    
    // Requirements check (placeholder logic)
    const meetsRequirements = 
      (profile.level || 0) >= 5 && 
      (profile.revenue || 0) >= 1000 && 
      (profile.customerCount || 0) >= 20;

    if (!meetsRequirements) {
      alert("Aún no cumples con todos los requisitos de resultados reales para graduarte.");
      return;
    }

    setIsRequesting(true);
    try {
      const { updateDoc, doc, serverTimestamp } = await import('../firebase');
      await updateDoc(doc(db, 'users', profile.uid), {
        isGraduated: true,
        graduationBadge: 'Empresario Validado',
        graduationDate: serverTimestamp(),
        academyStage: 'expert' // Ensure they are expert if graduated
      });
      setShowSuccess(true);
    } catch (error) {
      console.error('Error requesting graduation:', error);
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      {/* Academy Header */}
      <div className="mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-orange-600 mb-4"
        >
          <GraduationCap size={24} />
          <span className="text-sm font-black uppercase tracking-widest">Academia de Ejecución Real</span>
        </motion.div>
        <h1 className="text-6xl md:text-7xl font-black tracking-tighter mb-6 uppercase italic leading-none">
          FORJA TU CAMINO <br />
          <span className="text-orange-500">COMO EMPRESARIO</span>
        </h1>
        <p className="text-xl text-gray-600 font-medium max-w-3xl leading-relaxed">
          No solo aprendes, construyes. Nuestra academia te guía desde la idea inicial hasta la consolidación de una empresa sostenible con resultados medibles.
        </p>
      </div>

      {/* Progression Timeline */}
      <div className="mb-24">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-3xl font-black tracking-tighter uppercase italic">Tu Progreso Estratégico</h2>
          <div className="px-4 py-2 bg-orange-100 text-orange-600 rounded-full text-xs font-black uppercase tracking-widest">
            Etapa Actual: {ACADEMY_STAGES[currentStageIndex]?.title}
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
          {/* Connection Line (Desktop) */}
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 -z-10" />
          
          {ACADEMY_STAGES.map((stage, index) => {
            const isCompleted = index < currentStageIndex;
            const isCurrent = index === currentStageIndex;
            
            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className={`p-8 rounded-[32px] border-4 transition-all ${
                  isCurrent ? 'bg-white border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]' : 
                  isCompleted ? 'bg-gray-50 border-gray-200 opacity-60' : 'bg-white border-gray-100'
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 text-white ${stage.color}`}>
                  {isCompleted ? <CheckCircle2 size={24} /> : <span className="font-black text-xl">{index + 1}</span>}
                </div>
                <h3 className="text-xl font-black uppercase tracking-tighter mb-3">{stage.title}</h3>
                <p className="text-sm text-gray-500 font-medium mb-6 leading-snug">{stage.description}</p>
                <div className="space-y-2">
                  {stage.focus.map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                      <Zap size={10} className="text-orange-500" />
                      {item}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Graduation & Metrics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 mb-24">
        <div className="lg:col-span-2">
          <div className="bg-black text-white rounded-[48px] p-12 shadow-[16px_16px_0px_0px_rgba(249,115,22,1)] relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                <Trophy className="text-orange-500" size={32} />
                <h2 className="text-4xl font-black tracking-tighter uppercase italic">Sistema de Graduación</h2>
              </div>
              <p className="text-xl text-gray-300 mb-12 max-w-xl">
                Alcanza el Nivel Experto y demuestra resultados reales para obtener tu insignia de <span className="text-orange-500 font-black italic">EMPRESARIO VALIDADO</span>.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-12">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-orange-500">Requisitos Académicos</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm font-medium">
                      <CheckCircle2 size={18} className="text-green-500" />
                      Completar 10 cursos clave
                    </li>
                    <li className="flex items-center gap-3 text-sm font-medium">
                      <CheckCircle2 size={18} className="text-green-500" />
                      Cumplir 50 misiones de ejecución
                    </li>
                    <li className="flex items-center gap-3 text-sm font-medium">
                      { (profile?.level || 0) >= 5 ? <CheckCircle2 size={18} className="text-green-500" /> : <div className="w-[18px] h-[18px] rounded-full border-2 border-gray-600" /> }
                      Alcanzar Nivel 5 (XP)
                    </li>
                  </ul>
                </div>
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-orange-500">Resultados Reales</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-sm font-medium">
                      { (profile?.revenue || 0) >= 1000 ? <CheckCircle2 size={18} className="text-green-500" /> : <div className="w-[18px] h-[18px] rounded-full border-2 border-gray-600" /> }
                      Generar $1,000 USD en ingresos
                    </li>
                    <li className="flex items-center gap-3 text-sm font-medium">
                      { (profile?.customerCount || 0) >= 20 ? <CheckCircle2 size={18} className="text-green-500" /> : <div className="w-[18px] h-[18px] rounded-full border-2 border-gray-600" /> }
                      Validación de 20 clientes reales
                    </li>
                  </ul>
                </div>
              </div>

              {profile?.isGraduated ? (
                <div className="flex items-center gap-4 p-6 bg-green-500/20 border-2 border-green-500 rounded-3xl">
                  <BadgeCheck size={40} className="text-green-500" />
                  <div>
                    <p className="text-xl font-black uppercase tracking-tighter italic">¡Felicidades, Graduado!</p>
                    <p className="text-sm font-medium text-gray-400">Ya eres un Empresario Validado en el ecosistema.</p>
                  </div>
                </div>
              ) : showSuccess ? (
                <div className="p-6 bg-green-500 text-black rounded-3xl font-black uppercase tracking-tighter italic animate-bounce">
                  ¡Solicitud de Graduación Exitosa!
                </div>
              ) : (
                <button 
                  onClick={handleRequestGraduation}
                  disabled={isRequesting}
                  className="brutalist-button bg-orange-500 border-white text-black hover:bg-white transition-colors disabled:opacity-50"
                >
                  {isRequesting ? 'Procesando...' : 'Solicitar Graduación'}
                </button>
              )}
            </div>
            {/* Background Decoration */}
            <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl" />
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-xl font-black uppercase tracking-tighter mb-6 italic">Tus Métricas de Éxito</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ingresos Totales</p>
                  <p className="text-2xl font-black italic">${profile?.revenue || 0} USD</p>
                </div>
                <TrendingUp className="text-green-500" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Clientes Reales</p>
                  <p className="text-2xl font-black italic">{profile?.customerCount || 0}</p>
                </div>
                <Users className="text-blue-500" />
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Objetivos Cumplidos</p>
                  <p className="text-2xl font-black italic">{profile?.goalsCompleted || 0}</p>
                </div>
                <Target className="text-orange-500" />
              </div>
            </div>
          </div>

          <div className="bg-orange-50 border-4 border-orange-200 rounded-[40px] p-8">
            <h3 className="text-lg font-black uppercase tracking-tighter mb-4 italic text-orange-600">Oportunidades Post-Graduación</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Briefcase size={18} className="text-orange-500 mt-1" />
                <p className="text-sm font-medium text-orange-900">Acceso a bolsa de trabajo exclusiva para proyectos reales.</p>
              </li>
              <li className="flex items-start gap-3">
                <Zap size={18} className="text-orange-500 mt-1" />
                <p className="text-sm font-medium text-orange-900">Ofrece tus servicios profesionales en el Marketplace.</p>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Course Catalog */}
      <div>
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-4xl font-black tracking-tighter uppercase italic">Base de Formación</h2>
          <div className="flex gap-2">
            <button className="px-4 py-2 bg-black text-white rounded-full text-xs font-black uppercase tracking-widest">Todos</button>
            <button className="px-4 py-2 bg-gray-100 text-gray-400 rounded-full text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-colors">Negocios</button>
            <button className="px-4 py-2 bg-gray-100 text-gray-400 rounded-full text-xs font-black uppercase tracking-widest hover:bg-gray-200 transition-colors">Ventas</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course) => (
            <motion.div
              key={course.id}
              whileHover={{ y: -8 }}
              className="brutalist-card group cursor-pointer"
            >
              <div className="aspect-video bg-gray-100 rounded-xl mb-4 overflow-hidden relative">
                <img 
                  src={course.thumbnail || `https://picsum.photos/seed/${course.id}/400/225`} 
                  alt={course.title}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                  referrerPolicy="no-referrer"
                />
                {course.isPremium && !profile?.isPremium && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center">
                    <Lock className="text-white" size={32} />
                  </div>
                )}
              </div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-600">{course.category}</span>
                {course.isPremium && <Star size={14} className="text-yellow-500 fill-yellow-500" />}
              </div>
              <h3 className="text-2xl font-black tracking-tighter mb-2 group-hover:text-orange-600 transition-colors">{course.title}</h3>
              <p className="text-sm text-gray-500 mb-6 line-clamp-2 font-medium">{course.description}</p>
              <button className="w-full brutalist-button flex items-center justify-center gap-2 group-hover:bg-black group-hover:text-white transition-all">
                <BookOpen size={18} />
                Empezar Módulo
                <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
