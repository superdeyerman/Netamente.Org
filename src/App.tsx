import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Challenges from './pages/Challenges';
import Profile from './pages/Profile';
import { motion, AnimatePresence } from 'motion/react';
import { useEffect } from 'react';
import { seedData } from '../seed';

import University from './pages/University';
import Execution from './pages/Execution';
import MapView from './pages/MapView';
import Marketplace from './pages/Marketplace';
import AIAdvisor from './pages/AIAdvisor';
import Support from './pages/Support';
import Club from './pages/Club';
import Community from './pages/Community';
import Courses from './pages/Courses';
import Messages from './pages/Messages';
import Verification from './pages/Verification';
import LiveSales from './pages/LiveSales';
import Projects from './pages/Projects';

function AppContent() {
  const { user, loading } = useAuth();

  useEffect(() => {
    if (user && user.email === 'reverenciamajestad@gmail.com' && user.emailVerified) {
      seedData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-white">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="w-16 h-16 bg-orange-600 rounded-2xl mb-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]"
        />
        <h1 className="text-2xl font-black tracking-tighter text-black uppercase">Cargando NETAMENTE...</h1>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-orange-200">
      <Navbar />
      <main className="container mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/university" element={<University />} />
          <Route path="/execution" element={<Execution />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/ai-advisor" element={<AIAdvisor />} />
          <Route path="/support" element={<Support />} />
          <Route path="/club" element={<Club />} />
          <Route path="/community" element={<Community />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/verification" element={<Verification />} />
          <Route path="/live-sales" element={<LiveSales />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/profile/:uid" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}
