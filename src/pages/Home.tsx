import { useState, useEffect } from 'react';
import * as React from 'react';
import { db, collection, query, orderBy, onSnapshot, addDoc, Timestamp, handleFirestoreError, OperationType, signInWithPopup, googleProvider, auth } from '../firebase';
import { useAuth } from '../AuthContext';
import PostCard from '../components/PostCard';
import { Send, Sparkles, TrendingUp, ArrowRight, Rocket, Target, Users, ShoppingBag, Brain, ShieldCheck, MapPin, CheckCircle2, ChevronRight, LogIn } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import Dashboard from './Dashboard';

export default function Home() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const path = 'posts';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, []);

  const handleLogin = () => signInWithPopup(auth, googleProvider);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPost.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const path = 'posts';
    try {
      await addDoc(collection(db, path), {
        authorUid: user.uid,
        authorName: profile?.displayName || user.displayName,
        authorPhoto: profile?.photoURL || user.photoURL,
        content: newPost,
        createdAt: Timestamp.now(),
        likesCount: 0,
        commentsCount: 0,
      });
      setNewPost('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (user) {
    return <Dashboard />;
  }

  const features = [
    {
      icon: <Brain className="text-orange-500" size={32} />,
      title: "Asesoría IA",
      description: "Mentor digital 24/7 para guiar tu negocio desde cero."
    },
    {
      icon: <Target className="text-orange-500" size={32} />,
      title: "Ejecución Real",
      description: "Deja de consumir y empieza a hacer con tareas prácticas."
    },
    {
      icon: <Users className="text-orange-500" size={32} />,
      title: "Comunidad",
      description: "Conéctate con otros emprendedores y crece en conjunto."
    },
    {
      icon: <ShoppingBag className="text-orange-500" size={32} />,
      title: "Marketplace",
      description: "Vende tus productos y servicios a la comunidad local."
    }
  ];

  const steps = [
    { title: "Regístrate", desc: "Inicia sesión con Google en segundos." },
    { title: "Aprende", desc: "Completa cursos prácticos y gana XP." },
    { title: "Ejecuta", desc: "Realiza tareas diarias para subir de nivel." },
    { title: "Vende", desc: "Desbloquea tu marketplace y escala." }
  ];

  return (
    <div className="min-h-screen bg-white selection:bg-orange-500 selection:text-white pt-16">
      {/* Hero Section */}
      <section className="relative pt-20 pb-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center space-y-8 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-600 rounded-full font-black uppercase tracking-widest text-xs border-2 border-orange-200"
            >
              <Rocket size={14} />
              Infraestructura Digital para Emprendedores
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-7xl md:text-9xl font-black tracking-tighter leading-[0.85] uppercase italic"
            >
              DEJA DE SOÑAR.<br />
              <span className="text-orange-500">EMPIEZA A EJECUTAR.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-xl md:text-2xl text-gray-500 font-medium max-w-3xl mx-auto"
            >
              La universidad práctica para la vida y los negocios. Aprende, conecta y vende en la plataforma diseñada para el crecimiento real.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-8"
            >
              <button 
                onClick={handleLogin}
                className="w-full sm:w-auto px-12 py-6 bg-black text-white rounded-[32px] font-black uppercase tracking-tighter text-xl hover:bg-orange-500 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2"
              >
                Comenzar Ahora
                <ArrowRight size={24} />
              </button>
              <Link to="/map" className="w-full sm:w-auto px-12 py-6 bg-white text-black border-4 border-black rounded-[32px] font-black uppercase tracking-tighter text-xl hover:bg-gray-100 transition-all text-center">
                Ver Mapa Social
              </Link>
            </motion.div>
          </div>
        </div>

        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-0 opacity-10 pointer-events-none">
          <div className="absolute top-20 left-10 w-64 h-64 bg-orange-500 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-black rounded-full blur-3xl" />
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-32 bg-black text-white px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div>
            <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-none mb-8">
              EL SISTEMA TRADICIONAL <span className="text-orange-500">ESTÁ ROTO.</span>
            </h2>
            <div className="space-y-6 text-xl text-gray-400 font-medium">
              <p>Mucha teoría, poca acción. Los emprendedores urbanos están solos, sin guía y sin herramientas reales para escalar.</p>
              <p>NETAMENTE nace para cambiar eso. No somos una red social, somos una infraestructura de ejecución.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-square bg-gray-900 rounded-[40px] border-2 border-gray-800 flex items-center justify-center p-8 text-center">
                <p className="text-xs font-black uppercase tracking-widest text-orange-500">Punto Crítico 0{i}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl font-black tracking-tighter uppercase italic mb-4">TODO LO QUE NECESITAS</h2>
            <p className="text-xl text-gray-500 font-medium">Herramientas diseñadas para el mundo real.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((f, i) => (
              <div key={i} className="p-10 bg-white border-4 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] group hover:bg-black hover:text-white transition-all cursor-default">
                <div className="mb-6 p-4 bg-gray-100 rounded-2xl inline-block group-hover:bg-orange-500 transition-all">
                  {f.icon}
                </div>
                <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-4">{f.title}</h3>
                <p className="text-gray-500 group-hover:text-gray-400 font-medium leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-32 bg-gray-50 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl font-black tracking-tighter uppercase italic mb-4">TU CAMINO AL ÉXITO</h2>
            <p className="text-xl text-gray-500 font-medium">Un proceso claro y progresivo.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            {steps.map((s, i) => (
              <div key={i} className="relative">
                <div className="text-8xl font-black text-orange-500/20 absolute -top-10 -left-4 z-0">{i + 1}</div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-2">{s.title}</h3>
                  <p className="text-gray-500 font-medium">{s.desc}</p>
                </div>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-6 translate-x-full text-gray-200">
                    <ChevronRight size={32} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-4">
        <div className="max-w-7xl mx-auto bg-black rounded-[60px] p-12 md:p-24 text-center text-white relative overflow-hidden shadow-[20px_20px_0px_0px_rgba(249,115,22,1)]">
          <div className="relative z-10 space-y-8">
            <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
              ¿LISTO PARA <br />
              <span className="text-orange-500">TRANSFORMARTE?</span>
            </h2>
            <p className="text-xl text-gray-400 font-medium max-w-2xl mx-auto">
              Únete a miles de emprendedores que ya están construyendo el futuro de la economía urbana.
            </p>
            <button 
              onClick={handleLogin}
              className="px-12 py-6 bg-orange-500 text-white rounded-[32px] font-black uppercase tracking-tighter text-xl hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2 mx-auto"
            >
              Empezar Gratis
              <ArrowRight size={24} />
            </button>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 blur-3xl rounded-full" />
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t-2 border-black px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-2">
            <h2 className="text-4xl font-black tracking-tighter uppercase italic mb-6">NETAMENTE.ORG</h2>
            <p className="text-gray-500 font-medium max-w-sm">
              Infraestructura digital para el crecimiento personal y económico de los emprendedores urbanos.
            </p>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-6 text-gray-400">Plataforma</h4>
            <ul className="space-y-4 font-bold uppercase tracking-tighter text-sm">
              <li><Link to="/map" className="hover:text-orange-500 transition-colors">Mapa Social</Link></li>
              <li><Link to="/marketplace" className="hover:text-orange-500 transition-colors">Marketplace</Link></li>
              <li><Link to="/courses" className="hover:text-orange-500 transition-colors">Cursos</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-6 text-gray-400">Legal</h4>
            <ul className="space-y-4 font-bold uppercase tracking-tighter text-sm">
              <li><a href="#" className="hover:text-orange-500 transition-colors">Privacidad</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Términos</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Contacto</a></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-gray-100 flex flex-col md:row justify-between items-center gap-4">
          <p className="text-xs font-black uppercase tracking-widest text-gray-400">© 2026 NETAMENTE.ORG - Todos los derechos reservados</p>
          <div className="flex gap-6">
            <div className="w-8 h-8 bg-black rounded-lg" />
            <div className="w-8 h-8 bg-black rounded-lg" />
            <div className="w-8 h-8 bg-black rounded-lg" />
          </div>
        </div>
      </footer>
    </div>
  );
}
