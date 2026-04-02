import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db, collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { Send, User, Search, MessageSquare, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: any;
}

interface ChatPartner {
  uid: string;
  displayName: string;
  photoURL: string;
  lastMessage?: string;
  lastMessageTime?: any;
}

export default function Messages() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialUser = searchParams.get('user');
  const [chats, setChats] = useState<ChatPartner[]>([]);
  const [selectedChat, setSelectedChat] = useState<string | null>(initialUser);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Listen for messages where user is sender or receiver
    const q = query(
      collection(db, 'messages'),
      where('participants', 'array-contains', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const allMessages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      
      // Group by chat partner
      const partnersMap = new Map<string, ChatPartner>();
      
      // If we have an initialUser from URL, make sure they are in the list
      if (initialUser && initialUser !== user.uid) {
        partnersMap.set(initialUser, {
          uid: initialUser,
          displayName: `Usuario ${initialUser.slice(0, 5)}`,
          photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${initialUser}`,
          lastMessage: 'Nueva conversación',
        });
      }

      for (const msg of allMessages) {
        const partnerId = msg.senderId === user.uid ? msg.receiverId : msg.senderId;
        if (!partnersMap.has(partnerId) || partnersMap.get(partnerId)?.lastMessage === 'Nueva conversación') {
          // In a real app, we'd fetch user profiles here. For now, we'll use placeholders or IDs
          partnersMap.set(partnerId, {
            uid: partnerId,
            displayName: `Usuario ${partnerId.slice(0, 5)}`,
            photoURL: `https://api.dicebear.com/7.x/avataaars/svg?seed=${partnerId}`,
            lastMessage: msg.content,
            lastMessageTime: msg.createdAt
          });
        }
      }
      
      setChats(Array.from(partnersMap.values()));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'messages'));

    return () => unsubscribe();
  }, [user, initialUser]);

  useEffect(() => {
    if (!user || !selectedChat) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'messages'),
      where('participants', 'array-contains', user.uid),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatMessages = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Message))
        .filter(msg => 
          (msg.senderId === user.uid && msg.receiverId === selectedChat) ||
          (msg.senderId === selectedChat && msg.receiverId === user.uid)
        );
      setMessages(chatMessages);
    }, (error) => handleFirestoreError(error, OperationType.GET, 'messages'));

    return () => unsubscribe();
  }, [user, selectedChat]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedChat || !newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'messages'), {
        senderId: user.uid,
        receiverId: selectedChat,
        participants: [user.uid, selectedChat],
        content: newMessage.trim(),
        createdAt: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  const filteredChats = chats.filter(chat => 
    chat.displayName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!user) return <div className="pt-24 text-center font-black">INICIA SESIÓN PARA VER TUS MENSAJES</div>;

  return (
    <div className="pt-16 h-screen flex flex-col md:flex-row overflow-hidden bg-gray-50">
      {/* Chat List */}
      <div className={`w-full md:w-96 bg-white border-r-4 border-black flex flex-col ${selectedChat ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-6 border-b-4 border-black">
          <h1 className="text-3xl font-black tracking-tighter uppercase italic mb-4">MENSAJES</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Buscar chat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-2 border-black rounded-xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center animate-pulse font-black text-gray-300">CARGANDO...</div>
          ) : filteredChats.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="mx-auto mb-4 text-gray-200" size={48} />
              <p className="font-black text-gray-400 uppercase tracking-widest text-xs">No hay conversaciones</p>
            </div>
          ) : (
            filteredChats.map(chat => (
              <div 
                key={chat.uid}
                onClick={() => setSelectedChat(chat.uid)}
                className={`p-4 border-b-2 border-gray-100 cursor-pointer transition-all hover:bg-gray-50 flex items-center gap-4 ${selectedChat === chat.uid ? 'bg-orange-50 border-l-8 border-l-orange-500' : ''}`}
              >
                <img src={chat.photoURL} alt="" className="w-12 h-12 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <h4 className="font-black uppercase tracking-tighter truncate">{chat.displayName}</h4>
                    {chat.lastMessageTime && (
                      <span className="text-[8px] font-bold text-gray-400 uppercase">
                        {format(chat.lastMessageTime.toDate(), 'HH:mm', { locale: es })}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 truncate font-medium">{chat.lastMessage}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Chat Window */}
      <div className={`flex-1 flex flex-col bg-white ${!selectedChat ? 'hidden md:flex' : 'flex'}`}>
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b-4 border-black flex items-center gap-4">
              <button onClick={() => setSelectedChat(null)} className="md:hidden p-2 hover:bg-gray-100 rounded-full">
                <ArrowLeft size={20} />
              </button>
              <img 
                src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedChat}`} 
                alt="" 
                className="w-10 h-10 rounded-xl border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]" 
              />
              <div>
                <h3 className="font-black uppercase tracking-tighter">Usuario {selectedChat.slice(0, 8)}</h3>
                <p className="text-[10px] font-bold text-green-500 uppercase tracking-widest">En línea</p>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl border-2 border-black font-medium shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] ${
                    msg.senderId === user.uid ? 'bg-orange-500 text-white' : 'bg-white text-black'
                  }`}>
                    <p>{msg.content}</p>
                    <p className={`text-[8px] mt-1 font-bold uppercase ${msg.senderId === user.uid ? 'text-orange-100' : 'text-gray-400'}`}>
                      {msg.createdAt ? format(msg.createdAt.toDate(), 'HH:mm', { locale: es }) : 'Enviando...'}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-6 border-t-4 border-black bg-white">
              <div className="flex gap-4">
                <input 
                  type="text"
                  placeholder="Escribe un mensaje..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1 px-6 py-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button 
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="w-14 h-14 bg-black text-white rounded-2xl flex items-center justify-center hover:bg-orange-500 transition-all disabled:opacity-50 disabled:hover:bg-black"
                >
                  <Send size={24} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-[32px] flex items-center justify-center mb-6 border-4 border-dashed border-gray-300">
              <MessageSquare size={48} className="text-gray-300" />
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tighter italic mb-2">Selecciona un chat</h2>
            <p className="text-gray-400 font-bold uppercase tracking-widest text-xs max-w-xs">
              Elige una conversación de la lista para empezar a chatear.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
