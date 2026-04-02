import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { db, collection, onSnapshot, handleFirestoreError, OperationType } from '../firebase';
import { Search, MapPin, Store, Tent, X, Navigation, Phone, Clock, Zap, BadgeCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

// Fix Leaflet default icon issue
const markerIcon = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const markerIconRetina = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png';
const markerShadow = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIconRetina,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons for different types
const createIcon = (color: string, isAvailable: boolean = false) => new L.DivIcon({
  className: 'custom-div-icon',
  html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid black; display: flex; align-items: center; justify-content: center; box-shadow: 4px 4px 0px 0px rgba(0,0,0,1); position: relative;">
    <div style="width: 10px; height: 10px; background-color: white; border-radius: 50%;"></div>
    ${isAvailable ? '<div style="position: absolute; top: -5px; right: -5px; width: 12px; height: 12px; background-color: #22c55e; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px rgba(34, 197, 94, 0.5);"></div>' : ''}
  </div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15]
});

const icons = {
  fair: createIcon('#f97316'), // orange
  business: (isAvailable: boolean) => createIcon('#3b82f6', isAvailable), // blue
  space: createIcon('#22c55e') // green
};

export default function MapView() {
  const [fairs, setFairs] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [spaces, setSpaces] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'fairs' | 'businesses' | 'spaces'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([-33.4489, -70.6693]); // Santiago, Chile

  useEffect(() => {
    // Fetch Fairs
    const unsubscribeFairs = onSnapshot(collection(db, 'fairs'), (snapshot) => {
      setFairs(snapshot.docs.map(doc => ({ id: doc.id, type: 'fair', ...doc.data() })));
    });

    // Fetch Businesses
    const unsubscribeBusinesses = onSnapshot(collection(db, 'businesses'), (snapshot) => {
      setBusinesses(snapshot.docs.map(doc => ({ id: doc.id, type: 'business', ...doc.data() })));
    });

    // Fetch Public Spaces
    const unsubscribeSpaces = onSnapshot(collection(db, 'public_spaces'), (snapshot) => {
      setSpaces(snapshot.docs.map(doc => ({ id: doc.id, type: 'space', ...doc.data() })));
    });

    return () => {
      unsubscribeFairs();
      unsubscribeBusinesses();
      unsubscribeSpaces();
    };
  }, []);

  const allItems = [...fairs, ...businesses, ...spaces].filter(item => {
    const matchesFilter = filter === 'all' || 
      (filter === 'fairs' && item.type === 'fair') ||
      (filter === 'businesses' && item.type === 'business') ||
      (filter === 'spaces' && item.type === 'space');
    
    const matchesSearch = item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="h-screen w-full relative pt-16 flex flex-col md:flex-row overflow-hidden">
      {/* Sidebar Controls */}
      <div className="w-full md:w-96 bg-white border-r-4 border-black z-10 flex flex-col p-6 overflow-y-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-black tracking-tighter uppercase italic mb-2">MAPA SOCIAL</h1>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-[10px]">Infraestructura Digital Urbana</p>
        </div>

        <div className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Buscar ferias, negocios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'all', label: 'Todos' },
              { id: 'fairs', label: 'Ferias' },
              { id: 'businesses', label: 'Negocios' },
              { id: 'spaces', label: 'Espacios' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id as any)}
                className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black uppercase tracking-tighter text-xs border-2 transition-all ${
                  filter === f.id ? 'bg-black text-white border-black shadow-[4px_4px_0px_0px_rgba(249,115,22,1)]' : 'bg-white text-black border-gray-200 hover:border-black'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* List of nearby items */}
          <div className="space-y-4 pt-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Resultados Cercanos</h3>
            {allItems.map((item) => (
              <motion.div
                key={item.id}
                whileHover={{ x: 4 }}
                onClick={() => {
                  setSelectedItem(item);
                  if (item.lat && item.lng) setMapCenter([item.lat, item.lng]);
                }}
                className="p-4 bg-white border-2 border-black rounded-2xl cursor-pointer hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all flex items-center gap-4 relative overflow-hidden"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white ${
                  item.type === 'fair' ? 'bg-orange-500' : item.type === 'business' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  {item.type === 'fair' ? <Tent size={20} /> : item.type === 'business' ? <Store size={20} /> : <MapPin size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-black uppercase tracking-tighter truncate">{item.name}</h4>
                    {item.isAvailableToday && <Zap size={12} className="text-green-500 fill-green-500" />}
                  </div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest truncate">{item.location}</p>
                </div>
                {item.isSellingAtFair && (
                  <div className="absolute top-0 right-0 px-2 py-0.5 bg-orange-500 text-white text-[8px] font-black uppercase tracking-widest rounded-bl-lg">
                    En Feria
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="flex-1 relative bg-gray-100">
        <MapContainer 
          center={mapCenter} 
          zoom={13} 
          style={{ height: '100%', width: '100%' }}
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {allItems.map((item) => (
            item.lat && item.lng && (
              <Marker 
                key={item.id} 
                position={[item.lat, item.lng]} 
                icon={item.type === 'business' ? icons.business(item.isAvailableToday) : icons[item.type as 'fair' | 'space']}
                eventHandlers={{
                  click: () => setSelectedItem(item),
                }}
              >
                <Popup>
                  <div className="p-2 font-sans">
                    <h3 className="font-black uppercase tracking-tighter">{item.name}</h3>
                    <p className="text-xs text-gray-500">{item.location}</p>
                    {item.isAvailableToday && (
                      <span className="text-[10px] font-black uppercase text-green-600 flex items-center gap-1 mt-1">
                        <Zap size={10} fill="currentColor" /> Disponible Hoy
                      </span>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          ))}
          <MapController center={mapCenter} />
        </MapContainer>

        {/* Selected Item Modal */}
        <AnimatePresence>
          {selectedItem && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-full max-w-lg px-4 z-[1000]"
            >
              <div className="bg-white border-4 border-black rounded-[40px] p-8 shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] relative overflow-hidden">
                {selectedItem.isAvailableToday && (
                  <div className="absolute top-0 left-0 right-0 h-2 bg-green-500 animate-pulse" />
                )}
                
                <button 
                  onClick={() => setSelectedItem(null)}
                  className="absolute top-6 right-6 p-2 hover:bg-gray-100 rounded-full"
                >
                  <X size={20} />
                </button>

                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white ${
                    selectedItem.type === 'fair' ? 'bg-orange-500' : selectedItem.type === 'business' ? 'bg-blue-500' : 'bg-green-500'
                  }`}>
                    {selectedItem.type === 'fair' ? <Tent size={32} /> : selectedItem.type === 'business' ? <Store size={32} /> : <MapPin size={32} />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-3xl font-black tracking-tighter uppercase italic leading-none">{selectedItem.name}</h2>
                      {selectedItem.isVerified && <BadgeCheck size={20} className="text-blue-500" />}
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-xs font-bold uppercase tracking-widest mt-1">
                      <MapPin size={12} />
                      {selectedItem.location}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="p-4 bg-gray-50 rounded-2xl border-2 border-black">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Estado / Horario</p>
                    <p className="text-sm font-bold flex items-center gap-2">
                      {selectedItem.isAvailableToday ? (
                        <span className="text-green-600 flex items-center gap-1"><Zap size={14} fill="currentColor" /> Disponible</span>
                      ) : (
                        <><Clock size={14} /> {selectedItem.days || 'Lunes a Viernes'}</>
                      )}
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-2xl border-2 border-black">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-1">Contacto</p>
                    <p className="text-sm font-bold flex items-center gap-2">
                      <Phone size={14} />
                      {selectedItem.contact || 'No disponible'}
                    </p>
                  </div>
                </div>

                {selectedItem.description && (
                  <p className="text-gray-600 font-medium mb-8 leading-relaxed">
                    {selectedItem.description}
                  </p>
                )}

                <div className="flex gap-4">
                  <button className="flex-1 py-4 bg-black text-white rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-orange-500 transition-all flex items-center justify-center gap-2">
                    <Navigation size={18} />
                    Cómo Llegar
                  </button>
                  {selectedItem.type === 'business' && (
                    <Link 
                      to={`/profile/${selectedItem.ownerUid}`}
                      className="px-8 py-4 bg-white text-black border-4 border-black rounded-[24px] font-black uppercase tracking-widest text-xs hover:bg-gray-100 transition-all flex items-center justify-center"
                    >
                      Ver Perfil
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 15);
  }, [center, map]);
  return null;
}
