"use client";

import { useEffect, useRef, useState } from "react";

// ============================================================
// CONFIGURACIÓN CENTRAL (Modifica solo estos valores)
// ============================================================
const CONFIG = {
whatsappNumber: "", // Añade tu número real aquí, ej: "34600000000"
telefono: "",
email: "",
};

const WHATSAPP_OK = CONFIG.whatsappNumber.trim().length > 0;
const wa = (msg: string) => WHATSAPP_OK ? `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}` : "#contacto";

// ============================================================
// DATOS
// ============================================================
const SERVICES = [
{ title: "Pintura interior", desc: "Paredes y techos con preparación previa y pinturas de alta cubrición." },
{ title: "Pintura exterior", desc: "Fachadas y muros preparados para humedad y salinidad." },
{ title: "Fachadas", desc: "Impermeabilización y pintura elástica según las necesidades de cada superficie." },
{ title: "Yeso y escayola", desc: "Cornisas, molduras y alisados con acabado limpio." },
{ title: "Decoración", desc: "Estucos, microcemento y pinturas decorativas." },
{ title: "Acabados especiales", desc: "Texturas y efectos que se notan al entrar." },
{ title: "Alisado de paredes", desc: "Superficies lisas, listas para un acabado perfecto." },
{ title: "Restauración", desc: "Recuperación de superficies dañadas por el tiempo." },
];

