import { useState, useEffect } from 'react';
import { db, collection, query, where, onSnapshot, addDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { Video, ShoppingBag, MessageSquare, Heart, Users, X, Send, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LiveStream {
  id: string;
  sellerId: string;
  sellerName: string;
  title: string;
  viewerCount: number;
  status: 'live' | 'ended';
  featuredProductId?: string;
}

export default function LiveSales() {
  const { user, profile } = useAuth();
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [showStartModal, setShowStartModal] = useState(false);
  const [streamTitle, setStreamTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'live_streams'),
      where('status', '==', 'live')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStreams(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LiveStream)));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'live_streams'));

    return () => unsubscribe();
  }, []);

  const handleStartStream = async () => {
    if (!user || !streamTitle.trim()) return;

    try {
      const docRef = await addDoc(collection(db, 'live_streams'), {
        sellerId: user.uid,
        sellerName: user.displayName,
        title: streamTitle.trim(),
        viewerCount: 0,
        status: 'live',
        createdAt: serverTimestamp()
      });
      setShowStartModal(false);
      setStreamTitle('');
      // In a real app, we'd redirect to the stream view or open it
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'live_streams');
    }
  };

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-5xl font-black tracking-tighter uppercase italic mb-2">LIVE SHOPPING</h1>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Ventas en tiempo real y conexión directa</p>
        </div>
        {profile?.level >= 4 && (
          <button 
            onClick={() => setShowStartModal(true)}
            className="px-8 py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-black transition-all flex items-center gap-2 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-2 border-black"
          >
            <Video size={20} />
            Transmitir en Vivo
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse font-black text-gray-300">BUSCANDO TRANSMISIONES...</div>
      ) : streams.length === 0 ? (
        <div className="py-32 text-center bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-200">
          <Video className="mx-auto mb-6 text-gray-200" size={64} />
          <h2 className="text-2xl font-black uppercase tracking-tighter italic text-gray-400">No hay transmisiones activas</h2>
          <p className="text-gray-400 font-bold uppercase tracking-widest text-xs mt-2">Vuelve más tarde o inicia tu propia transmisión.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {streams.map((stream) => (
            <motion.div
              key={stream.id}
              whileHover={{ y: -8 }}
              onClick={() => setActiveStream(stream)}
              className="bg-white border-4 border-black rounded-[32px] overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] cursor-pointer group"
            >
              <div className="aspect-video bg-gray-900 relative flex items-center justify-center overflow-hidden">
                <div className="absolute top-4 left-4 px-3 py-1 bg-red-600 text-white text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1 animate-pulse">
                  <div className="w-2 h-2 bg-white rounded-full" />
                  EN VIVO
                </div>
                <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 text-white text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1 backdrop-blur-md">
                  <Users size={12} />
                  {stream.viewerCount}
                </div>
                <Video size={48} className="text-gray-700 group-hover:scale-110 transition-transform" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-black uppercase tracking-tighter italic mb-1 truncate">{stream.title}</h3>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Por {stream.sellerName}</p>
                <div className="flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-gray-200" />
                    ))}
                  </div>
                  <span className="text-[10px] font-black uppercase text-orange-500">Unirse ahora →</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Start Stream Modal */}
      <AnimatePresence>
        {showStartModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-4 border-black rounded-[40px] w-full max-w-lg p-8 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black uppercase tracking-tighter italic">Nueva Transmisión</h3>
                <button onClick={() => setShowStartModal(false)}><X size={24} /></button>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400">Título de la Transmisión</label>
                  <input 
                    type="text"
                    value={streamTitle}
                    onChange={(e) => setStreamTitle(e.target.value)}
                    className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                    placeholder="Ej: Liquidación de Temporada - Artesanías"
                  />
                </div>
                <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-2xl">
                  <p className="text-[10px] font-black uppercase text-orange-600 flex items-center gap-2">
                    <Zap size={14} fill="currentColor" /> Consejo de Venta
                  </p>
                  <p className="text-xs font-bold text-orange-800 mt-1">
                    Asegúrate de tener tus productos listos para mostrar. Los usuarios podrán ver tu catálogo mientras transmites.
                  </p>
                </div>
                <button 
                  onClick={handleStartStream}
                  disabled={!streamTitle.trim()}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Video size={20} />
                  Empezar a Transmitir
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Active Stream View (Simplified) */}
        {activeStream && (
          <div className="fixed inset-0 z-[120] bg-black flex flex-col md:flex-row">
            {/* Video Area */}
            <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
              <div className="absolute top-8 left-8 z-10">
                <div className="flex items-center gap-4">
                  <div className="px-4 py-2 bg-red-600 text-white text-xs font-black uppercase tracking-widest rounded-full animate-pulse">EN VIVO</div>
                  <div className="px-4 py-2 bg-black/50 text-white text-xs font-black uppercase tracking-widest rounded-full backdrop-blur-md flex items-center gap-2">
                    <Users size={16} /> {activeStream.viewerCount}
                  </div>
                </div>
                <h2 className="text-white text-3xl font-black uppercase tracking-tighter italic mt-4 drop-shadow-lg">{activeStream.title}</h2>
              </div>
              
              <Video size={120} className="text-gray-800" />
              
              <button 
                onClick={() => setActiveStream(null)}
                className="absolute top-8 right-8 p-3 bg-white/10 text-white hover:bg-white/20 rounded-full backdrop-blur-md"
              >
                <X size={24} />
              </button>
            </div>

            {/* Interaction Area */}
            <div className="w-full md:w-96 bg-white flex flex-col border-l-4 border-black">
              <div className="p-6 border-b-4 border-black bg-gray-50">
                <h3 className="font-black uppercase tracking-tighter italic">Chat en Vivo</h3>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-orange-100 border border-black" />
                  <div>
                    <p className="text-[10px] font-black uppercase text-gray-400">Usuario 123</p>
                    <p className="text-sm font-bold">¡Qué bonitos productos!</p>
                  </div>
                </div>
              </div>
              <div className="p-6 border-t-4 border-black bg-white space-y-4">
                <div className="flex gap-4">
                  <input 
                    type="text"
                    placeholder="Comenta algo..."
                    className="flex-1 px-4 py-3 bg-gray-50 border-2 border-black rounded-xl font-bold outline-none"
                  />
                  <button className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center">
                    <Send size={20} />
                  </button>
                </div>
                <div className="flex gap-2">
                  <button className="flex-1 py-3 bg-orange-500 text-white rounded-xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2">
                    <ShoppingBag size={14} /> Ver Productos
                  </button>
                  <button className="w-12 h-12 border-2 border-black rounded-xl flex items-center justify-center hover:bg-red-50 text-red-500">
                    <Heart size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
