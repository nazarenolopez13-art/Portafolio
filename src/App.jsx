import { useState, useEffect, useRef } from 'react'
import { motion, useInView, AnimatePresence } from 'framer-motion'
import { Menu, X, Bot, Scissors, Database, Network, ArrowRight, Calendar, Download, Share2, Terminal, Mail as MailIcon, ChevronDown, Zap, Brain, Cloud, Cpu, Sparkles, ExternalLink, Eye } from 'lucide-react'

/* ========== WORKFLOW DATA ========== */
const workflows = [
  {
    id: 1,
    title: "Assistant Agent",
    image: "/workflow/Assistant_agent.png",
    tag: "AI AGENT",
    tagColor: "#00fd87",
    problem: "Gestión manual de correos y filtrado de leads ineficiente.",
    steps: ["Clasificación con GPT-4", "Extracción de datos con n8n", "Inserción en CRM automática"],
    roi: "ROI: 5-7 HORAS/SEMANA",
    description: "Agente de IA que automatiza la gestión de correos entrantes, clasifica leads según su potencial y extrae información clave para insertarla automáticamente en el CRM. Reduce la carga manual del equipo de ventas y mejora la velocidad de respuesta.",
    tech: ["n8n", "OpenAI GPT-4", "Gmail API", "CRM Integration"]
  },
  {
    id: 2,
    title: "WhatsApp Barber",
    image: "/workflow/Storebarber_agent_evolutionapi.png",
    tag: "B2C AUTOMATION",
    tagColor: "#fbff00",
    problem: "Pérdida de citas por demora en respuesta fuera de horario.",
    steps: ["Agente conversacional 24/7", "Integración Google Calendar", "Recordatorios automáticos"],
    roi: "ROI: +40% CONVERSIONES",
    description: "Sistema de agente conversacional para barbería que opera 24/7 vía WhatsApp usando Evolution API. Gestiona citas automáticamente, envía recordatorios y reduce las ausencias. Integrado con Google Calendar para disponibilidad en tiempo real.",
    tech: ["n8n", "Evolution API", "WhatsApp", "Google Calendar"]
  },
  {
    id: 3,
    title: "Barber Call Workflow",
    image: "/workflow/callworkflow_storebarber.png",
    tag: "SUB-WORKFLOW",
    tagColor: "#c57eff",
    problem: "Flujo de llamadas y seguimiento desorganizado.",
    steps: ["Detección de intención del cliente", "Enrutamiento inteligente", "Registro automático de interacciones"],
    roi: "ROI: -50% TIEMPO GESTIÓN",
    description: "Sub-workflow complementario al sistema de barbería que maneja las llamadas entrantes, detecta la intención del cliente y enruta automáticamente al flujo correspondiente (nueva cita, reprogramación, consulta). Todo queda registrado sin intervención humana.",
    tech: ["n8n", "Webhook", "Conditional Logic", "Database"]
  },
  {
    id: 4,
    title: "LinkedIn Agent",
    image: "/workflow/Linkedin_Agent.png",
    tag: "B2B OUTREACH",
    tagColor: "#00d2fd",
    problem: "Sourcing de candidatos consume 20h/semana al equipo.",
    steps: ["Scraping ético parametrizado", "Scoring de perfiles con IA", "Outreach personalizado"],
    roi: "ROI: +300% TALENT PIPELINE",
    description: "Agente de automatización para LinkedIn que realiza prospección B2B inteligente. Busca perfiles según criterios específicos, evalúa cada candidato con IA y genera mensajes de outreach personalizados según el perfil y la industria del prospecto.",
    tech: ["n8n", "LinkedIn API", "OpenAI", "Google Sheets"]
  },
  {
    id: 5,
    title: "LinkedIn Sub-Workflow",
    image: "/workflow/SubWorkflow_Linkedin_Agent.png",
    tag: "SUB-WORKFLOW",
    tagColor: "#c57eff",
    problem: "Procesamiento individual de perfiles es lento y repetitivo.",
    steps: ["Enriquecimiento de datos del perfil", "Generación de mensaje personalizado", "Programación de envío secuencial"],
    roi: "ROI: 10X VELOCIDAD",
    description: "Sub-workflow del agente de LinkedIn que procesa cada perfil individualmente. Enriquece los datos extraídos, genera un mensaje altamente personalizado usando IA y programa el envío de forma secuencial para simular comportamiento humano natural.",
    tech: ["n8n", "OpenAI", "HTTP Request", "Wait Node"]
  },
  {
    id: 6,
    title: "E-Commerce Agent",
    image: "/workflow/Agent_Ecom.png",
    tag: "E-COMMERCE",
    tagColor: "#00fd87",
    problem: "Atención al cliente lenta y respuestas genéricas en tienda online.",
    steps: ["Agente IA con conocimiento del catálogo", "Respuestas contextuales al cliente", "Escalamiento inteligente a humano"],
    roi: "ROI: -60% TICKETS SOPORTE",
    description: "Agente de IA especializado para e-commerce que conoce todo el catálogo de productos. Responde consultas de clientes sobre disponibilidad, precios, envíos y devoluciones de forma inmediata y personalizada. Escala a un humano solo cuando es necesario.",
    tech: ["n8n", "OpenAI", "E-Commerce API", "Vector DB"]
  },
  {
    id: 7,
    title: "E-Commerce Upload",
    image: "/workflow/Ecom_Upload.png",
    tag: "DATA PIPELINE",
    tagColor: "#00d2fd",
    problem: "Carga manual de productos consume horas y genera errores.",
    steps: ["Lectura de CSV/Excel", "Validación y transformación de datos", "Upload masivo a plataforma"],
    roi: "ROI: -80% TIEMPO CARGA",
    description: "Pipeline de datos que automatiza la carga masiva de productos al e-commerce. Lee archivos CSV o Excel, valida los datos (precios, SKUs, stock), transforma las imágenes al formato requerido y sube todo de forma masiva a la plataforma.",
    tech: ["n8n", "Google Sheets", "HTTP Request", "E-Commerce API"]
  },
  {
    id: 8,
    title: "Borrador de Mails",
    image: "/workflow/Borrador_Mails.png",
    tag: "EMAIL AUTOMATION",
    tagColor: "#fbff00",
    problem: "Redactar emails personalizados toma demasiado tiempo.",
    steps: ["Análisis del contexto del lead", "Generación de borrador con IA", "Revisión y envío semi-automático"],
    roi: "ROI: 3X MÁS EMAILS/DÍA",
    description: "Workflow que genera borradores de emails personalizados usando IA. Analiza el contexto de cada lead (industria, cargo, interacciones previas), genera un borrador optimizado para conversión y lo deja listo para revisión rápida antes del envío.",
    tech: ["n8n", "OpenAI", "Gmail API", "Google Sheets"]
  }
]

