import { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { ShoppingBag, Store, Plus, Search, Star, MapPin, ExternalLink, Zap, BadgeCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import BusinessForm from '../components/BusinessForm';
import ProductCatalog from '../components/ProductCatalog';

export default function Marketplace() {
  const { user, profile } = useAuth();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'products' | 'services'>('all');

  useEffect(() => {
    const path = 'businesses';
    const q = query(collection(db, path), orderBy('reputation', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBusinesses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, []);

  const filteredBusinesses = businesses.filter(b => {
    const matchesSearch = b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         b.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'products') return matchesSearch && b.category !== 'Servicios';
    if (activeTab === 'services') return matchesSearch && b.category === 'Servicios';
    return matchesSearch;
  });

  const canCreateBusiness = profile && profile.level >= 3;

  return (
    <div className="max-w-7xl mx-auto pt-24 px-4 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-8">
        <div className="max-w-2xl">
          <h1 className="text-6xl font-black tracking-tighter mb-4 italic uppercase">MERCADO URBANO</h1>
          <p className="text-xl text-gray-600 font-medium">
            Apoya el talento local. Descubre emprendedores que han desbloqueado su potencial y ofrecen productos de calidad.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="flex bg-gray-100 p-1 rounded-2xl border-2 border-black">
            <button 
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'all' ? 'bg-black text-white' : 'text-gray-500 hover:text-black'}`}
            >
              Todos
            </button>
            <button 
              onClick={() => setActiveTab('products')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'products' ? 'bg-black text-white' : 'text-gray-500 hover:text-black'}`}
            >
              Productos
            </button>
            <button 
              onClick={() => setActiveTab('services')}
              className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'services' ? 'bg-black text-white' : 'text-gray-500 hover:text-black'}`}
            >
              Servicios
            </button>
          </div>
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Buscar por rubro o nombre..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            />
          </div>
          {canCreateBusiness && (
            <button 
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
            >
              <Plus size={20} />
              Mi Negocio
            </button>
          )}
        </div>
      </div>

      {!canCreateBusiness && user && (
        <div className="mb-12 p-6 bg-orange-50 border-2 border-orange-200 rounded-3xl flex items-center gap-4">
          <div className="p-3 bg-orange-100 rounded-2xl text-orange-600">
            <Store size={24} />
          </div>
          <div>
            <h4 className="font-black tracking-tighter text-orange-900 uppercase">¿Quieres vender aquí?</h4>
            <p className="text-sm text-orange-800 font-medium">Necesitas alcanzar el <span className="font-black">Nivel 3 (Visibilidad)</span> para registrar tu negocio. ¡Sigue ejecutando!</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {filteredBusinesses.map((business) => (
          <motion.div
            key={business.id}
            whileHover={{ y: -10 }}
            className="bg-white border-4 border-black rounded-[40px] overflow-hidden shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all group p-8"
          >
            <div className="aspect-square bg-gray-100 rounded-[32px] mb-8 overflow-hidden relative border-4 border-black group-hover:rotate-1 transition-transform duration-500">
              <img 
                src={business.logo || `https://picsum.photos/seed/${business.id}/400/400`} 
                alt={business.name}
                className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 px-3 py-1 bg-white border-2 border-black rounded-full flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                <Star size={14} className="text-yellow-500 fill-yellow-500" />
                <span className="text-xs font-black">{business.reputation || '5.0'}</span>
              </div>
              
              {business.isAvailableToday && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-green-500 text-white border-2 border-black rounded-full flex items-center gap-1 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] animate-pulse">
                  <Zap size={12} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Disponible</span>
                </div>
              )}

              {business.isSellingAtFair && (
                <div className="absolute bottom-4 left-4 right-4 px-3 py-2 bg-orange-500 text-white border-2 border-black rounded-xl flex items-center justify-center gap-2 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]">
                  <Store size={14} />
                  <span className="text-[10px] font-black uppercase tracking-widest">Venta en Feria</span>
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-start mb-4">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-1">{business.category}</span>
                <h3 className="text-3xl font-black tracking-tighter group-hover:text-orange-600 transition-colors uppercase italic leading-none">{business.name}</h3>
              </div>
              {business.isVerified && (
                <BadgeCheck size={24} className="text-blue-500" />
              )}
            </div>
            
            <p className="text-sm text-gray-500 mb-8 line-clamp-2 font-medium leading-relaxed">{business.description}</p>
            
            <div className="flex items-center gap-2 text-xs font-bold text-gray-400 mb-8 uppercase tracking-widest">
              <MapPin size={14} className="text-orange-500" />
              {business.location}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setSelectedBusiness(business)}
                className="flex-1 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] flex items-center justify-center gap-2"
              >
                <ShoppingBag size={18} />
                Catálogo
              </button>
              <button className="p-4 border-2 border-black rounded-2xl hover:bg-gray-100 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <ExternalLink size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && (
          <BusinessForm onClose={() => setShowForm(false)} />
        )}
        {selectedBusiness && (
          <ProductCatalog 
            business={selectedBusiness} 
            onClose={() => setSelectedBusiness(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
