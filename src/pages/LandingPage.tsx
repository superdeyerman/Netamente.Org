import { useAuth } from '../AuthContext';
import { 
  ArrowRight, 
  Rocket, 
  Target, 
  Users, 
  ShoppingBag, 
  Brain, 
  CheckCircle2, 
  ChevronRight, 
  AlertCircle, 
  Zap, 
  TrendingUp, 
  Briefcase, 
  ShieldCheck,
  Star,
  Layers
} from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  const { login } = useAuth();

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.5 }
  };

  return (
    <div className="min-h-screen bg-white selection:bg-orange-500 selection:text-white font-sans text-black overflow-x-hidden">
      
      {/* 1. HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-20 pb-20 px-4 overflow-hidden bg-[#fafafa]">
        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 text-left">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-600 rounded-full font-bold uppercase tracking-widest text-[10px] border border-orange-200"
              >
                <Zap size={12} fill="currentColor" />
                La plataforma de ejecución real
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] uppercase"
              >
                Aprende, construye y <span className="text-orange-500">escala tu negocio</span> desde cero
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xl md:text-2xl text-gray-600 font-medium max-w-xl leading-relaxed"
              >
                NETAMENTE es la plataforma que te enseña a emprender, te guía paso a paso y te conecta con oportunidades reales para crecer o generar ingresos.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex flex-col sm:flex-row items-center gap-4 pt-4"
              >
                <button 
                  onClick={login}
                  className="w-full sm:w-auto px-10 py-5 bg-black text-white rounded-full font-black uppercase tracking-tighter text-lg hover:bg-orange-500 transition-all shadow-xl flex items-center justify-center gap-3 group"
                >
                  Comenzar gratis
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="w-full sm:w-auto px-10 py-5 bg-white text-black border-2 border-black rounded-full font-black uppercase tracking-tighter text-lg hover:bg-gray-100 transition-all">
                  Ver cómo funciona
                </button>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-4 pt-8 border-t border-gray-200"
              >
                <div className="flex -space-x-3">
                  {[1,2,3,4].map(i => (
                    <img key={i} src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i+10}`} className="w-10 h-10 rounded-full border-2 border-white bg-gray-100" alt="User" />
                  ))}
                </div>
                <p className="text-sm font-bold text-gray-500 uppercase tracking-tight">
                  <span className="text-black">+2,400 emprendedores</span> ejecutando hoy
                </p>
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="relative hidden lg:block"
            >
              <div className="relative z-10 bg-white p-4 rounded-[40px] shadow-2xl border-4 border-black rotate-3 hover:rotate-0 transition-transform duration-500">
                <img 
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=800" 
                  className="rounded-[32px] w-full h-auto grayscale hover:grayscale-0 transition-all duration-700"
                  alt="Emprendimiento Real"
                />
                <div className="absolute -bottom-6 -left-6 bg-orange-500 text-white p-6 rounded-3xl shadow-xl border-4 border-black -rotate-6">
                  <p className="text-4xl font-black tracking-tighter">94%</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest leading-none">Tasa de ejecución</p>
                </div>
                <div className="absolute -top-6 -right-6 bg-black text-white p-6 rounded-3xl shadow-xl border-4 border-orange-500 rotate-6">
                  <TrendingUp size={32} />
                </div>
              </div>
              {/* Decorative elements */}
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-200 rounded-full blur-3xl opacity-50 -z-10" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-200 rounded-full blur-3xl opacity-50 -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. PROBLEMA REAL */}
      <section className="py-32 bg-black text-white px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div {...fadeIn}>
              <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase italic leading-[0.9] mb-8">
                Hoy miles de personas quieren emprender, <span className="text-orange-500">pero no saben por dónde empezar.</span>
              </h2>
              <p className="text-xl text-gray-400 font-medium leading-relaxed">
                Otros ya comenzaron, pero están estancados, solos y sin una guía clara que les diga qué paso dar mañana mismo.
              </p>
            </motion.div>
            <div className="grid gap-4">
              {[
                { text: "No sabes qué hacer primero", icon: <AlertCircle className="text-orange-500" /> },
                { text: "No tienes conocimientos digitales", icon: <AlertCircle className="text-orange-500" /> },
                { text: "No logras conseguir clientes", icon: <AlertCircle className="text-orange-500" /> },
                { text: "No sabes cómo crecer", icon: <AlertCircle className="text-orange-500" /> }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-6 p-8 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-colors"
                >
                  <div className="p-3 bg-orange-500/20 rounded-xl">
                    {item.icon}
                  </div>
                  <p className="text-2xl font-black tracking-tight uppercase italic">{item.text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. SOLUCIÓN */}
      <section className="py-32 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <motion.h2 {...fadeIn} className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
              LA SOLUCIÓN <span className="text-orange-500">NETAMENTE</span>
            </motion.h2>
            <motion.p {...fadeIn} className="text-xl text-gray-500 font-medium max-w-2xl mx-auto">
              Te damos las herramientas, el conocimiento y la guía para avanzar paso a paso hacia un negocio real.
            </motion.p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { title: "Aprende con cursos prácticos", desc: "Educación directa al grano, sin relleno teórico.", icon: <Brain /> },
              { title: "Ejecuta con misiones diarias", desc: "Tareas concretas que te obligan a avanzar hoy.", icon: <Target /> },
              { title: "Mejora con asesoría", desc: "Acompañamiento constante de expertos e IA.", icon: <Users /> },
              { title: "Crece con oportunidades reales", desc: "Acceso a marketplace y red de contactos.", icon: <TrendingUp /> }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-10 bg-[#f3f3f3] rounded-[40px] border-2 border-transparent hover:border-black transition-all group"
              >
                <div className="mb-6 p-4 bg-white rounded-2xl inline-block group-hover:bg-orange-500 group-hover:text-white transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-4 leading-tight">{item.title}</h3>
                <p className="text-gray-500 font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CÓMO FUNCIONA */}
      <section className="py-32 bg-[#0a0a0a] text-white px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24">
            <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic mb-4">CÓMO FUNCIONA</h2>
            <div className="h-2 w-32 bg-orange-500 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {[
              { step: "01", title: "Crea tu perfil", desc: "Define tu identidad emprendedora." },
              { step: "02", title: "Aprende lo necesario", desc: "Módulos cortos y efectivos." },
              { step: "03", title: "Ejecuta acciones", desc: "Completa misiones en el mundo real." },
              { step: "04", title: "Sube de nivel", desc: "Gana XP y desbloquea funciones." },
              { step: "05", title: "Accede a todo", desc: "Oportunidades, servicios y escala." }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="relative p-8 bg-white/5 border border-white/10 rounded-3xl text-center flex flex-col items-center"
              >
                <span className="text-5xl font-black text-orange-500/30 mb-6">{item.step}</span>
                <h3 className="text-xl font-black tracking-tight uppercase mb-2">{item.title}</h3>
                <p className="text-sm text-gray-400 font-medium">{item.desc}</p>
                {i < 4 && (
                  <div className="hidden md:block absolute top-1/2 -right-4 translate-x-full z-20 text-orange-500/20">
                    <ChevronRight size={24} />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. MODELO DE VALOR */}
      <section className="py-32 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12">
            
            {/* Camino 1 */}
            <motion.div 
              {...fadeIn}
              className="p-12 bg-white border-4 border-black rounded-[60px] shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] space-y-8"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-orange-500 text-white rounded-2xl">
                  <Zap size={32} fill="currentColor" />
                </div>
                <h3 className="text-4xl font-black tracking-tighter uppercase italic">Camino 1: Aprender y crecer</h3>
              </div>
              <p className="text-xl text-gray-600 font-medium">Ideal para quienes están empezando y quieren construir sus propias habilidades desde cero.</p>
              <ul className="space-y-4">
                {[
                  "Cursos prácticos de alto impacto",
                  "Misiones de ejecución diaria",
                  "Sistema de progreso gamificado",
                  "Mejora continua basada en datos"
                ].map((text, i) => (
                  <li key={i} className="flex items-center gap-3 text-lg font-bold uppercase tracking-tight">
                    <CheckCircle2 className="text-orange-500" size={24} />
                    {text}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Camino 2 */}
            <motion.div 
              {...fadeIn}
              className="p-12 bg-black text-white border-4 border-black rounded-[60px] shadow-[16px_16px_0px_0px_rgba(249,115,22,1)] space-y-8"
            >
              <div className="flex items-center gap-4">
                <div className="p-4 bg-white text-black rounded-2xl">
                  <TrendingUp size={32} />
                </div>
                <h3 className="text-4xl font-black tracking-tighter uppercase italic">Camino 2: Delegar y escalar</h3>
              </div>
              <p className="text-xl text-gray-400 font-medium">Para quienes ya tienen tracción o capital y necesitan resultados rápidos contratando expertos.</p>
              <ul className="space-y-4">
                {[
                  "Contratar servicios profesionales",
                  "Marketing y ventas delegadas",
                  "Asesoría personalizada 1-a-1",
                  "Crecimiento acelerado y escala"
                ].map((text, i) => (
                  <li key={i} className="flex items-center gap-3 text-lg font-bold uppercase tracking-tight">
                    <CheckCircle2 className="text-orange-500" size={24} />
                    {text}
                  </li>
                ))}
              </ul>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 6. OPORTUNIDADES */}
      <section className="py-32 bg-orange-500 text-white px-4">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <motion.div {...fadeIn} className="space-y-6">
            <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase italic leading-none">
              EN NETAMENTE NO SOLO APRENDES. <br />
              <span className="text-black">TAMBIÉN PUEDES GENERAR INGRESOS.</span>
            </h2>
            <p className="text-2xl font-medium max-w-3xl mx-auto opacity-90">
              Creamos un ecosistema donde tu conocimiento se convierte en dinero real trabajando dentro de la plataforma.
            </p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: "Servicios Profesionales", desc: "Usuarios avanzados ofrecen sus servicios a otros miembros.", icon: <Briefcase /> },
              { title: "Oportunidades Laborales", desc: "Acceso a vacantes exclusivas dentro del ecosistema.", icon: <Star /> },
              { title: "Validación de Habilidades", desc: "Tu nivel es tu mejor currículum, validado por acciones.", icon: <ShieldCheck /> }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-10 bg-black/10 backdrop-blur-sm border-2 border-white/20 rounded-[40px] text-left"
              >
                <div className="mb-6 text-black">{item.icon}</div>
                <h3 className="text-2xl font-black tracking-tighter uppercase italic mb-4">{item.title}</h3>
                <p className="font-medium opacity-80">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. SISTEMA DE NIVELES */}
      <section className="py-32 px-4 bg-white">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
          <motion.div {...fadeIn} className="space-y-8">
            <h2 className="text-6xl font-black tracking-tighter uppercase italic leading-none">
              SISTEMA DE <span className="text-orange-500">NIVELES</span>
            </h2>
            <p className="text-xl text-gray-600 font-medium leading-relaxed">
              No es solo un número. Tu nivel en NETAMENTE representa tu capacidad real de ejecución. A medida que avanzas:
            </p>
            <div className="space-y-4">
              {[
                { title: "Ganas Experiencia (XP)", desc: "Por cada curso y misión completada." },
                { title: "Desbloqueas Funciones", desc: "Marketplace, mensajes directos y más." },
                { title: "Accedes a Oportunidades", desc: "Solo los niveles altos acceden a trabajos premium." }
              ].map((item, i) => (
                <div key={i} className="flex gap-6 items-start">
                  <div className="mt-1 p-2 bg-black text-white rounded-lg">
                    <Layers size={20} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black uppercase tracking-tight">{item.title}</h4>
                    <p className="text-gray-500 font-medium">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="p-12 bg-[#f3f3f3] rounded-[60px] border-4 border-black relative"
          >
            <div className="space-y-6">
              {[1,2,3,4,5].map(lvl => (
                <div key={lvl} className={`p-6 rounded-2xl border-2 flex items-center justify-between ${lvl === 4 ? 'bg-orange-500 border-black text-white scale-105 shadow-xl' : 'bg-white border-gray-200 opacity-50'}`}>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-black">LVL {lvl}</span>
                    <span className="font-bold uppercase tracking-widest text-xs">
                      {lvl === 1 && "Aprendizaje"}
                      {lvl === 2 && "Interacción"}
                      {lvl === 3 && "Visibilidad"}
                      {lvl === 4 && "Oferta de Valor"}
                      {lvl === 5 && "Venta Real"}
                    </span>
                  </div>
                  {lvl === 4 && <Zap size={20} fill="currentColor" />}
                </div>
              ))}
            </div>
            <div className="absolute -top-6 -right-6 bg-black text-white px-6 py-3 rounded-full font-black uppercase tracking-widest text-xs">
              Tu Progreso Real
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. BENEFICIOS CLAVE */}
      <section className="py-32 bg-black text-white px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12">
            {[
              { title: "Habilidades Reales", desc: "Aprende lo que el mercado paga hoy." },
              { title: "Construye tu Negocio", desc: "De la idea a la primera venta guiado." },
              { title: "Genera Ingresos", desc: "Monetiza tu talento en nuestra red." },
              { title: "Comunidad Activa", desc: "Nunca más estarás solo en el camino." }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="space-y-4"
              >
                <CheckCircle2 className="text-orange-500" size={40} />
                <h3 className="text-2xl font-black tracking-tighter uppercase italic leading-tight">{item.title}</h3>
                <p className="text-gray-400 font-medium">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. LLAMADO A LA ACCIÓN FINAL */}
      <section className="py-40 px-4 bg-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto text-center space-y-12 relative z-10">
          <motion.div {...fadeIn} className="space-y-6">
            <h2 className="text-7xl md:text-9xl font-black tracking-tighter uppercase italic leading-[0.85]">
              DEJA DE INTENTAR SOLO. <br />
              <span className="text-orange-500">EMPIEZA CON LA GUÍA CORRECTA.</span>
            </h2>
            <p className="text-2xl md:text-3xl text-gray-500 font-medium max-w-3xl mx-auto">
              El éxito no es suerte, es un sistema de ejecución paso a paso.
            </p>
          </motion.div>
          
          <motion.div {...fadeIn} className="pt-8">
            <button 
              onClick={login}
              className="px-16 py-8 bg-black text-white rounded-full font-black uppercase tracking-tighter text-2xl hover:bg-orange-500 transition-all shadow-[0_20px_50px_rgba(249,115,22,0.3)] flex items-center justify-center gap-4 mx-auto group"
            >
              Comenzar ahora
              <ArrowRight size={32} className="group-hover:translate-x-2 transition-transform" />
            </button>
            <p className="mt-6 text-sm font-bold text-gray-400 uppercase tracking-widest">
              Registro gratuito · Sin tarjetas · Resultados reales
            </p>
          </motion.div>
        </div>

        {/* Decorative background */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] opacity-[0.03] pointer-events-none -z-0">
          <div className="w-full h-full bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:40px_40px]" />
        </div>
      </section>

      {/* 10. FOOTER */}
      <footer className="py-24 bg-[#0a0a0a] text-white px-4 border-t-4 border-orange-500">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16">
          <div className="md:col-span-2 space-y-8">
            <h2 className="text-5xl font-black tracking-tighter uppercase italic">NETAMENTE<span className="text-orange-500">.ORG</span></h2>
            <p className="text-gray-400 font-medium max-w-md text-lg leading-relaxed">
              La infraestructura digital definitiva para transformar sueños en negocios reales y escalables. Educación, ejecución y economía en un solo lugar.
            </p>
            <div className="flex gap-4">
              {['Twitter', 'Instagram', 'LinkedIn', 'YouTube'].map(social => (
                <a key={social} href="#" className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center hover:bg-orange-500 transition-colors group">
                  <span className="sr-only">{social}</span>
                  <div className="w-5 h-5 bg-white group-hover:bg-black transition-colors rounded-sm" />
                </a>
              ))}
            </div>
          </div>
          
          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-8 text-orange-500">Plataforma</h4>
            <ul className="space-y-4 font-bold uppercase tracking-tighter text-lg">
              <li><a href="#" className="hover:text-orange-500 transition-colors flex items-center gap-2">Mapa de Oportunidades <ArrowRight size={14} /></a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors flex items-center gap-2">Marketplace Local <ArrowRight size={14} /></a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors flex items-center gap-2">Cursos Prácticos <ArrowRight size={14} /></a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors flex items-center gap-2">Comunidad <ArrowRight size={14} /></a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black uppercase tracking-widest text-xs mb-8 text-orange-500">Soporte</h4>
            <ul className="space-y-4 font-bold uppercase tracking-tighter text-lg">
              <li><a href="#" className="hover:text-orange-500 transition-colors">Centro de Ayuda</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Términos de Uso</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Privacidad</a></li>
              <li><a href="#" className="hover:text-orange-500 transition-colors">Contacto Directo</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-8">
          <p className="text-sm font-bold uppercase tracking-widest text-gray-500">
            © 2026 NETAMENTE.ORG · HECHO PARA QUIENES HACEN.
          </p>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gray-500">
            <ShieldCheck size={16} className="text-orange-500" />
            Plataforma Segura y Verificada
          </div>
        </div>
      </footer>
    </div>
  );
}