const GALLERY = [
{ src: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=800&q=70", cat: "Interior" },
{ src: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=70", cat: "Interior" },
{ src: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=70", cat: "Exterior" },
{ src: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=70", cat: "Obra" },
{ src: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=800&q=70", cat: "Detalle" },
{ src: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=70", cat: "Obra" },
];

const PROCESS = [
{ n: "01", t: "Contacto inicial", d: "Nos cuentas qué necesitas." },
{ n: "02", t: "Valoración", d: "Revisamos el espacio." },
{ n: "03", t: "Presupuesto", d: "Propuesta cerrada y por escrito." },
{ n: "04", t: "Preparación", d: "Protegemos y preparamos superficies." },
{ n: "05", t: "Ejecución", d: "Trabajo limpio y ordenado." },
{ n: "06", t: "Entrega", d: "Revisión final y entrega." },
];

const FAQ = [
{ q: "¿Cómo solicito un presupuesto?", a: "Desde el formulario o por WhatsApp. Adjunta fotos si puedes para agilizar." },
{ q: "¿En qué zonas trabajáis?", a: "La zona de servicio está pendiente de confirmar. Consúltanos." },
{ q: "¿Qué materiales utilizáis?", a: "Materiales de alta calidad según las necesidades del proyecto." },
{ q: "¿Preparáis las paredes antes de pintar?", a: "Sí, es esencial reparar grietas y tratar la humedad antes de aplicar pintura." },
{ q: "¿Puedo enviar fotos para el presupuesto?", a: "Puedes adjuntarlas directamente en WhatsApp cuando esté configurado." },
];

// ============================================================
// HOOKS Y UTILIDADES
// ============================================================
function useReveal() {
const ref = useRef<HTMLDivElement>(null);
const [visible, setVisible] = useState(false);
useEffect(() => {
if (!ref.current || typeof IntersectionObserver === "undefined") return setVisible(true);
const obs = new IntersectionObserver(([entry]) => {
if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
}, { threshold: 0.1 });
obs.observe(ref.current);
return () => obs.disconnect();
}, []);
return { ref, visible };
}

function RevealBlock({ children, className = "", delay = "0ms" }: { children: React.ReactNode, className?: string, delay?: string }) {
const { ref, visible } = useReveal();
return (
<div ref={ref} className={`transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"} ${className}`} style={{ transitionDelay: delay }}>
{children}
</div>
);
}

// ============================================================
// COMPONENTES UI
// ============================================================
function Preloader({ onDone }: { onDone: () => void }) {
const [phase, setPhase] = useState(0);
useEffect(() => {
const t1 = setTimeout(() => setPhase(1), 100);
const t2 = setTimeout(onDone, 1600);
return () => { clearTimeout(t1); clearTimeout(t2); };
}, [onDone]);

return (
<div className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#101010] transition-opacity duration-500 ${phase === 1 ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
<h1 className="flex text-4xl font-bold tracking-[0.3em] text-[#F5F5F5] sm:text-6xl">
{Array.from("GARPISAN").map((c, i) => (
<span key={i} className={`inline-block transition-all duration-500 ${phase >= 1 ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`} style={{ transitionDelay: `${i * 50}ms`, color: i === 4 ? "#F47721" : "inherit" }}>
{c}
</span>
))}
</h1>
<div className={`mt-6 h-[2px] bg-gradient-to-r from-[#F47721] to-[#FF9A45] transition-all duration-700 ${phase >= 1 ? "w-full" : "w-0"}`} />
</div>
);
}

function Header({ onOpenBudget }: { onOpenBudget: () => void }) {
const [open, setOpen] = useState(false);
const [scrolled, setScrolled] = useState(false);

useEffect(() => {
const onScroll = () => setScrolled(window.scrollY > 20);
window.addEventListener("scroll", onScroll, { passive: true });
return () => window.removeEventListener("scroll", onScroll);
}, []);

const links = ["Inicio", "Servicios", "Proyectos", "Nosotros", "Contacto"];
const hrefs = ["#inicio", "#servicios", "#proyectos", "#nosotros", "#contacto"];

return (
<header className={`fixed top-4 left-1/2 z-50 w-[calc(100%_-_2rem)] max-w-6xl -translate-x-1/2 rounded-2xl border transition-all duration-300 ${scrolled ? "border-white/10 bg-[#101010]/90 shadow-2xl backdrop-blur-xl" : "border-white/5 bg-[#101010]/40 backdrop-blur-md"}`}>
<div className="flex items-center justify-between px-5 py-4">
<a href="#inicio" className="flex items-center gap-2">
<span className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-[#F47721] to-[#D95D0B] text-sm font-bold text-[#101010]">G</span>
<span className="text-sm font-bold tracking-[0.2em] text-[#F5F5F5]">GARPISAN</span>
</a>
<nav className="hidden items-center gap-6 md:flex">
{links.map((l, i) => (
<a key={l} href={hrefs[i]} className="text-xs font-medium uppercase tracking-wider text-[#BDBDBD] transition hover:text-[#F47721]">{l}</a>
))}
</nav>
<div className="hidden items-center gap-3 md:flex">
<button onClick={onOpenBudget} className="rounded-full bg-[#F47721] px-5 py-2 text-xs font-bold text-[#101010] transition hover:bg-[#FF9A45]">Presupuesto</button>
{WHATSAPP_OK ? (
<a href={wa("Hola, quiero información.")} target="\_blank" rel="noopener noreferrer" className="rounded-full bg-[#25D366] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1DB954]">WhatsApp</a>
) : (
<span className="rounded-full border border-[#25D366]/30 bg-[#25D366]/10 px-3 py-2 text-[10px] font-bold text-[#25D366]">Pendiente</span>
)}
</div>
<button onClick={() => setOpen(!open)} className="flex h-8 w-8 flex-col items-center justify-center gap-1.5 md:hidden">
<span className={`h-[2px] w-5 bg-[#F5F5F5] transition ${open ? "translate-y-2 rotate-45" : ""}`} />
<span className={`h-[2px] w-5 bg-[#F5F5F5] transition ${open ? "opacity-0" : ""}`} />
<span className={`h-[2px] w-5 bg-[#F5F5F5] transition ${open ? "-translate-y-2 -rotate-45" : ""}`} />
</button>
</div>
<div className={`overflow-hidden border-t border-white/10 transition-all duration-300 md:hidden ${open ? "max-h-64" : "max-h-0"}`}>
<div className="flex flex-col gap-2 p-4">
{links.map((l, i) => (
<a key={l} href={hrefs[i]} onClick={() => setOpen(false)} className="text-sm font-medium text-[#BDBDBD] hover:text-[#F47721]">{l}</a>
))}
<button onClick={() => { setOpen(false); onOpenBudget(); }} className="mt-2 rounded bg-[#F47721] py-2 text-sm font-bold text-[#101010]">Presupuesto</button>
</div>
</div>
</header>
);
}

function Hero({ onOpenBudget }: { onOpenBudget: () => void }) {
return (
<section id="inicio" className="relative flex min-h-[90vh] items-center overflow-hidden border-b border-white/5 bg-[#101010] pt-20">
<div className="absolute inset-0 z-0 opacity-40">
<img src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1600&q=80" alt="Fondo" className="h-full w-full object-cover" />
</div>
<div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/80 to-transparent z-0" />
<div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(244,119,33,0.15),transparent_60%)] z-0" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <RevealBlock>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F47721]/30 bg-[#F47721]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-[#F47721]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F47721]" />
            Pintura y decoración
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-[0.95] tracking-tight text-[#F5F5F5] sm:text-7xl lg:text-8xl">
            No solo pintamos.<br />
            <span className="bg-gradient-to-r from-[#F47721] to-[#FF9A45] bg-clip-text text-transparent">Transformamos</span><br />
            espacios.
          </h1>
          <p className="mt-6 max-w-xl text-base text-[#BDBDBD] sm:text-lg">
            Pintura, decoración y acabados profesionales. Cada espacio merece un resultado extraordinario.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <button onClick={onOpenBudget} className="rounded-full bg-[#F47721] px-8 py-4 text-sm font-bold text-[#101010] transition hover:scale-105 hover:bg-[#FF9A45]">
              Solicitar presupuesto
            </button>
            <a href="#servicios" className="rounded-full border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold text-[#F5F5F5] backdrop-blur transition hover:border-[#F47721] hover:bg-[#F47721]/10">
              Descubrir servicios
            </a>
          </div>
        </RevealBlock>
      </div>
    </section>

);
}

function ServiceCard({ title, desc, index }: { title: string, desc: string, index: number }) {
const [tilt, setTilt] = useState({ x: 0, y: 0 });
return (
<div
onMouseMove={(e) => {
const r = e.currentTarget.getBoundingClientRect();
setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) _ -10, y: ((e.clientX - r.left) / r.width - 0.5) _ 10 });
}}
onMouseLeave={() => setTilt({ x: 0, y: 0 })}
className="group relative rounded-2xl border border-white/10 bg-gradient-to-b from-[#1C1C1C] to-[#141414] p-6 transition-all duration-300 hover:border-[#F47721]/40"
style={{ transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" }} >
<div className="mb-4 text-xs font-bold tracking-widest text-[#F47721]">{String(index + 1).padStart(2, "0")}</div>
<h3 className="text-lg font-bold text-[#F5F5F5]">{title}</h3>
<p className="mt-2 text-sm text-[#BDBDBD]">{desc}</p>
<div className="absolute inset-0 rounded-2xl bg-[#F47721] opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-10 pointer-events-none" />
</div>
);
}

function GalleryViewer({ src, onClose }: { src: string, onClose: () => void }) {
useEffect(() => {
const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
window.addEventListener("keydown", onKey);
return () => window.removeEventListener("keydown", onKey);
}, [onClose]);

return (
<div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 p-4 backdrop-blur" onClick={onClose}>
<button className="absolute top-6 right-6 text-3xl text-white hover:text-[#F47721]">✕</button>
<img src={src} alt="Vista ampliada" className="max-h-[90vh] max-w-full rounded-xl object-contain" onClick={(e) => e.stopPropagation()} />
</div>
);
}

function BudgetModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
const [step, setStep] = useState(0);
const [form, setForm] = useState({ nombre: "", tel: "", email: "", servicio: "", inmueble: "", desc: "" });
if (!isOpen) return null;
const steps = ["Servicio", "Inmueble", "Detalles", "Contacto"];

return (
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
<div className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#1C1C1C]">
<div className="flex items-center justify-between border-b border-white/5 p-5">
<h3 className="text-lg font-bold text-[#F5F5F5]">Solicitar Presupuesto</h3>
<button onClick={onClose} className="text-xl text-[#BDBDBD] hover:text-white">✕</button>
</div>
<div className="p-6">
<div className="mb-6 flex gap-2">
{steps.map((s, i) => (
<div key={s} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? "bg-[#F47721]" : "bg-white/10"}`} />
))}
</div>

          {step === 0 && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#BDBDBD]">¿Qué necesitas?</p>
              <select className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]" value={form.servicio} onChange={e => setForm({...form, servicio: e.target.value})}>
                <option value="">Selecciona un servicio</option>
                {SERVICES.map(s => <option key={s.title} value={s.title}>{s.title}</option>)}
              </select>
            </div>
          )}
          {step === 1 && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#BDBDBD]">Tipo de inmueble</p>
              <select className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]" value={form.inmueble} onChange={e => setForm({...form, inmueble: e.target.value})}>
                <option value="">Selecciona un tipo</option>
                <option value="vivienda">Vivienda</option>
                <option value="local">Local comercial</option>
                <option value="comunidad">Comunidad</option>
              </select>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-[#BDBDBD]">Detalles del trabajo</p>
              <textarea className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721] min-h-[100px]" placeholder="Metros, estado actual..." value={form.desc} onChange={e => setForm({...form, desc: e.target.value})} />
            </div>
          )}
          {step === 3 && (
            <div className="space-y-3">
              <input className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]" placeholder="Nombre completo" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} />
              <input className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]" placeholder="Teléfono" value={form.tel} onChange={e => setForm({...form, tel: e.target.value})} />
              <input className="w-full rounded bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]" placeholder="Email (opcional)" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <button onClick={() => step > 0 ? setStep(s => s - 1) : onClose()} className="px-4 py-2 text-sm text-[#BDBDBD] hover:text-white">{step === 0 ? "Cancelar" : "Atrás"}</button>
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} className="rounded bg-[#F47721] px-6 py-2 text-sm font-bold text-[#101010]">Siguiente</button>
            ) : WHATSAPP_OK ? (
              <a href={wa(`Hola, soy ${form.nombre}. Solicito presupuesto para ${form.servicio} en ${form.inmueble}. Detalles: ${form.desc}`)} target="_blank" rel="noreferrer" onClick={onClose} className="rounded bg-[#25D366] px-6 py-2 text-sm font-bold text-white">Enviar WhatsApp</a>
            ) : (
              <span className="text-xs text-[#F47721]">WhatsApp no configurado</span>
            )}
          </div>
        </div>
      </div>
    </div>

);
}

// ============================================================
// PÁGINA PRINCIPAL
// ============================================================
export default function Page() {
const [preload, setPreload] = useState(true);
const [budgetOpen, setBudgetOpen] = useState(false);
const [galleryImg, setGalleryImg] = useState<string | null>(null);
const [faqOpen, setFaqOpen] = useState<number | null>(0);
const [baPos, setBaPos] = useState(50);
const [progress, setProgress] = useState(0);

useEffect(() => {
const onScroll = () => {
const total = document.documentElement.scrollHeight - window.innerHeight;
setProgress(total > 0 ? (window.scrollY / total) \* 100 : 0);
};
window.addEventListener("scroll", onScroll, { passive: true });
return () => window.removeEventListener("scroll", onScroll);
}, []);

return (
<div className="min-h-screen bg-[#101010] text-[#F5F5F5] font-sans selection:bg-[#F47721] selection:text-[#101010]">
<div className="fixed top-0 left-0 z-[300] h-[2px] bg-[#F47721] transition-all duration-100" style={{ width: `${progress}%` }} />

      {preload && <Preloader onDone={() => setPreload(false)} />}
      <Header onOpenBudget={() => setBudgetOpen(true)} />

      <main>
        <Hero onOpenBudget={() => setBudgetOpen(true)} />

        {/* SERVICIOS */}
        <section id="servicios" className="py-24 sm:py-32">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">01 — Servicios</span>
              <h2 className="text-3xl font-bold sm:text-5xl">Lo que hacemos.</h2>
            </RevealBlock>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((s, i) => (
                <RevealBlock key={s.title} delay={`${i * 50}ms`}>
                  <ServiceCard title={s.title} desc={s.desc} index={i} />
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* GALERÍA */}
        <section id="proyectos" className="border-y border-white/5 bg-[#0F0F0F] py-24 sm:py-32">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">02 — Proyectos</span>
              <h2 className="text-3xl font-bold sm:text-5xl">Galería visual.</h2>
              <p className="mt-4 text-sm text-[#BDBDBD]">Imágenes ilustrativas.</p>
            </RevealBlock>

            <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
              {GALLERY.map((g, i) => (
                <RevealBlock key={i} delay={`${i * 50}ms`} className="group relative cursor-pointer overflow-hidden rounded-xl">
                  <img src={g.src} alt={g.cat} className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-110" onClick={() => setGalleryImg(g.src)} />
                  <div className="pointer-events-none absolute inset-0 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100" />
                </RevealBlock>
              ))}
            </div>

            <RevealBlock className="mt-16">
              <h3 className="mb-4 text-xl font-bold">Comparador ilustrativo (imágenes de referencia)</h3>
              <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10" onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setBaPos(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
              }}>
                <img src={GALLERY[1].src} alt="Después" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 overflow-hidden" style={{ width: `${baPos}%` }}>
                  <img src={GALLERY[5].src} alt="Antes" className="h-full w-full object-cover" style={{ width: `${(100 / Math.max(baPos, 1)) * 100}%`, maxWidth: "none" }} />
                </div>
                <div className="absolute inset-y-0 w-1 bg-[#F47721] shadow-[0_0_15px_#F47721]" style={{ left: `${baPos}%` }}>
                  <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#F47721] text-[#101010]">↔</div>
                </div>
              </div>
            </RevealBlock>
          </div>
        </section>

        {/* NOSOTROS */}
        <section id="nosotros" className="py-24 sm:py-32">
          <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">03 — Nosotros</span>
              <h2 className="text-3xl font-bold sm:text-5xl">Un equipo pequeño,<br /><span className="text-[#F47721]">un trabajo cuidado.</span></h2>
              <p className="mt-6 text-[#BDBDBD]">GARPISAN es una empresa de pintura y decoración orientada al cuidado de los espacios y los acabados.</p>
              <p className="mt-4 text-[#BDBDBD]">La preparación de las superficies es fundamental para conseguir un acabado cuidado.</p>
            </RevealBlock>
            <RevealBlock delay="100ms" className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <img src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80" alt="Nosotros" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101010] to-transparent opacity-60" />
            </RevealBlock>
          </div>
        </section>

        {/* PROCESO */}
        <section className="border-t border-white/5 bg-[#1C1C1C] py-24 sm:py-32">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">04 — Proceso</span>
              <h2 className="text-3xl font-bold sm:text-5xl">Cómo trabajamos.</h2>
            </RevealBlock>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROCESS.map((p, i) => (
                <RevealBlock key={p.n} delay={`${i * 50}ms`}>
                  <div className="rounded-xl border border-white/10 bg-[#101010] p-6 transition hover:border-[#F47721]">
                    <div className="text-3xl font-bold text-[#F47721] opacity-50">{p.n}</div>
                    <h3 className="mt-2 text-lg font-bold">{p.t}</h3>
                    <p className="mt-1 text-sm text-[#BDBDBD]">{p.d}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-24 sm:py-32">
          <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">05 — FAQ</span>
              <h2 className="mb-10 text-3xl font-bold sm:text-4xl">Dudas habituales.</h2>
            </RevealBlock>
            <div className="space-y-3">
              {FAQ.map((f, i) => (
                <div key={i} className="rounded-xl border border-white/10 bg-[#1C1C1C]">
                  <button onClick={() => setFaqOpen(faqOpen === i ? null : i)} className="flex w-full items-center justify-between p-5 text-left font-bold">
                    {f.q} <span className="text-[#F47721]">{faqOpen === i ? "−" : "+"}</span>
                  </button>
                  <div className={`overflow-hidden transition-all ${faqOpen === i ? "max-h-40" : "max-h-0"}`}>
                    <p className="border-t border-white/5 p-5 text-sm text-[#BDBDBD]">{f.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACTO */}
        <section id="contacto" className="border-t border-white/5 bg-[#0A0A0A] py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 text-center">
            <RevealBlock>
              <h2 className="text-4xl font-bold sm:text-5xl">¿Empezamos tu proyecto?</h2>
              <p className="mx-auto mt-4 max-w-lg text-[#BDBDBD]">Cuéntanos qué necesitas y te prepararemos una propuesta sin compromiso.</p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <button onClick={() => setBudgetOpen(true)} className="rounded-full bg-[#F47721] px-8 py-4 text-sm font-bold text-[#101010] hover:bg-[#FF9A45]">Pedir presupuesto</button>
                {WHATSAPP_OK ? (
                  <a href={wa("Hola, quiero información.")} target="_blank" rel="noreferrer" className="rounded-full bg-[#25D366] px-8 py-4 text-sm font-bold text-white hover:bg-[#1DB954]">WhatsApp</a>
                ) : (
                  <span className="rounded-full border border-[#25D366]/30 px-8 py-4 text-sm font-bold text-[#25D366]">WhatsApp pendiente</span>
                )}
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-[#101010] py-8 text-center text-xs text-[#BDBDBD]">
        <p>© {new Date().getFullYear()} GARPISAN. Todos los derechos reservados.</p>
      </footer>

      <BudgetModal isOpen={budgetOpen} onClose={() => setBudgetOpen(false)} />
      {galleryImg && <GalleryViewer src={galleryImg} onClose={() => setGalleryImg(null)} />}

      {WHATSAPP_OK && (
        <a href={wa("Hola, quiero información.")} target="_blank" rel="noreferrer" aria-label="Contactar por WhatsApp" className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-110">
          <span aria-hidden="true">WA</span>
        </a>
      )}
    </div>

);
}
