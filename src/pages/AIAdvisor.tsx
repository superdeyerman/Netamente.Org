import * as React from 'react';
import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Brain, Send, Loader2, Sparkles, History, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

export default function AIAdvisor() {
  const { user, profile } = useAuth();
  const [description, setDescription] = useState('');
  const [challenge, setChallenge] = useState('');
  const [advice, setAdvice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<{q: string, a: string}[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !challenge) return;

    setIsLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const context = `
        Etapa de Academia: ${profile?.academyStage || 'inicial'}
        Nivel: ${profile?.level || 1}
        Ingresos: $${profile?.revenue || 0}
        Clientes: ${profile?.customerCount || 0}
        Metas Cumplidas: ${profile?.goalsCompleted || 0}
        Graduado: ${profile?.isGraduated ? 'Sí' : 'No'}
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Actúa como un mentor experto para emprendedores urbanos en la plataforma NETAMENTE.ORG. 
        
        Contexto del emprendedor:
        ${context}

        El emprendedor describe su negocio así: "${description}". 
        Su desafío actual es: "${challenge}".
        
        Proporciona consejos prácticos, pasos a seguir y palabras de aliento. 
        Asegúrate de que tus consejos sean adecuados para su etapa actual (${profile?.academyStage || 'inicial'}).
        Si es un principiante, enfócate en la ejecución básica. Si es avanzado o experto, enfócate en optimización y escalamiento.
        Mantén un tono profesional pero cercano y motivador.`,
      });

      const adviceText = response.text;
      if (adviceText) {
        setAdvice(adviceText);
        setHistory([{ q: challenge, a: adviceText }, ...history]);
      }
    } catch (error) {
      console.error('Error fetching advice:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pt-24 px-4 pb-20">
      <div className="mb-12">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-4 bg-black text-white rounded-2xl shadow-[4px_4px_0px_0px_rgba(249,115,22,1)]">
            <Brain size={32} />
          </div>
          <div>
            <h1 className="text-5xl font-black tracking-tighter uppercase italic">ASESORÍA IA</h1>
            <p className="text-gray-500 font-bold uppercase tracking-widest text-sm">Tu mentor digital 24/7</p>
          </div>
        </div>
        <p className="text-xl text-gray-600 font-medium max-w-2xl">
          Describe tu negocio y el desafío que enfrentas. Nuestra IA entrenada en emprendimiento urbano te dará consejos prácticos para avanzar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <form onSubmit={handleSubmit} className="brutalist-card space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">¿De qué trata tu negocio?</label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full h-32 p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                placeholder="Ej: Vendo café de especialidad en una feria itinerante y quiero expandirme a un local fijo..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-gray-400">¿Cuál es tu desafío actual?</label>
              <input
                required
                type="text"
                value={challenge}
                onChange={(e) => setChallenge(e.target.value)}
                className="w-full p-4 bg-gray-50 border-2 border-black rounded-2xl font-bold outline-none focus:ring-2 focus:ring-orange-500"
                placeholder="Ej: ¿Cómo puedo atraer más clientes sin gastar mucho en publicidad?"
              />
            </div>
            <button
              disabled={isLoading}
              className="w-full py-4 bg-black text-white rounded-2xl font-black uppercase tracking-tighter hover:bg-orange-600 transition-all shadow-[6px_6px_0px_0px_rgba(0,0,0,0.2)] flex items-center justify-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={20} />}
              Obtener Asesoría
            </button>
          </form>

          <AnimatePresence>
            {advice && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="brutalist-card bg-orange-50 border-orange-200"
              >
                <div className="flex items-center gap-2 mb-4 text-orange-600">
                  <Sparkles size={20} />
                  <h3 className="font-black uppercase tracking-tighter">Consejo de tu Mentor IA</h3>
                </div>
                <div className="prose prose-orange max-w-none">
                  <p className="text-gray-800 font-medium leading-relaxed whitespace-pre-wrap">
                    {advice}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="brutalist-card">
            <div className="flex items-center gap-2 mb-6">
              <History className="text-orange-600" size={20} />
              <h3 className="font-black uppercase tracking-tighter">Historial</h3>
            </div>
            <div className="space-y-4">
              {history.length === 0 ? (
                <p className="text-gray-400 text-sm font-bold italic">No hay consultas previas.</p>
              ) : (
                history.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => setAdvice(item.a)}
                    className="w-full text-left p-3 rounded-xl hover:bg-gray-100 transition-all border border-transparent hover:border-black group"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <MessageSquare size={12} className="text-gray-400 group-hover:text-orange-600" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Consulta</span>
                    </div>
                    <p className="text-xs font-bold text-gray-700 line-clamp-1">{item.q}</p>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="p-6 bg-black text-white rounded-[32px] border-2 border-black shadow-[8px_8px_0px_0px_rgba(249,115,22,1)]">
            <h4 className="font-black uppercase tracking-tighter mb-2 italic">Tip de Ejecución</h4>
            <p className="text-xs text-gray-400 font-medium">
              La IA es una herramienta, pero la ejecución es tuya. Toma un consejo y aplícalo hoy mismo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
