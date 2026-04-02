import * as React from 'react';
import { useState, useEffect } from 'react';
import { db, collection, onSnapshot, query, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { MessageSquare, Send, Plus, Search, Star, MapPin, ExternalLink, Loader2, User, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Community() {
  const { user, profile } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [newPost, setNewPost] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const path = 'posts';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
    return unsubscribe;
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newPost.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const path = 'posts';
    try {
      const { addDoc } = await import('firebase/firestore');
      await addDoc(collection(db, path), {
        authorUid: user.uid,
        authorName: profile?.displayName || 'Emprendedor',
        content: newPost,
        createdAt: new Date().toISOString()
      });
      setNewPost('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredPosts = posts.filter(p => 
    p.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.authorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-20">
      <div className="mb-12">
        <h1 className="text-6xl font-black tracking-tighter mb-4 italic uppercase">COMUNIDAD</h1>
        <p className="text-xl text-gray-600 font-medium">
          Conéctate con otros emprendedores urbanos. Comparte tus lecciones, hitos y desafíos.
        </p>
      </div>

      <div className="space-y-8">
        {user && profile && profile.level >= 2 ? (
          <form onSubmit={handleCreatePost} className="brutalist-card bg-orange-50 border-orange-200 p-6">
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0 font-black">
                {profile.displayName?.[0] || 'U'}
              </div>
              <div className="flex-1 space-y-4">
                <textarea
                  required
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  className="w-full h-32 p-4 bg-white border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                  placeholder="¿Qué has ejecutado hoy? Comparte una lección..."
                />
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                    Gana +20 XP por publicación
                  </p>
                  <button
                    disabled={isSubmitting}
                    className="px-8 py-3 bg-black text-white rounded-xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all flex items-center gap-2"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" /> : <Send size={18} />}
                    Publicar
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="p-6 bg-gray-50 border-2 border-dashed border-gray-200 rounded-[32px] text-center">
            <p className="text-gray-500 font-bold">Necesitas alcanzar el <span className="text-black">Nivel 2 (Interacción)</span> para publicar.</p>
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input 
            type="text"
            placeholder="Buscar en la comunidad..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border-2 border-black rounded-2xl font-bold focus:ring-2 focus:ring-orange-500 outline-none shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]"
          />
        </div>

        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="brutalist-card p-8"
            >
              <div className="flex gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gray-100 border-2 border-black flex items-center justify-center flex-shrink-0 font-black text-xl">
                  {post.authorName?.[0] || 'U'}
                </div>
                <div>
                  <h3 className="text-xl font-black tracking-tighter uppercase italic">{post.authorName}</h3>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-gray-400">
                    <Clock size={12} />
                    {new Date(post.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
              <p className="text-lg text-gray-800 font-medium leading-relaxed mb-6 whitespace-pre-wrap">
                {post.content}
              </p>
              <div className="flex items-center gap-6 pt-6 border-t border-gray-100">
                <button className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-orange-600 transition-colors">
                  <Star size={16} />
                  Inspirador
                </button>
                <button className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-400 hover:text-orange-600 transition-colors">
                  <MessageSquare size={16} />
                  Comentar
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
