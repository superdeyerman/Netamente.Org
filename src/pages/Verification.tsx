import React, { useState, useEffect } from 'react';
import { db, collection, query, where, onSnapshot, addDoc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { ShieldCheck, Upload, CheckCircle, Clock, AlertCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Verification() {
  const { user, profile } = useAuth();
  const [status, setStatus] = useState<'none' | 'pending' | 'approved' | 'rejected'>('none');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    taxId: '',
    address: '',
    description: ''
  });

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'seller_verifications'),
      where('uid', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const data = snapshot.docs[0].data();
        setStatus(data.status);
      }
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'seller_verifications'));

    return () => unsubscribe();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || profile?.level < 5) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'seller_verifications'), {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        ...formData,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      setStatus('pending');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'seller_verifications');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return <div className="pt-24 text-center font-black">INICIA SESIÓN PARA VERIFICAR TU CUENTA</div>;

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-20">
      <div className="bg-white border-4 border-black rounded-[40px] p-8 md:p-12 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] border-2 border-black">
            <ShieldCheck size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter uppercase italic">VERIFICACIÓN DE VENDEDOR</h1>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">Eleva tu confianza y escala tus ventas</p>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center animate-pulse font-black text-gray-300">CARGANDO ESTADO...</div>
        ) : (
          <div className="space-y-12">
            {/* Status Display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${status === 'pending' ? 'bg-orange-50 border-orange-500' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <Clock size={20} className={status === 'pending' ? 'text-orange-500' : 'text-gray-400'} />
                  <h3 className="font-black uppercase tracking-tighter">Pendiente</h3>
                </div>
                <p className="text-xs font-bold text-gray-500 uppercase">Tu solicitud está en revisión por nuestro equipo.</p>
              </div>
              <div className={`p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${status === 'approved' ? 'bg-green-50 border-green-500' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <CheckCircle size={20} className={status === 'approved' ? 'text-green-500' : 'text-gray-400'} />
                  <h3 className="font-black uppercase tracking-tighter">Aprobado</h3>
                </div>
                <p className="text-xs font-bold text-gray-500 uppercase">¡Eres un vendedor verificado oficialmente!</p>
              </div>
              <div className={`p-6 rounded-3xl border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] ${status === 'rejected' ? 'bg-red-50 border-red-500' : 'bg-gray-50'}`}>
                <div className="flex items-center gap-3 mb-2">
                  <AlertCircle size={20} className={status === 'rejected' ? 'text-red-500' : 'text-gray-400'} />
                  <h3 className="font-black uppercase tracking-tighter">Rechazado</h3>
                </div>
                <p className="text-xs font-bold text-gray-500 uppercase">Tu solicitud no fue aprobada. Revisa los requisitos.</p>
              </div>
            </div>

            {status === 'none' && (
              <div className="space-y-8">
                <div className="bg-blue-50 border-4 border-blue-500 p-8 rounded-[32px]">
                  <h3 className="text-xl font-black uppercase tracking-tighter italic mb-4 flex items-center gap-2">
                    <AlertCircle size={24} /> Requisitos de Verificación
                  </h3>
                  <ul className="space-y-4">
                    <li className="flex items-center gap-3 font-bold text-sm">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 border-black ${profile?.level >= 5 ? 'bg-green-500' : 'bg-gray-200'}`}>
                        {profile?.level >= 5 && <CheckCircle size={14} className="text-white" />}
                      </div>
                      Alcanzar el Nivel 5 (Venta)
                    </li>
                    <li className="flex items-center gap-3 font-bold text-sm">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center border-2 border-black bg-gray-200"></div>
                      Completar información de negocio
                    </li>
                    <li className="flex items-center gap-3 font-bold text-sm">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center border-2 border-black bg-gray-200"></div>
                      Validación de identidad (Manual)
                    </li>
                  </ul>
                </div>

                {profile?.level >= 5 ? (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Nombre del Negocio / Marca</label>
                        <input 
                          type="text"
                          required
                          value={formData.businessName}
                          onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                          className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="Ej: Artesanías del Sur"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">ID Fiscal / RUT (Opcional)</label>
                        <input 
                          type="text"
                          value={formData.taxId}
                          onChange={(e) => setFormData({...formData, taxId: e.target.value})}
                          className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                          placeholder="12.345.678-9"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400">Dirección Física o Base de Operaciones</label>
                      <input 
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                        className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="Calle Falsa 123, Santiago"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400">Descripción de Actividad</label>
                      <textarea 
                        required
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full h-32 p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                        placeholder="Cuéntanos qué vendes y cómo operas..."
                      />
                    </div>
                    <button 
                      type="submit"
                      disabled={submitting}
                      className="w-full py-6 bg-blue-500 text-white rounded-[24px] font-black uppercase tracking-widest text-sm hover:bg-blue-600 transition-all flex items-center justify-center gap-3 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] border-2 border-black disabled:opacity-50"
                    >
                      {submitting ? 'ENVIANDO...' : 'ENVIAR SOLICITUD DE VERIFICACIÓN'}
                      <ArrowRight size={20} />
                    </button>
                  </form>
                ) : (
                  <div className="p-8 text-center bg-gray-100 rounded-[32px] border-4 border-dashed border-gray-300">
                    <p className="font-black uppercase tracking-tighter italic text-gray-400">
                      Debes alcanzar el <span className="text-orange-500">Nivel 5</span> para solicitar la verificación.
                    </p>
                  </div>
                )}
              </div>
            )}

            {status === 'pending' && (
              <div className="py-12 text-center space-y-6">
                <div className="w-24 h-24 bg-orange-100 text-orange-500 rounded-[32px] flex items-center justify-center mx-auto border-4 border-black animate-bounce">
                  <Clock size={48} />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter italic">Solicitud en Proceso</h2>
                <p className="text-gray-500 font-bold max-w-md mx-auto">
                  Estamos revisando tu información. Este proceso puede tardar entre 24 y 48 horas hábiles. Te notificaremos por correo.
                </p>
              </div>
            )}

            {status === 'approved' && (
              <div className="py-12 text-center space-y-6">
                <div className="w-24 h-24 bg-green-100 text-green-500 rounded-[32px] flex items-center justify-center mx-auto border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                  <CheckCircle size={48} />
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tighter italic">¡Verificado con Éxito!</h2>
                <p className="text-gray-500 font-bold max-w-md mx-auto">
                  Ya tienes el sello de confianza en tu perfil. Tus productos ahora tienen mayor visibilidad y prioridad en el mapa.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
