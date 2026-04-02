import * as React from 'react';
import { useState, useEffect } from 'react';
import { db, collection, addDoc, onSnapshot, query, where, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { LifeBuoy, Send, Plus, X, MessageSquare, Clock, CheckCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Support() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<any[]>([]);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  useEffect(() => {
    if (!user) return;
    const path = 'tickets';
    const q = query(collection(db, path), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTickets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, [user]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSubmitting) return;

    setIsSubmitting(true);
    const path = 'tickets';
    try {
      await addDoc(collection(db, path), {
        userId: user.uid,
        subject,
        description,
        status: 'open',
        createdAt: new Date().toISOString()
      });
      setShowNewTicket(false);
      setSubject('');
      setDescription('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
        <div className="max-w-2xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-black text-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(249,115,22,1)]">
              <LifeBuoy size={32} />
            </div>
            <div>
              <h1 className="text-5xl font-black tracking-tighter uppercase italic">SOPORTE HUMANO</h1>
              <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Estamos aquí para ayudarte</p>
            </div>
          </div>
          <p className="text-xl text-gray-600 font-medium">
            Si tienes problemas técnicos o necesitas ayuda personalizada, abre un ticket y nuestro equipo te responderá lo antes posible.
          </p>
        </div>
        <button
          onClick={() => setShowNewTicket(true)}
          className="flex items-center justify-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)]"
        >
          <Plus size={20} />
          Nuevo Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {tickets.length === 0 ? (
            <div className="py-20 text-center bg-gray-50 rounded-[40px] border-2 border-dashed border-gray-200">
              <p className="text-gray-500 font-bold">No tienes tickets abiertos.</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <motion.button
                key={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                whileHover={{ x: 10 }}
                className="w-full brutalist-card flex items-center gap-6 text-left group"
              >
                <div className={`w-16 h-16 rounded-2xl border-2 border-black flex items-center justify-center flex-shrink-0 transition-colors ${
                  ticket.status === 'open' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                }`}>
                  {ticket.status === 'open' ? <Clock size={24} /> : <CheckCircle size={24} />}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="text-2xl font-black tracking-tighter uppercase italic group-hover:text-orange-600 transition-colors">{ticket.subject}</h3>
                    <span className={`px-3 py-1 text-[10px] font-black rounded-full uppercase tracking-widest border-2 border-black ${
                      ticket.status === 'open' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-500'
                    }`}>
                      {ticket.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 font-medium line-clamp-1 mb-2">{ticket.description}</p>
                  <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <span className="flex items-center gap-1"><Clock size={12} /> {new Date(ticket.createdAt).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><MessageSquare size={12} /> 0 respuestas</span>
                  </div>
                </div>
              </motion.button>
            ))
          )}
        </div>

        <div className="space-y-6">
          <div className="p-8 bg-orange-50 border-2 border-black rounded-[40px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
            <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-4">Preguntas Frecuentes</h3>
            <div className="space-y-4">
              <div className="p-4 bg-white border-2 border-black rounded-2xl">
                <p className="text-sm font-black uppercase tracking-tighter mb-1">¿Cómo subo de nivel?</p>
                <p className="text-xs text-gray-500 font-medium">Completa tareas diarias y participa en la comunidad para ganar XP.</p>
              </div>
              <div className="p-4 bg-white border-2 border-black rounded-2xl">
                <p className="text-sm font-black uppercase tracking-tighter mb-1">¿Cuándo puedo vender?</p>
                <p className="text-xs text-gray-500 font-medium">Debes alcanzar el Nivel 5 y tener tu perfil validado por el equipo.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showNewTicket && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex justify-between items-center p-8 border-b-2 border-black bg-gray-50">
                <h2 className="text-3xl font-black tracking-tighter uppercase italic">Abrir Nuevo Ticket</h2>
                <button onClick={() => setShowNewTicket(false)} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateTicket} className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400">Asunto</label>
                  <input
                    required
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Ej: Problema con el mapa de ferias"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black uppercase tracking-widest text-gray-400">Descripción Detallada</label>
                  <textarea
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full h-48 p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                    placeholder="Describe tu problema o duda con el mayor detalle posible..."
                  />
                </div>
                <button
                  disabled={isSubmitting}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Send size={20} />}
                  Enviar Ticket
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {selectedTicket && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
            >
              <div className="flex justify-between items-center p-8 border-b-2 border-black bg-gray-50">
                <div>
                  <h2 className="text-3xl font-black tracking-tighter uppercase italic">{selectedTicket.subject}</h2>
                  <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Ticket #{selectedTicket.id.slice(0, 8)}</p>
                </div>
                <button onClick={() => setSelectedTicket(null)} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                  <X size={24} />
                </button>
              </div>
              <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0 font-black">U</div>
                  <div className="flex-1 p-4 bg-gray-100 rounded-2xl border border-gray-200">
                    <p className="text-sm font-medium text-gray-800">{selectedTicket.description}</p>
                    <span className="text-[10px] font-black text-gray-400 uppercase mt-2 block">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="text-center py-8 border-t-2 border-dashed border-gray-100">
                  <p className="text-gray-400 text-sm font-bold italic">Esperando respuesta del equipo de soporte...</p>
                </div>
              </div>
              <div className="p-8 border-t-2 border-black bg-gray-50 flex gap-4">
                <input 
                  type="text" 
                  placeholder="Escribe un mensaje..."
                  className="flex-1 p-4 bg-white border-2 border-black rounded-2xl font-bold outline-none"
                />
                <button className="p-4 bg-black text-white rounded-2xl hover:bg-orange-600 transition-all">
                  <Send size={20} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
