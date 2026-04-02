import { useState, useEffect, FormEvent } from 'react';
import { db, collection, onSnapshot, addDoc, handleFirestoreError, OperationType, query, orderBy } from '../firebase';
import { useAuth } from '../AuthContext';
import { X, ShoppingBag, Plus, Tag, Trash2, Loader2, MapPin, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProductCatalogProps {
  business: any;
  onClose: () => void;
}

export default function ProductCatalog({ business, onClose }: ProductCatalogProps) {
  const { user, profile } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    type: 'product',
    image: '',
    available: true,
    currentLocation: ''
  });

  const isOwner = user && user.uid === business.ownerUid;
  const canAddProduct = isOwner && profile && (
    (newProduct.type === 'service' && profile.level >= 4) ||
    (newProduct.type === 'product' && profile.level >= 5 && profile.isVerified)
  );

  useEffect(() => {
    const path = `businesses/${business.id}/products`;
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, [business.id]);

  const handleAddProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (!canAddProduct || isSubmitting) return;

    setIsSubmitting(true);
    const path = `businesses/${business.id}/products`;
    try {
      await addDoc(collection(db, path), {
        ...newProduct,
        price: Number(newProduct.price),
        createdAt: new Date().toISOString()
      });
      setShowAddForm(false);
      setNewProduct({ name: '', description: '', price: '', type: 'product', image: '', available: true, currentLocation: '' });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContact = (product: any) => {
    const whatsapp = business.contact || profile?.whatsapp;
    if (whatsapp) {
      const text = encodeURIComponent(`Hola, me interesa el ${product.type === 'service' ? 'servicio' : 'producto'} "${product.name}" que vi en Netamente.`);
      window.open(`https://wa.me/${whatsapp.replace(/\+/g, '').replace(/\s/g, '')}?text=${text}`, '_blank');
    } else {
      alert('Este vendedor no ha configurado su WhatsApp aún.');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white border-4 border-black rounded-[40px] w-full max-w-4xl overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] flex flex-col max-h-[90vh]"
      >
        <div className="flex justify-between items-center p-8 border-b-2 border-black bg-gray-50">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl border-2 border-black overflow-hidden bg-white">
              <img src={business.logo || `https://picsum.photos/seed/${business.id}/100/100`} alt={business.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <h2 className="text-3xl font-black tracking-tighter uppercase italic">{business.name}</h2>
              <p className="text-sm text-gray-500 font-bold uppercase tracking-widest">Catálogo de Productos y Servicios</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-all">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {isOwner && !showAddForm && (
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full py-4 border-2 border-dashed border-black rounded-2xl flex items-center justify-center gap-2 font-black uppercase tracking-tighter hover:bg-gray-50 transition-all mb-8"
            >
              <Plus size={20} />
              Agregar Item al Catálogo
            </button>
          )}

          <AnimatePresence>
            {showAddForm && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                onSubmit={handleAddProduct}
                className="bg-orange-50 border-2 border-black rounded-3xl p-6 mb-8 space-y-4 overflow-hidden"
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-black tracking-tighter uppercase italic">Nuevo Item</h3>
                  <button type="button" onClick={() => setShowAddForm(false)}><X size={20} /></button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Tipo</label>
                    <select
                      value={newProduct.type}
                      onChange={(e) => setNewProduct({ ...newProduct, type: e.target.value })}
                      className="w-full p-3 bg-white border-2 border-black rounded-xl font-bold outline-none"
                    >
                      <option value="product">Producto (Nivel 5 + Verificado)</option>
                      <option value="service">Servicio (Nivel 4)</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Nombre</label>
                    <input
                      required
                      type="text"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="w-full p-3 bg-white border-2 border-black rounded-xl font-bold outline-none"
                      placeholder="Ej: Café de Grano"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Descripción</label>
                  <textarea
                    required
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    className="w-full h-24 p-3 bg-white border-2 border-black rounded-xl font-bold outline-none resize-none"
                    placeholder="Describe tu producto o servicio..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Precio ($)</label>
                    <input
                      required
                      type="number"
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      className="w-full p-3 bg-white border-2 border-black rounded-xl font-bold outline-none"
                      placeholder="0"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">URL Imagen (Opcional)</label>
                    <input
                      type="url"
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      className="w-full p-3 bg-white border-2 border-black rounded-xl font-bold outline-none"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Ubicación Actual (Opcional)</label>
                    <input
                      type="text"
                      value={newProduct.currentLocation}
                      onChange={(e) => setNewProduct({ ...newProduct, currentLocation: e.target.value })}
                      className="w-full p-3 bg-white border-2 border-black rounded-xl font-bold outline-none"
                      placeholder="Ej: Feria Central, Puesto 4"
                    />
                  </div>
                  <div className="flex items-center gap-4 pt-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={newProduct.available}
                        onChange={(e) => setNewProduct({ ...newProduct, available: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                      <span className="ml-3 text-sm font-black uppercase tracking-tighter italic">En Stock / Disponible</span>
                    </label>
                  </div>
                </div>

                {!canAddProduct && (
                  <p className="text-xs text-red-500 font-bold">
                    {newProduct.type === 'product' 
                      ? 'Necesitas Nivel 5 y ser Vendedor Verificado para vender productos.' 
                      : 'Necesitas Nivel 4 para ofrecer servicios.'}
                  </p>
                )}

                <button
                  disabled={!canAddProduct || isSubmitting}
                  className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Plus size={18} />}
                  Agregar al Catálogo
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {products.length === 0 ? (
              <div className="col-span-full py-20 text-center bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-200">
                <p className="text-gray-500 font-black uppercase italic">Aún no hay items en el catálogo.</p>
              </div>
            ) : (
              products.map((product) => (
                <div key={product.id} className="group p-6 bg-white border-4 border-black rounded-[32px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all flex flex-col gap-4">
                  <div className="relative aspect-square bg-gray-100 rounded-2xl border-2 border-black overflow-hidden">
                    <img src={product.image || `https://picsum.photos/seed/${product.id}/400/400`} alt={product.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 left-3 px-3 py-1 bg-black text-white rounded-full text-[10px] font-black uppercase tracking-widest">
                      {product.type}
                    </div>
                    {product.available ? (
                      <div className="absolute top-3 right-3 p-1.5 bg-green-500 text-white rounded-full border-2 border-white shadow-lg">
                        <CheckCircle2 size={16} />
                      </div>
                    ) : (
                      <div className="absolute top-3 right-3 p-1.5 bg-red-500 text-white rounded-full border-2 border-white shadow-lg">
                        <XCircle size={16} />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xl font-black tracking-tighter uppercase italic leading-tight">{product.name}</h4>
                      <span className="text-2xl font-black text-orange-600">${product.price.toLocaleString()}</span>
                    </div>
                    <p className="text-sm text-gray-500 font-medium line-clamp-2">{product.description}</p>
                    
                    {product.currentLocation && (
                      <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-gray-400">
                        <MapPin size={12} className="text-orange-500" />
                        {product.currentLocation}
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => handleContact(product)}
                    className="w-full py-3 bg-black text-white rounded-xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={16} />
                    Consultar / Comprar
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
