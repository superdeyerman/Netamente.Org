import { useState, useEffect, FormEvent } from 'react';
import { db, collection, addDoc, doc, setDoc, getDoc, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { X, Store, MapPin, Phone, MessageSquare, Save, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

interface BusinessFormProps {
  onClose: () => void;
  existingBusiness?: any;
}

export default function BusinessForm({ onClose, existingBusiness }: BusinessFormProps) {
  const { user, profile } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: existingBusiness?.name || '',
    description: existingBusiness?.description || '',
    category: existingBusiness?.category || '',
    location: existingBusiness?.location || '',
    contact: existingBusiness?.contact || '',
    timeActive: existingBusiness?.timeActive || '',
    logo: existingBusiness?.logo || '',
    isAvailableToday: existingBusiness?.isAvailableToday || false,
    isSellingAtFair: existingBusiness?.isSellingAtFair || false,
    currentFairId: existingBusiness?.currentFairId || '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || isSubmitting) return;

    setIsSubmitting(true);
    const path = existingBusiness ? `businesses/${existingBusiness.id}` : 'businesses';
    
    try {
      const data = {
        ...formData,
        ownerUid: user.uid,
        reputation: existingBusiness?.reputation || 5.0,
        level: existingBusiness?.level || 1,
        isVerified: existingBusiness?.isVerified || false,
        updatedAt: new Date().toISOString(),
      };

      if (existingBusiness) {
        await setDoc(doc(db, 'businesses', existingBusiness.id), data);
      } else {
        await addDoc(collection(db, 'businesses'), {
          ...data,
          createdAt: new Date().toISOString(),
        });
      }
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white border-4 border-black rounded-[40px] w-full max-w-2xl overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)]"
      >
        <div className="flex justify-between items-center p-8 border-b-2 border-black bg-orange-50">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-orange-100 rounded-2xl text-orange-600 border-2 border-black">
              <Store size={24} />
            </div>
            <h2 className="text-3xl font-black tracking-tighter uppercase italic">
              {existingBusiness ? 'Editar Negocio' : 'Registrar Negocio'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-all">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">Nombre del Negocio</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Ej: Panadería El Sol"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">Rubro / Categoría</label>
              <input
                required
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Ej: Alimentación, Artesanía..."
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-gray-400">Descripción</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full h-32 p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none resize-none"
              placeholder="Cuéntanos qué haces y por qué eres diferente..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <MapPin size={14} /> Ubicación (Comuna)
              </label>
              <input
                required
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Ej: Maipú, Santiago"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2">
                <Phone size={14} /> Contacto
              </label>
              <input
                required
                type="text"
                value={formData.contact}
                onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Ej: +56 9 1234 5678"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">Tiempo en Actividad</label>
              <input
                type="text"
                value={formData.timeActive}
                onChange={(e) => setFormData({ ...formData, timeActive: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="Ej: 2 años, 6 meses..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">URL del Logo (Opcional)</label>
              <input
                type="url"
                value={formData.logo}
                onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="bg-orange-50 p-6 rounded-3xl border-2 border-black space-y-4">
            <h4 className="text-sm font-black uppercase tracking-tighter italic">Estado de Venta Real</h4>
            <div className="flex flex-wrap gap-6">
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.isAvailableToday}
                  onChange={(e) => setFormData({ ...formData, isAvailableToday: e.target.checked })}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                <span className="ml-3 text-xs font-black uppercase tracking-tighter italic">Disponible Hoy</span>
              </label>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.isSellingAtFair}
                  onChange={(e) => setFormData({ ...formData, isSellingAtFair: e.target.checked })}
                  className="sr-only peer" 
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
                <span className="ml-3 text-xs font-black uppercase tracking-tighter italic">Vendiendo en Feria</span>
              </label>
            </div>
          </div>

          <div className="pt-6">
            <button
              disabled={isSubmitting}
              className="w-full py-5 bg-black text-white rounded-3xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Save size={20} />}
              {existingBusiness ? 'Guardar Cambios' : 'Registrar Mi Negocio'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
