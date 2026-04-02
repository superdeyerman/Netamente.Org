import { useAuth } from '../AuthContext';
import { signInWithPopup, googleProvider, auth, signOut } from '../firebase';
import { 
  LogIn, 
  LogOut, 
  User, 
  Trophy, 
  LayoutDashboard, 
  MessageSquare, 
  Bell, 
  Menu, 
  X, 
  Target, 
  MapPin, 
  ShoppingBag,
  Brain,
  LifeBuoy,
  Crown,
  BookOpen,
  Users,
  Video,
  Briefcase
} from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

export default function Navbar() {
  const { user, profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const handleLogin = () => signInWithPopup(auth, googleProvider);
  const handleLogout = () => signOut(auth);

  const navItems = [
    { name: 'Inicio', path: '/', icon: LayoutDashboard },
    { name: 'Mapa', path: '/map', icon: MapPin },
    { name: 'Comunidad', path: '/community', icon: Users },
    { name: 'Mercado', path: '/marketplace', icon: ShoppingBag },
    { name: 'Proyectos', path: '/projects', icon: Briefcase },
    { name: 'Cursos', path: '/courses', icon: BookOpen },
    { name: 'Mensajes', path: '/messages', icon: MessageSquare },
    { name: 'Live', path: '/live-sales', icon: Video },
    { name: 'Asesoría', path: '/ai-advisor', icon: Brain },
    { name: 'Soporte', path: '/support', icon: LifeBuoy },
    { name: 'Club', path: '/club', icon: Crown },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <Link to="/" className="text-2xl font-black tracking-tighter text-orange-600">NETAMENTE</Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  location.pathname === item.path ? 'text-orange-600' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center gap-4">
                <Link to={`/profile/${user.uid}`} className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <div className="flex flex-col items-end">
                    <span className="text-xs font-bold text-orange-600">Nivel {profile?.level}</span>
                    <span className="text-[10px] text-gray-400">{profile?.points} pts</span>
                  </div>
                  <img src={user.photoURL || ''} alt="" className="w-8 h-8 rounded-full border-2 border-orange-500" />
                </Link>
                <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-full text-sm font-bold hover:bg-gray-800 transition-all"
              >
                <LogIn size={18} />
                Entrar
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 text-gray-600">
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white border-b border-gray-100 px-4 py-6"
          >
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 text-lg font-bold text-gray-900"
                >
                  <item.icon size={24} />
                  {item.name}
                </Link>
              ))}
              {!user && (
                <button
                  onClick={handleLogin}
                  className="w-full py-3 bg-black text-white rounded-xl font-bold"
                >
                  Entrar con Google
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
