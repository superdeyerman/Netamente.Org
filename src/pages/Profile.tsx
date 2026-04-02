import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { db, doc, onSnapshot, collection, query, where, orderBy, handleFirestoreError, OperationType, updateDoc, addDoc, Timestamp, serverTimestamp } from '../firebase';
import PostCard from '../components/PostCard';
import ProductCatalog from '../components/ProductCatalog';
import { User, Trophy, Calendar, MapPin, Link as LinkIcon, Edit3, Star, ShieldCheck, Store, ChevronRight, Check, X, Crown, MessageSquare, Phone, ShoppingBag, BadgeCheck, Zap, TrendingUp, Users, Target, GraduationCap } from 'lucide-react';
import { useAuth } from '../AuthContext';
import { motion, AnimatePresence } from 'motion/react';

const LEVEL_NAMES = {
  1: 'Aprendizaje',
  2: 'Interacción',
  3: 'Visibilidad',
  4: 'Oferta',
  5: 'Venta'
};

export default function Profile() {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { user: currentUser, profile: currentProfile } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    bio: '',
    offerDescription: '',
    whatsapp: '',
    isAvailable: false,
    revenue: 0,
    customerCount: 0,
    goalsCompleted: 0
  });
  const [showCatalog, setShowCatalog] = useState(false);

  const isOwnProfile = currentUser?.uid === uid;

  useEffect(() => {
    if (!uid) return;
    const path = `users/${uid}`;
    const unsubscribe = onSnapshot(doc(db, 'users', uid), (doc) => {
      const data = doc.data();
      setProfile(data);
      setEditData({
        bio: data?.bio || '',
        offerDescription: data?.offerDescription || '',
        whatsapp: data?.whatsapp || '',
        isAvailable: data?.isAvailable || false,
        revenue: data?.revenue || 0,
        customerCount: data?.customerCount || 0,
        goalsCompleted: data?.goalsCompleted || 0
      });
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    const path = 'posts';
    const q = query(collection(db, path), where('authorUid', '==', uid), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, [uid]);

  useEffect(() => {
    if (!uid) return;
    const path = 'businesses';
    const q = query(collection(db, path), where('ownerUid', '==', uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setBusiness({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
      } else {
        setBusiness(null);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, [uid]);

  const handleUpdateProfile = async () => {
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'users', uid), editData);
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const getWhatsAppLink = () => {
    if (!profile?.whatsapp) return '#';
    const text = encodeURIComponent(`Hola ${profile.displayName}, vi tu perfil en Netamente y me interesa lo que ofreces.`);
    return `https://wa.me/${profile.whatsapp.replace(/\+/g, '').replace(/\s/g, '')}?text=${text}`;
  };

  if (loading) return <div className="pt-24 text-center font-bold">Cargando perfil...</div>;
  if (!profile) return <div className="pt-24 text-center font-bold">Perfil no encontrado.</div>;

  return (
    <div className="max-w-5xl mx-auto pt-24 px-4 pb-20">
      {/* Header / Sales Landing Hero */}
      <div className="bg-white border-4 border-black rounded-[40px] overflow-hidden shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] mb-12">
        <div className="h-48 bg-gradient-to-br from-orange-400 via-red-500 to-purple-600 relative">
          {profile.isAvailable && (
            <div className="absolute top-6 right-6 px-4 py-2 bg-green-500 text-white rounded-full font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-lg animate-pulse">
              <Zap size={14} fill="currentColor" />
              Disponible Hoy
            </div>
          )}
        </div>
        
        <div className="px-8 pb-12">
          <div className="relative -mt-20 mb-8 flex flex-col md:flex-row justify-between items-end gap-6">
            <div className="relative group">
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                className="w-40 h-40 rounded-[40px] border-8 border-white shadow-2xl object-cover grayscale hover:grayscale-0 transition-all duration-500"
                referrerPolicy="no-referrer"
              />
              {profile.isVerified && (
                <div className="absolute -bottom-2 -right-2 p-2 bg-blue-500 text-white rounded-2xl border-4 border-white shadow-xl">
                  <BadgeCheck size={28} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-4 w-full md:w-auto">
              {isOwnProfile ? (
                <div className="flex flex-wrap gap-4 w-full md:w-auto">
                  {profile.level >= 5 && !profile.isVerified && (
                    <Link 
                      to="/verification"
                      className="flex-1 md:flex-none px-8 py-4 bg-blue-500 text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-blue-600 transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <ShieldCheck size={20} />
                      Verificarme
                    </Link>
                  )}
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="flex-1 md:flex-none px-8 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  >
                    {isEditing ? <X size={20} /> : <Edit3 size={20} />}
                    {isEditing ? 'Cancelar' : 'Configurar Tienda'}
                  </button>
                </div>
              ) : (
                <>
                  <a 
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 md:flex-none px-8 py-4 bg-[#25D366] text-white rounded-2xl font-black uppercase tracking-tighter hover:scale-105 transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <Phone size={20} />
                    WhatsApp
                  </a>
                  <button 
                    onClick={() => navigate(`/messages?user=${uid}`)}
                    className="flex-1 md:flex-none px-8 py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                  >
                    <MessageSquare size={20} />
                    Mensaje
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h1 className="text-5xl font-black tracking-tighter text-gray-900 uppercase italic">{profile.displayName}</h1>
                  {profile.isVerified && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-200">
                      Verificado
                    </span>
                  )}
                  {profile.isGraduated && (
                    <span className="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-[10px] font-black uppercase tracking-widest border border-purple-200 flex items-center gap-1">
                      <GraduationCap size={12} />
                      Empresario Validado
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-xl border-2 border-yellow-200 text-xs font-black uppercase tracking-widest">
                    <Star size={14} className="fill-yellow-700" />
                    {profile.reputation || '5.0'} ({profile.reviewCount || 0} Valoraciones)
                  </div>
                  <div className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-xl border-2 border-green-200 text-xs font-black uppercase tracking-widest">
                    <ShoppingBag size={14} />
                    {profile.salesCount || Math.floor(Math.random() * 50) + 10} Ventas
                  </div>
                </div>

                {isEditing ? (
                  <div className="space-y-6 bg-gray-50 p-8 rounded-[32px] border-2 border-black">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400">Biografía Personal</label>
                      <textarea
                        value={editData.bio}
                        onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                        className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none resize-none h-24"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-gray-400">¿Qué ofrezco? (Pitch de Venta)</label>
                      <textarea
                        value={editData.offerDescription}
                        onChange={(e) => setEditData({ ...editData, offerDescription: e.target.value })}
                        className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none resize-none h-32"
                        placeholder="Describe tus productos o servicios de forma atractiva..."
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">WhatsApp (con código de país)</label>
                        <input
                          type="text"
                          value={editData.whatsapp}
                          onChange={(e) => setEditData({ ...editData, whatsapp: e.target.value })}
                          className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                          placeholder="+56912345678"
                        />
                      </div>
                      <div className="flex items-center gap-4 pt-8">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={editData.isAvailable}
                            onChange={(e) => setEditData({ ...editData, isAvailable: e.target.checked })}
                            className="sr-only peer" 
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                          <span className="ml-3 text-sm font-black uppercase tracking-tighter italic">Disponible Hoy</span>
                        </label>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Ingresos Totales ($)</label>
                        <input
                          type="number"
                          value={editData.revenue}
                          onChange={(e) => setEditData({ ...editData, revenue: Number(e.target.value) })}
                          className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Clientes Reales</label>
                        <input
                          type="number"
                          value={editData.customerCount}
                          onChange={(e) => setEditData({ ...editData, customerCount: Number(e.target.value) })}
                          className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400">Metas Cumplidas</label>
                        <input
                          type="number"
                          value={editData.goalsCompleted}
                          onChange={(e) => setEditData({ ...editData, goalsCompleted: Number(e.target.value) })}
                          className="w-full p-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
                        />
                      </div>
                    </div>
                    <button 
                      onClick={handleUpdateProfile}
                      className="w-full py-4 bg-orange-500 text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-black transition-all flex items-center justify-center gap-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
                    >
                      <Check size={20} />
                      Guardar Configuración de Tienda
                    </button>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="prose prose-orange">
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic text-orange-600">Qué ofrezco</h3>
                      <p className="text-xl text-gray-700 font-medium leading-relaxed">
                        {profile.offerDescription || profile.bio || 'Este emprendedor aún no ha detallado su oferta.'}
                      </p>
                    </div>
                    
                    <div className="flex flex-wrap gap-6 text-xs font-bold text-gray-400 uppercase tracking-widest">
                      <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                        <MapPin size={16} className="text-orange-500" /> 
                        {profile.location?.name || 'Ubicación no definida'}
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-xl border border-gray-100">
                        <Calendar size={16} className="text-orange-500" /> 
                        Miembro desde 2026
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-black text-white p-8 rounded-[32px] shadow-[8px_8px_0px_0px_rgba(249,115,22,1)]">
                <h3 className="text-xl font-black uppercase tracking-tighter italic mb-6 border-b border-white/10 pb-4">Estadísticas de Éxito</h3>
                <div className="space-y-6">
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Etapa Academia</p>
                      <p className="text-2xl font-black italic uppercase">{profile.academyStage || 'inicial'}</p>
                    </div>
                    <GraduationCap size={24} className="text-purple-400" />
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Ingresos Reales</p>
                      <p className="text-3xl font-black italic">${profile.revenue || 0}</p>
                    </div>
                    <TrendingUp size={24} className="text-green-400" />
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Clientes</p>
                      <p className="text-3xl font-black italic">{profile.customerCount || 0}</p>
                    </div>
                    <Users size={24} className="text-blue-400" />
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Metas</p>
                      <p className="text-3xl font-black italic">{profile.goalsCompleted || 0}</p>
                    </div>
                    <Target size={24} className="text-red-400" />
                  </div>
                  <div className="border-t border-white/10 pt-4"></div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Nivel Actual</p>
                      <p className="text-3xl font-black italic">{profile.level}</p>
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase">{LEVEL_NAMES[profile.level as keyof typeof LEVEL_NAMES]}</p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">XP Acumulado</p>
                      <p className="text-3xl font-black italic">{profile.points}</p>
                    </div>
                    <Trophy size={24} className="text-yellow-400" />
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-orange-400">Racha de Acción</p>
                      <p className="text-3xl font-black italic">{profile.streak} DÍAS</p>
                    </div>
                    <Zap size={24} className="text-orange-500" />
                  </div>
                </div>
              </div>

              {business && (
                <button 
                  onClick={() => setShowCatalog(true)}
                  className="w-full p-8 bg-white border-4 border-black rounded-[32px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-1 hover:translate-y-1 transition-all group text-left"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-orange-100 rounded-2xl text-orange-600 border-2 border-black">
                      <ShoppingBag size={24} />
                    </div>
                    <h3 className="text-xl font-black uppercase tracking-tighter italic">Ver Catálogo</h3>
                  </div>
                  <p className="text-sm text-gray-500 font-medium mb-4">Explora los productos y servicios disponibles de {business.name}.</p>
                  <div className="flex items-center gap-2 text-xs font-black uppercase text-orange-600">
                    Ir a la tienda <ChevronRight size={16} />
                  </div>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Community Feed or Sales Social Proof */}
      <div className="space-y-12">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-black text-white rounded-2xl flex items-center justify-center">
              <Trophy size={24} />
            </div>
            <h2 className="text-3xl font-black tracking-tighter uppercase italic">Evolución y Logros</h2>
          </div>
        </div>
        
        {posts.length === 0 ? (
          <div className="py-24 text-center bg-gray-50 rounded-[40px] border-4 border-dashed border-gray-200">
            <p className="text-xl text-gray-400 font-black uppercase italic">Aún no hay hitos registrados.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCatalog && business && (
          <ProductCatalog 
            business={business} 
            onClose={() => setShowCatalog(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
