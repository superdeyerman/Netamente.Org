import { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, where, handleFirestoreError, OperationType, doc } from '../firebase';
import { useAuth } from '../AuthContext';
import { Gift, Star, Zap, Shield, Crown, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const BENEFITS = [
  {
    id: 'b1',
    title: 'Asesoría IA Ilimitada',
    description: 'Acceso sin restricciones a nuestro mentor digital para resolver dudas de tu negocio.',
    tier: 'free',
    icon: <Zap size={24} />
  },
  {
    id: 'b2',
    title: 'Visibilidad en el Mapa',
    description: 'Tu negocio aparecerá destacado en el mapa social para atraer más clientes.',
    tier: 'premium',
    icon: <Shield size={24} />
  },
  {
    id: 'b3',
    title: 'Descuentos en Ferias',
    description: 'Hasta un 30% de descuento en el arriendo de puestos en ferias asociadas.',
    tier: 'premium',
    icon: <Gift size={24} />
  },
  {
    id: 'b4',
    title: 'Acceso a Cursos Premium',
    description: 'Aprende habilidades avanzadas de marketing, finanzas y ventas.',
    tier: 'premium',
    icon: <Crown size={24} />
  }
];

export default function Club() {
  const { user, profile } = useAuth();
  const [membership, setMembership] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const path = `memberships/${user.uid}`;
    const unsubscribe = onSnapshot(doc(db, 'memberships', user.uid), (doc) => {
      setMembership(doc.exists() ? doc.data() : { type: 'free' });
      setIsLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
      setIsLoading(false);
    });
    return unsubscribe;
  }, [user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-orange-600" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      <div className="mb-12 text-center">
        <div className="inline-flex p-4 bg-black text-white rounded-3xl shadow-[6px_6px_0px_0px_rgba(249,115,22,1)] mb-6">
          <Crown size={48} />
        </div>
        <h1 className="text-7xl font-black tracking-tighter uppercase italic mb-4">CLUB DE BENEFICIOS</h1>
        <p className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">
          Únete a la comunidad de emprendedores que están escalando sus negocios con herramientas exclusivas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
          {BENEFITS.map((benefit) => (
            <motion.div
              key={benefit.id}
              whileHover={{ y: -5 }}
              className={`brutalist-card p-8 border-4 ${
                benefit.tier === 'premium' ? 'bg-orange-50 border-orange-500' : 'bg-white border-black'
              }`}
            >
              <div className={`w-14 h-14 rounded-2xl border-2 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                benefit.tier === 'premium' ? 'bg-orange-500 text-white' : 'bg-black text-white'
              }`}>
                {benefit.icon}
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-2">{benefit.title}</h3>
              <p className="text-sm text-gray-600 font-bold mb-6 leading-relaxed">{benefit.description}</p>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest border-2 border-black ${
                  benefit.tier === 'premium' ? 'bg-orange-500 text-white' : 'bg-black text-white'
                }`}>
                  {benefit.tier}
                </span>
                {membership?.type === benefit.tier || (membership?.type === 'premium' && benefit.tier === 'free') ? (
                  <span className="flex items-center gap-1 text-green-600 text-[10px] font-black uppercase tracking-widest">
                    <CheckCircle2 size={12} /> Activo
                  </span>
                ) : null}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-8">
          <div className="p-8 bg-black text-white rounded-[40px] border-4 border-black shadow-[12px_12px_0px_0px_rgba(249,115,22,1)]">
            <h3 className="text-3xl font-black tracking-tighter uppercase italic mb-6">Tu Membresía</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center border-2 border-white">
                  <Crown size={32} />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-orange-500">Plan Actual</p>
                  <h4 className="text-2xl font-black tracking-tighter uppercase italic">{membership?.type || 'Gratis'}</h4>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-black uppercase tracking-widest text-gray-400">
                  <span>Progreso de Nivel</span>
                  <span>{profile?.level}/5</span>
                </div>
                <div className="w-full h-4 bg-gray-800 rounded-full overflow-hidden border-2 border-white">
                  <div 
                    className="h-full bg-orange-500 transition-all duration-500"
                    style={{ width: `${(profile?.level || 0) * 20}%` }}
                  />
                </div>
              </div>

              {membership?.type === 'free' && (
                <button className="w-full py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-white hover:text-black transition-all flex items-center justify-center gap-2">
                  Mejorar a Premium
                  <ArrowRight size={20} />
                </button>
              )}
            </div>
          </div>

          <div className="brutalist-card">
            <h4 className="font-black uppercase tracking-tighter mb-4 italic">¿Cómo funciona?</h4>
            <p className="text-xs text-gray-500 font-medium leading-relaxed">
              El Club de Beneficios recompensa tu crecimiento. A medida que subes de nivel y validas tu negocio, desbloqueas mejores herramientas y descuentos exclusivos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