/* ========== ANIMATION VARIANTS ========== */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }
}

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } }
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
}

/* ========== SECTION COMPONENT ========== */
function AnimatedSection({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-80px" })
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{ hidden: { opacity: 0, y: 50 }, visible: { opacity: 1, y: 0, transition: { duration: 0.8, delay, ease: [0.25, 0.46, 0.45, 0.94] } } }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

/* ========== NAVBAR ========== */
function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrolled ? 'glass border-b border-white/5' : 'bg-transparent'}`}>
      <div className="flex justify-between items-center px-6 md:px-8 py-5 max-w-7xl mx-auto">
        <a href="#" className="text-2xl font-black tracking-tighter glow-green uppercase" style={{ fontFamily: 'Inter', color: 'var(--primary)' }}>
          NazarenoLopez.IA
        </a>
        <div className="hidden md:flex gap-10 text-xs uppercase font-bold tracking-widest" style={{ fontFamily: 'Fira Code' }}>
          <a className="text-white/60 hover:text-white transition-colors" href="#hero">Inicio</a>
          <a className="text-white/60 hover:text-white transition-colors" href="#portfolio">Portfolio</a>
          <a className="text-white/60 hover:text-white transition-colors" href="#workflows">Workflows</a>
          <a className="text-white/60 hover:text-white transition-colors" href="#about">About</a>
          <a className="text-white/60 hover:text-white transition-colors" href="#contact">Contact</a>
        </div>
        <div className="flex items-center gap-4">
          <a href="#contact" className="hidden sm:block px-7 py-2 rounded-full border border-[var(--primary)]/50 text-xs font-bold hover:bg-[rgba(0,253,135,0.1)] transition-all uppercase tracking-widest" style={{ color: 'var(--primary)', borderColor: 'rgba(0,253,135,0.5)' }}>
            Hire Me
          </a>
          <button className="md:hidden text-white/60" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/5"
          >
            <div className="flex flex-col gap-4 p-6 text-sm uppercase font-bold tracking-widest" style={{ fontFamily: 'Fira Code' }}>
              {['hero:Inicio', 'portfolio:Portfolio', 'workflows:Workflows', 'about:About', 'contact:Contact'].map(item => {
                const [id, label] = item.split(':')
                return <a key={id} href={`#${id}`} className="text-white/60 hover:text-white transition-colors py-2" onClick={() => setMenuOpen(false)}>{label}</a>
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

/* ========== HERO SECTION ========== */
function Hero() {
  return (
    <section id="hero" className="min-h-screen flex flex-col items-center justify-center px-6 pt-20 relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="relative text-center max-w-5xl mx-auto"
      >
        {/* Floating decorative elements */}
        <motion.div
          animate={{ y: [-20, 0, -20], rotate: [12, 8, 12] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-16 right-0 md:right-10 w-24 h-24 md:w-32 md:h-32 glass-card rounded-2xl flex items-center justify-center opacity-40 pointer-events-none"
        >
          <Bot size={48} className="opacity-50" style={{ color: 'var(--primary)' }} />
        </motion.div>
        <motion.div
          animate={{ y: [0, -15, 0], rotate: [-12, -8, -12] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-20 left-0 md:left-10 w-20 h-20 md:w-24 md:h-24 glass-card rounded-full flex items-center justify-center opacity-40 pointer-events-none"
        >
          <Zap size={36} className="opacity-50" style={{ color: 'var(--tertiary)' }} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-4 mb-10"
        >
          <h1 className="hero-title text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.9]" style={{ fontFamily: 'Inter' }}>
            López Agustín,<br />
            <span className="glow-green" style={{ color: 'var(--primary)' }}>Automatizador IA</span>
          </h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="hero-subtitle text-xl md:text-3xl font-bold tracking-tight glow-yellow max-w-4xl mx-auto mb-10"
          style={{ fontFamily: 'Fira Code', color: 'var(--yellow)' }}
        >
          Convierto procesos manuales en máquinas automáticas que generan ROI
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="glass-card p-6 md:p-8 rounded-3xl max-w-2xl mx-auto mb-12"
        >
          <p className="text-base md:text-lg leading-relaxed" style={{ color: 'var(--on-surface-variant)' }}>
            Especialista en crear flujos de trabajo inteligentes con <strong className="text-white">n8n</strong>, integrando modelos de IA para optimizar operaciones, reducir costos y escalar negocios sin esfuerzo manual.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          className="flex flex-col items-center gap-8"
        >
          <a href="#workflows" className="btn-neon-green px-12 md:px-16 py-5 md:py-6 rounded-full text-lg md:text-xl font-black tracking-widest uppercase inline-flex items-center gap-3">
            Ver Mis Trabajos
            <ArrowRight size={20} />
          </a>

          <div className="glass-card flex items-center gap-8 md:gap-12 px-8 md:px-12 py-5 md:py-6 rounded-3xl">
            <div className="flex items-center gap-3">
              <Network size={24} style={{ color: 'var(--primary)' }} />
              <div className="text-left">
                <span className="block text-2xl font-black text-white leading-none">8</span>
                <span className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'Fira Code', color: 'rgba(255,255,255,0.5)' }}>Workflows</span>
              </div>
            </div>
            <div className="w-px h-8" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
            <div className="flex items-center gap-3">
              <Zap size={24} style={{ color: 'var(--primary)' }} />
              <div className="text-left">
                <span className="block text-2xl font-black text-white leading-none">2M+</span>
                <span className="text-[10px] uppercase tracking-widest" style={{ fontFamily: 'Fira Code', color: 'rgba(255,255,255,0.5)' }}>Operaciones/Mes</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="absolute -bottom-20 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ChevronDown size={28} className="opacity-30" />
          </motion.div>
        </motion.div>
      </motion.div>
    </section>
  )
}

/* ========== PORTFOLIO CARDS SECTION ========== */
function PortfolioGrid() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })
  const cards = workflows.slice(0, 4)

  return (
    <section id="portfolio" className="py-24 md:py-32 px-6 max-w-7xl mx-auto">
      <AnimatedSection>
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 md:mb-20 gap-6">
          <div>
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-white uppercase italic" style={{ fontFamily: 'Inter' }}>
              Workflow Showcase
            </h2>
            <div className="h-1.5 w-32 rounded-full glow-green" style={{ background: 'var(--primary)' }}></div>
          </div>
          <p className="max-w-xs uppercase leading-relaxed" style={{ fontFamily: 'Fira Code', fontSize: '10px', letterSpacing: '0.3em', color: 'var(--on-surface-variant)' }}>
            Soluciones escalables basadas en lógica de inteligencia artificial aplicada
          </p>
        </div>
      </AnimatedSection>

      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={stagger}
        className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10"
      >
        {cards.map((wf) => (
          <motion.div
            key={wf.id}
            variants={fadeUp}
            className="glass-card p-8 md:p-10 rounded-3xl transition-all group relative overflow-hidden"
            style={{ borderColor: `${wf.tagColor}20` }}
            onMouseEnter={e => e.currentTarget.style.borderColor = `${wf.tagColor}50`}
            onMouseLeave={e => e.currentTarget.style.borderColor = `${wf.tagColor}20`}
          >
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full blur-3xl transition-all" style={{ background: `${wf.tagColor}05` }}></div>
            <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
              <div className="flex items-center gap-4 md:gap-5">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl glass flex items-center justify-center transition-all" style={{ borderColor: `${wf.tagColor}30` }}>
                  {wf.id === 1 && <Bot size={32} style={{ color: wf.tagColor }} />}
                  {wf.id === 2 && <Scissors size={32} style={{ color: wf.tagColor }} />}
                  {wf.id === 3 && <Database size={32} style={{ color: wf.tagColor }} />}
                  {wf.id === 4 && <Network size={32} style={{ color: wf.tagColor }} />}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white" style={{ fontFamily: 'Inter' }}>{wf.title}</h3>
              </div>
              <span className="text-xs font-bold px-3 py-1 glass rounded-full uppercase tracking-tighter" style={{ color: wf.tagColor, fontFamily: 'Fira Code', borderColor: `${wf.tagColor}20` }}>{wf.tag}</span>
            </div>
            <div className="space-y-6">
              <p style={{ color: 'var(--on-surface-variant)', borderLeft: `2px solid ${wf.tagColor}30`, paddingLeft: '1rem' }}>
                <strong className="text-white">Problema:</strong> {wf.problem}
              </p>
              <div className="glass p-5 rounded-2xl space-y-3" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <p className="text-[10px] font-black text-white uppercase opacity-50" style={{ letterSpacing: '0.2em' }}>Lógica de Ejecución:</p>
                <ul className="text-sm space-y-2" style={{ fontFamily: 'Fira Code', color: 'var(--on-surface-variant)' }}>
                  {wf.steps.map((step, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: wf.tagColor }}></span>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-xl md:text-2xl font-black mt-4 uppercase" style={{ color: wf.tagColor }}>{wf.roi}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

/* ========== WORKFLOW DETAIL SECTION ========== */
function WorkflowShowcase() {
  const [selectedWorkflow, setSelectedWorkflow] = useState(null)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <section id="workflows" className="py-24 md:py-32 px-6 max-w-7xl mx-auto">
      <AnimatedSection>
        <div className="text-center mb-16 md:mb-20">
          <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4 text-white uppercase italic" style={{ fontFamily: 'Inter' }}>
            Mis <span style={{ color: 'var(--primary)' }} className="glow-green">Workflows</span> en Detalle
          </h2>
          <div className="h-1.5 w-32 rounded-full mx-auto mb-6" style={{ background: 'var(--primary)' }}></div>
          <p className="max-w-lg mx-auto" style={{ fontFamily: 'Fira Code', fontSize: '12px', letterSpacing: '0.15em', color: 'var(--on-surface-variant)' }}>
            EXPLORA CADA WORKFLOW — CLICK PARA VER LA ARQUITECTURA COMPLETA Y DETALLES TÉCNICOS
          </p>
        </div>
      </AnimatedSection>

      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
        variants={stagger}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
      >
        {workflows.map((wf) => (
          <motion.div
            key={wf.id}
            variants={fadeUp}
            className="glass-card rounded-2xl overflow-hidden cursor-pointer group glass-card-hover"
            onClick={() => setSelectedWorkflow(wf)}
          >
            <div className="workflow-image-container aspect-video">
              <img src={wf.image} alt={wf.title} loading="lazy" />
              <div className="workflow-image-overlay">
                <div className="flex items-center gap-2 mb-2">
                  <Eye size={14} style={{ color: wf.tagColor }} />
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: wf.tagColor, fontFamily: 'Fira Code' }}>
                    Ver detalle
                  </span>
                </div>
              </div>
            </div>
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-black text-white truncate" style={{ fontFamily: 'Inter' }}>{wf.title}</h3>
                <span className="text-[9px] font-bold px-2 py-0.5 glass rounded-full uppercase tracking-tighter flex-shrink-0 ml-2" style={{ color: wf.tagColor, fontFamily: 'Fira Code' }}>{wf.tag}</span>
              </div>
              <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--on-surface-variant)' }}>{wf.problem}</p>
              <p className="text-sm font-black mt-3 uppercase" style={{ color: wf.tagColor }}>{wf.roi}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {selectedWorkflow && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-backdrop"
            onClick={() => setSelectedWorkflow(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 25 }}
              className="modal-content glass-card p-0"
              onClick={e => e.stopPropagation()}
            >
              {/* Modal header image */}
              <div className="relative w-full" style={{ maxHeight: '400px', overflow: 'hidden' }}>
                <img src={selectedWorkflow.image} alt={selectedWorkflow.title} className="w-full object-contain" style={{ background: 'var(--surface-container)' }} />
                <button
                  onClick={() => setSelectedWorkflow(null)}
                  className="absolute top-4 right-4 w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-0 left-0 right-0 h-20" style={{ background: 'linear-gradient(to top, rgba(10,10,10,1), transparent)' }}></div>
              </div>

              {/* Modal body */}
              <div className="p-6 md:p-10 space-y-8">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <h2 className="text-3xl md:text-4xl font-black text-white" style={{ fontFamily: 'Inter' }}>{selectedWorkflow.title}</h2>
                  <span className="text-xs font-bold px-4 py-1.5 glass rounded-full uppercase tracking-wider" style={{ color: selectedWorkflow.tagColor, fontFamily: 'Fira Code' }}>{selectedWorkflow.tag}</span>
                </div>

                <p className="text-base md:text-lg leading-relaxed" style={{ color: 'var(--on-surface-variant)' }}>
                  {selectedWorkflow.description}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Problema */}
                  <div className="glass p-6 rounded-2xl space-y-3">
                    <p className="text-[10px] font-black uppercase opacity-50" style={{ letterSpacing: '0.2em' }}>Problema resuelto</p>
                    <p style={{ color: 'var(--on-surface-variant)', borderLeft: `2px solid ${selectedWorkflow.tagColor}`, paddingLeft: '1rem' }}>
                      {selectedWorkflow.problem}
                    </p>
                  </div>

                  {/* Lógica */}
                  <div className="glass p-6 rounded-2xl space-y-3">
                    <p className="text-[10px] font-black uppercase opacity-50" style={{ letterSpacing: '0.2em' }}>Lógica de ejecución</p>
                    <ul className="text-sm space-y-2" style={{ fontFamily: 'Fira Code', color: 'var(--on-surface-variant)' }}>
                      {selectedWorkflow.steps.map((step, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: selectedWorkflow.tagColor }}></span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Tech stack */}
                <div>
                  <p className="text-[10px] font-black uppercase opacity-50 mb-4" style={{ letterSpacing: '0.2em' }}>Tech Stack</p>
                  <div className="flex flex-wrap gap-3">
                    {selectedWorkflow.tech.map((t, i) => (
                      <span key={i} className="glass px-4 py-2 rounded-full text-xs font-bold" style={{ fontFamily: 'Fira Code', color: selectedWorkflow.tagColor }}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* ROI */}
                <div className="text-center py-4">
                  <p className="text-3xl md:text-4xl font-black uppercase" style={{ color: selectedWorkflow.tagColor }}>{selectedWorkflow.roi}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}

/* ========== ABOUT SECTION ========== */
function About() {
  const techStack = [
    { name: 'n8n', color: '#ff4d4d', icon: <Network size={28} /> },
    { name: 'G-Cloud', color: 'var(--tertiary)', icon: <Cloud size={28} /> },
    { name: 'Pinecone', color: '#ffffff', icon: <Cpu size={28} /> },
    { name: 'LLMs', color: 'var(--primary)', icon: <Brain size={28} /> },
  ]

  return (
    <section id="about" className="py-24 md:py-32 px-6">
      <div className="max-w-7xl mx-auto">
        <AnimatedSection>
          <div className="glass-card overflow-hidden p-8 md:p-16 relative" style={{ borderRadius: '3rem', borderColor: 'rgba(255,255,255,0.1)' }}>
            <div className="absolute -top-40 -left-40 w-96 h-96 blur-[120px]" style={{ background: 'rgba(0,253,135,0.1)' }}></div>
            <div className="absolute -bottom-40 -right-40 w-96 h-96 blur-[120px]" style={{ background: 'rgba(0,210,253,0.1)' }}></div>

            <div className="flex flex-col lg:flex-row gap-12 md:gap-16 items-start relative z-10">
              {/* Profile image */}
              <div className="w-full lg:w-1/3">
                <div className="glass p-4 shadow-2xl" style={{ borderRadius: '2.5rem', borderColor: 'rgba(255,255,255,0.2)' }}>
                  <div className="overflow-hidden" style={{ borderRadius: '2rem', aspectRatio: '1' }}>
                    <img
                      alt="López Agustín"
                      className="w-full h-full object-cover"
                      src="/profile.jpg"
                    />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="w-full lg:w-2/3 space-y-8 md:space-y-10">
                <div>
                  <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-white mb-2" style={{ fontFamily: 'Inter' }}>López Agustín</h2>
                  <p className="text-xl md:text-2xl font-medium" style={{ color: 'var(--on-surface-variant)' }}>Automatizador IA en n8n</p>
                  <div className="flex flex-wrap gap-4 md:gap-6 mt-6">
                    {[
                      { icon: <Sparkles size={18} />, label: 'Agentes de IA' },
                      { icon: <Zap size={18} />, label: 'Análisis de ROI' },
                      { icon: <Bot size={18} />, label: 'Optimización de Flujos' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2 text-sm" style={{ fontFamily: 'Fira Code', color: 'rgba(255,255,255,0.6)' }}>
                        <span style={{ color: 'var(--primary)' }}>{item.icon}</span>
                        {item.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tech */}
                <div className="space-y-4 md:space-y-6">
                  <h4 className="text-white font-bold uppercase text-xs" style={{ letterSpacing: '0.2em' }}>Tecnologías que domino</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {techStack.map((tech, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.05, y: -4 }}
                        className="glass-card rounded-2xl p-5 md:p-6 flex flex-col items-center gap-3 transition-all cursor-default"
                        style={{ borderColor: 'rgba(255,255,255,0.1)' }}
                      >
                        <div className="w-12 h-12 flex items-center justify-center rounded-xl" style={{ background: `${tech.color}15`, color: tech.color }}>
                          {tech.icon}
                        </div>
                        <span className="text-xs font-bold uppercase" style={{ fontFamily: 'Fira Code' }}>{tech.name}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Metrics */}
                <div className="rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 md:gap-10" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <div className="flex-1 space-y-2">
                    <p className="text-xs uppercase" style={{ fontFamily: 'Fira Code', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)' }}>Casos de Éxito</p>
                    <div className="flex items-end gap-3">
                      <span className="text-4xl md:text-5xl font-black text-white leading-none">60%</span>
                      <span className="text-xs mb-1 leading-tight uppercase" style={{ fontFamily: 'Fira Code', color: 'var(--on-surface-variant)' }}>menos<br />soporte</span>
                    </div>
                  </div>
                  <div className="w-px h-16 hidden md:block self-center" style={{ background: 'rgba(255,255,255,0.1)' }}></div>
                  <div className="flex-1 space-y-2">
                    <p className="text-xs uppercase" style={{ fontFamily: 'Fira Code', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.4)' }}>Ahorro Promedio</p>
                    <div className="flex items-end gap-3">
                      <span className="text-4xl md:text-5xl font-black text-white leading-none">30</span>
                      <span className="text-xs mb-1 leading-tight uppercase" style={{ fontFamily: 'Fira Code', color: 'var(--on-surface-variant)' }}>horas/mes<br />ahorradas</span>
                    </div>
                  </div>
                </div>

                {/* Social Icons */}
                <div className="flex items-center gap-4 flex-wrap pt-4">
                  <a href="https://www.linkedin.com/in/made-in-china-5360b2243" target="_blank" rel="noopener noreferrer" className="glass-card rounded-lg p-3 hover:scale-110 transition-all duration-300 cursor-pointer hover:border-[var(--primary)]">
                    <img src="https://images.shadcnspace.com/assets/svgs/icon-linkedin.svg" alt="LinkedIn" className="h-5 w-5" />
                  </a>
                  <a href="https://github.com/nazarenolopez13-art" target="_blank" rel="noopener noreferrer" className="glass-card rounded-lg p-3 hover:scale-110 transition-all duration-300 cursor-pointer hover:border-[var(--primary)]">
                    <img src="https://images.shadcnspace.com/assets/svgs/icon-github-white.svg" alt="GitHub" className="h-5 w-5" />
                  </a>
                  <a href="mailto:nazarenolopez13@gmail.com" className="glass-card rounded-lg p-3 hover:scale-110 transition-all duration-300 cursor-pointer hover:border-[var(--primary)]">
                    <img src="https://images.shadcnspace.com/assets/svgs/icon-google.svg" alt="Email" className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  )
}

/* ========== BOOKING MODAL ========== */
function BookingModal({ isOpen, onClose }) {
  const [formData, setFormData] = useState({ nombre: '', email: '', telefono: '', empresa: '', mensaje: '' })
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      // Posts to Google Sheets via Google Apps Script or n8n webhook
      // Replace this URL with your n8n webhook or Google Apps Script URL
      const WEBHOOK_URL = 'https://docs.google.com/forms/d/e/YOUR_FORM_ID/formResponse'
      
      // For now, open a mailto as fallback
      const subject = encodeURIComponent(`Consulta de ${formData.nombre} - ${formData.empresa}`)
      const body = encodeURIComponent(`Nombre: ${formData.nombre}\nEmail: ${formData.email}\nTeléfono: ${formData.telefono}\nEmpresa: ${formData.empresa}\nMensaje: ${formData.mensaje}`)
      window.open(`mailto:nazarenolopez13@gmail.com?subject=${subject}&body=${body}`, '_blank')
      setSubmitted(true)
    } catch (err) {
      console.error(err)
    }
    setSending(false)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" onClick={onClose}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", damping: 25 }} className="glass-card p-8 md:p-12 w-full max-w-lg" style={{ borderRadius: '2rem' }} onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl md:text-3xl font-black text-white" style={{ fontFamily: 'Inter' }}>
              {submitted ? '¡Mensaje Enviado!' : 'Agendar Llamada'}
            </h3>
            <button onClick={onClose} className="w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"><X size={18} /></button>
          </div>

          {submitted ? (
            <div className="text-center space-y-6 py-8">
              <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto" style={{ background: 'rgba(0,253,135,0.15)' }}>
                <Sparkles size={40} style={{ color: 'var(--primary)' }} />
              </div>
              <p className="text-lg" style={{ color: 'var(--on-surface-variant)' }}>Gracias por tu interés. Te contactaremos en las próximas 24 horas.</p>
              <button onClick={onClose} className="btn-neon-green px-10 py-3 rounded-full font-bold uppercase tracking-widest">Cerrar</button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {[
                { key: 'nombre', label: 'Nombre completo', type: 'text', placeholder: 'Tu nombre' },
                { key: 'email', label: 'Email', type: 'email', placeholder: 'tu@email.com' },
                { key: 'telefono', label: 'Teléfono', type: 'tel', placeholder: '+54 ...' },
                { key: 'empresa', label: 'Empresa', type: 'text', placeholder: 'Tu empresa' },
              ].map(field => (
                <div key={field.key}>
                  <label className="block text-xs font-bold uppercase mb-2" style={{ fontFamily: 'Fira Code', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)' }}>{field.label}</label>
                  <input required type={field.type} placeholder={field.placeholder} value={formData[field.key]} onChange={e => setFormData({...formData, [field.key]: e.target.value})} className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:border-[var(--tertiary)] focus:outline-none focus:shadow-[0_0_15px_rgba(0,210,253,0.2)] transition-all" style={{ fontFamily: 'Inter' }} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold uppercase mb-2" style={{ fontFamily: 'Fira Code', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.5)' }}>¿Qué quieres automatizar?</label>
                <textarea required rows={3} placeholder="Describe tu proceso..." value={formData.mensaje} onChange={e => setFormData({...formData, mensaje: e.target.value})} className="w-full px-5 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:border-[var(--tertiary)] focus:outline-none focus:shadow-[0_0_15px_rgba(0,210,253,0.2)] transition-all resize-none" style={{ fontFamily: 'Inter' }} />
              </div>
              <button type="submit" disabled={sending} className="btn-neon-green w-full py-4 rounded-full text-lg font-black tracking-widest uppercase flex items-center justify-center gap-3">
                {sending ? 'ENVIANDO...' : 'ENVIAR CONSULTA'}
                <ArrowRight size={18} />
              </button>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ========== CASE STUDIES MODAL ========== */
function CaseStudiesModal({ isOpen, onClose }) {
  if (!isOpen) return null
  const cases = workflows.slice(0, 4)
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="modal-backdrop" onClick={onClose}>
        <motion.div initial={{ opacity: 0, scale: 0.9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", damping: 25 }} className="modal-content glass-card p-6 md:p-10" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl md:text-3xl font-black text-white" style={{ fontFamily: 'Inter' }}>Case Studies</h3>
            <button onClick={onClose} className="w-10 h-10 glass rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"><X size={18} /></button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cases.map(wf => (
              <div key={wf.id} className="glass p-6 rounded-2xl space-y-4" style={{ borderLeft: `3px solid ${wf.tagColor}` }}>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-[9px] font-bold px-2 py-0.5 glass rounded-full uppercase" style={{ color: wf.tagColor, fontFamily: 'Fira Code' }}>{wf.tag}</span>
                </div>
                <h4 className="text-xl font-black text-white">{wf.title}</h4>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase opacity-40" style={{ letterSpacing: '0.15em' }}>Desafío</p>
                  <p className="text-sm" style={{ color: 'var(--on-surface-variant)' }}>{wf.problem}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-[10px] font-bold uppercase opacity-40" style={{ letterSpacing: '0.15em' }}>Solución</p>
                  <p className="text-sm" style={{ color: 'var(--on-surface-variant)' }}>{wf.description}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  {wf.tech.map((t,i) => <span key={i} className="text-[10px] px-2 py-1 glass rounded-full font-bold" style={{ fontFamily: 'Fira Code', color: wf.tagColor }}>{t}</span>)}
                </div>
                <p className="text-lg font-black uppercase pt-2" style={{ color: wf.tagColor }}>{wf.roi}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ========== CONTACT / CTA SECTION ========== */
function Contact() {
  const [bookingOpen, setBookingOpen] = useState(false)
  const [casesOpen, setCasesOpen] = useState(false)

  return (
    <section id="contact" className="py-24 md:py-32 px-6">
      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />
      <CaseStudiesModal isOpen={casesOpen} onClose={() => setCasesOpen(false)} />
      <div className="max-w-5xl mx-auto">
        <AnimatedSection>
          <div className="glass-card p-10 md:p-16 lg:p-24 text-center space-y-10 md:space-y-12 relative overflow-hidden" style={{ borderRadius: '3rem', borderColor: 'rgba(255,255,255,0.1)', boxShadow: '0 0 100px rgba(0,253,135,0.05)' }}>
            <div className="absolute inset-0 opacity-50" style={{ background: 'linear-gradient(to bottom right, rgba(0,253,135,0.05), transparent, rgba(0,210,253,0.05))' }}></div>

            {/* Decorative */}
            <motion.div
              animate={{ y: [-5, 5, -5], rotate: [12, 15, 12] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute top-10 left-1/4 w-12 h-12 glass rounded-xl flex items-center justify-center opacity-40 pointer-events-none"
              style={{ borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <ExternalLink size={20} style={{ color: 'var(--primary)' }} />
            </motion.div>
            <motion.div
              animate={{ y: [5, -5, 5], rotate: [-12, -15, -12] }}
              transition={{ duration: 5, repeat: Infinity }}
              className="absolute bottom-20 right-10 w-16 h-16 glass rounded-2xl flex items-center justify-center opacity-40 pointer-events-none"
              style={{ borderColor: 'rgba(255,255,255,0.1)' }}
            >
              <Terminal size={24} style={{ color: 'var(--tertiary)' }} />
            </motion.div>

            <div className="relative z-10 flex flex-col items-center gap-8 md:gap-10">
              <h2 className="text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter text-white leading-[1.1]" style={{ fontFamily: 'Inter' }}>
                ¿Quieres automatizar<br />
                <span className="glow-green" style={{ color: 'var(--primary)' }}>tu negocio?</span>
              </h2>

              <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 w-full max-w-2xl pt-4 md:pt-6">
                <button onClick={() => setBookingOpen(true)} className="btn-neon-green w-full py-5 md:py-6 rounded-full text-base md:text-lg font-black tracking-widest uppercase flex items-center justify-center gap-3 group">
                  AGENDAR LLAMADA
                  <Calendar size={20} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button onClick={() => setCasesOpen(true)} className="btn-neon-cyan w-full py-5 md:py-6 rounded-full text-base md:text-lg font-black tracking-widest uppercase flex items-center justify-center gap-3 group">
                  CASE STUDIES
                  <Download size={20} className="group-hover:translate-y-1 transition-transform" />
                </button>
              </div>

              <div className="flex gap-6 md:gap-8 pt-8 md:pt-10 w-full justify-center" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                {[
                  { icon: <img src="https://images.shadcnspace.com/assets/svgs/icon-linkedin.svg" alt="LinkedIn" className="h-5 w-5" />, href: 'https://www.linkedin.com/in/made-in-china-5360b2243' },
                  { icon: <img src="https://images.shadcnspace.com/assets/svgs/icon-github-white.svg" alt="GitHub" className="h-5 w-5" />, href: 'https://github.com/nazarenolopez13-art' },
                  { icon: <MailIcon size={20} />, href: 'mailto:nazarenolopez13@gmail.com' },
                ].map((item, i) => (
                  <motion.a
                    key={i}
                    whileHover={{ scale: 1.1, y: -2 }}
                    href={item.href}
                    target={item.href.startsWith('mailto') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="w-12 h-12 md:w-14 md:h-14 glass-card rounded-2xl flex items-center justify-center transition-colors hover:border-[var(--primary)]" 
                    style={{ color: 'rgba(255,255,255,0.4)' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'white'}
                    onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
                  >
                    {item.icon}
                  </motion.a>
                ))}
              </div>

              <p className="uppercase" style={{ fontFamily: 'Fira Code', fontSize: '10px', letterSpacing: '0.6em', color: 'rgba(255,255,255,0.2)' }}>
                © 2024 López Agustín. Automatizador Especialista en n8n.
              </p>
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  )
}

/* ========== FOOTER ========== */
function Footer() {
  return (
    <footer className="w-full py-12 md:py-16 glass mt-16 md:mt-20" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="flex flex-col md:flex-row justify-between items-center px-8 md:px-12 max-w-7xl mx-auto gap-8 md:gap-10">
        <a href="#" className="text-2xl font-black tracking-tighter uppercase" style={{ fontFamily: 'Inter' }}>
          NazarenoLopez.<span className="glow-green" style={{ color: 'var(--primary)' }}>IA</span>
        </a>
        <div className="uppercase" style={{ fontFamily: 'Fira Code', fontSize: '10px', letterSpacing: '0.3em', color: 'rgba(255,255,255,0.3)' }}>
          © 2024 NazarenoLopez.IA. BUILT WITH AI & n8n.
        </div>
        <div className="flex gap-8 md:gap-10 uppercase" style={{ fontFamily: 'Fira Code', fontSize: '10px', letterSpacing: '0.2em' }}>
          {[
            { label: 'LinkedIn', href: 'https://www.linkedin.com/in/made-in-china-5360b2243' },
            { label: 'GitHub', href: 'https://github.com/nazarenolopez13-art' },
            { label: 'Email', href: 'mailto:nazarenolopez13@gmail.com' },
          ].map(link => (
            <a key={link.label} href={link.href} target={link.href.startsWith('mailto') ? undefined : '_blank'} rel="noopener noreferrer" className="transition-all hover:-translate-y-1" style={{ color: 'rgba(255,255,255,0.4)' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--primary)'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}

/* ========== APP ========== */
export default function App() {
  return (
    <>
      <div className="ambient-light light-1 animate-pulse-glow"></div>
      <div className="ambient-light light-2 animate-pulse-glow" style={{ animationDelay: '2s' }}></div>
      <div className="ambient-light light-3 animate-pulse-glow" style={{ animationDelay: '4s' }}></div>
      <Navbar />
      <main className="relative z-10 hex-grid">
        <Hero />
        <PortfolioGrid />
        <WorkflowShowcase />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
