'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { supabase } from '../supabase';

const CONFIG = {
  nombre: 'GARPISAN',
  whatsappNumber: '34619410003',
  telefono: '619410003',
  email: 'garpisan.ac@hotmail.com',
  zona: 'Toda Mallorca',
  horario: 'Horario orientativo de 08:00 a 15:30. Variable según el trabajo.',
  titulo_web: 'No solo pintamos. Transformamos espacios.',
  descripcion_web:
    'Pintura, decoración y acabados profesionales en toda Mallorca.',
};

function useConfiguracion() {
  const [config, setConfig] = useState(CONFIG);

  useEffect(() => {
    let activo = true;

    async function cargar() {
      try {
        const { data, error } = await supabase
          .from('configuracion')
          .select('*')
          .eq('id', 1)
          .single();

        if (error || !data || !activo) return;

        setConfig({
          nombre: data.nombre || CONFIG.nombre,
          whatsappNumber: data.whatsapp || '',
          telefono: data.telefono || '',
          email: data.email || '',
          zona: data.zona || '',
          horario: data.horario || '',
          titulo_web: data.titulo_web || CONFIG.titulo_web,
          descripcion_web: data.descripcion_web || '',
        });
      } catch {
        // Mantener la configuración inicial.
      }
    }

    cargar();

    window.addEventListener('focus', cargar);

    return () => {
      activo = false;
      window.removeEventListener('focus', cargar);
    };
  }, []);

  const WHATSAPP_OK = /^[1-9]\d{7,14}$/.test(config.whatsappNumber);

  const wa = (msg: string) =>
    WHATSAPP_OK
      ? `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(msg)}`
      : '#contacto';

  return { config, WHATSAPP_OK, wa };
}

type Servicio = {
  id: string;
  title: string;
  desc: string;
};

type Proyecto = {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  imagen: string | null;
  imagen_antes: string | null;
  imagen_despues: string | null;
};

const PROCESS = [
  { n: '01', t: 'Contacto inicial', d: 'Nos cuentas qué necesitas.' },
  { n: '02', t: 'Valoración', d: 'Revisamos el espacio.' },
  { n: '03', t: 'Presupuesto', d: 'Propuesta cerrada y por escrito.' },
  { n: '04', t: 'Preparación', d: 'Protegemos y preparamos superficies.' },
  { n: '05', t: 'Ejecución', d: 'Trabajo limpio y ordenado.' },
  { n: '06', t: 'Entrega', d: 'Revisión final y entrega.' },
];

const FAQ = [
  {
    q: '¿Cómo solicito un presupuesto?',
    a: 'Desde el formulario o por WhatsApp. Adjunta fotos si puedes para agilizar.',
  },
  {
    q: '¿En qué zonas trabajáis?',
    a: 'La zona de servicio está pendiente de confirmar. Consúltanos.',
  },
  {
    q: '¿Qué materiales utilizáis?',
    a: 'Materiales de alta calidad según las necesidades del proyecto.',
  },
  {
    q: '¿Preparáis las paredes antes de pintar?',
    a: 'Sí, es esencial reparar grietas y tratar la humedad antes de aplicar pintura.',
  },
  {
    q: '¿Puedo enviar fotos para el presupuesto?',
    a: 'Puedes adjuntarlas directamente en WhatsApp.',
  },
];

// ============================================================
// ANIMACIONES
// ============================================================

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    obs.observe(ref.current);

    return () => obs.disconnect();
  }, []);

  return { ref, visible };
}

function RevealBlock({
  children,
  className = '',
  delay = '0ms',
}: {
  children: React.ReactNode;
  className?: string;
  delay?: string;
}) {
  const { ref, visible } = useReveal();

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      } ${className}`}
      style={{ transitionDelay: delay }}
    >
      {children}
    </div>
  );
}

// ============================================================
// PANTALLA DE CARGA
// ============================================================

function Preloader({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(0);
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 100);
    const t2 = setTimeout(() => doneRef.current(), 1600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#101010] transition-opacity duration-500 ${
        phase === 1 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <h1 className="flex text-4xl font-bold tracking-[0.3em] text-[#F5F5F5] sm:text-6xl">
        {Array.from('GARPISAN').map((c, i) => (
          <span
            key={i}
            className={`inline-block transition-all duration-500 ${
              phase >= 1
                ? 'translate-y-0 opacity-100'
                : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: `${i * 50}ms`,
              color: i === 4 ? '#F47721' : 'inherit',
            }}
          >
            {c}
          </span>
        ))}
      </h1>

      <div
        className={`mt-6 h-[2px] bg-gradient-to-r from-[#F47721] to-[#FF9A45] transition-all duration-700 ${
          phase >= 1 ? 'w-full' : 'w-0'
        }`}
      />
    </div>
  );
}

// ============================================================
// MENÚ SUPERIOR
// ============================================================

function Header({ onOpenBudget }: { onOpenBudget: () => void }) {
  const { config, WHATSAPP_OK, wa } = useConfiguracion();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);

    window.addEventListener('scroll', onScroll, { passive: true });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    ['Inicio', '#inicio'],
    ['Servicios', '#servicios'],
    ['Proyectos', '#proyectos'],
    ['Nosotros', '#nosotros'],
    ['Contacto', '#contacto'],
  ];

  return (
    <header
      className={`fixed top-4 left-1/2 z-50 w-[calc(100%_-_2rem)] max-w-6xl -translate-x-1/2 rounded-2xl border transition-all duration-300 ${
        scrolled
          ? 'border-white/10 bg-[#101010]/90 shadow-2xl backdrop-blur-xl'
          : 'border-white/5 bg-[#101010]/40 backdrop-blur-md'
      }`}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <a href="#inicio" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-[#F47721] to-[#D95D0B] text-sm font-bold text-[#101010]">
            G
          </span>

          <span className="text-sm font-bold tracking-[0.2em] text-[#F5F5F5]">
            {config.nombre}
          </span>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              className="text-xs font-medium uppercase tracking-wider text-[#BDBDBD] transition hover:text-[#F47721]"
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={onOpenBudget}
            className="rounded-full bg-[#F47721] px-5 py-2 text-xs font-bold text-[#101010] transition hover:bg-[#FF9A45]"
          >
            Presupuesto
          </button>

          {WHATSAPP_OK && (
            <a
              href={wa('Hola, quiero información.')}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#25D366] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#1DB954]"
            >
              WhatsApp
            </a>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          aria-label="Abrir menú"
          aria-expanded={open}
          className="flex h-8 w-8 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            className={`h-[2px] w-5 bg-[#F5F5F5] transition ${
              open ? 'translate-y-2 rotate-45' : ''
            }`}
          />

          <span
            className={`h-[2px] w-5 bg-[#F5F5F5] transition ${
              open ? 'opacity-0' : ''
            }`}
          />

          <span
            className={`h-[2px] w-5 bg-[#F5F5F5] transition ${
              open ? '-translate-y-2 -rotate-45' : ''
            }`}
          />
        </button>
      </div>

      <div
        className={`overflow-hidden border-t border-white/10 transition-all duration-300 md:hidden ${
          open ? 'max-h-64' : 'max-h-0'
        }`}
      >
        <div className="flex flex-col gap-2 p-4">
          {links.map(([label, href]) => (
            <a
              key={label}
              href={href}
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-[#BDBDBD] hover:text-[#F47721]"
            >
              {label}
            </a>
          ))}

          <button
            onClick={() => {
              setOpen(false);
              onOpenBudget();
            }}
            className="mt-2 rounded bg-[#F47721] py-2 text-sm font-bold text-[#101010]"
          >
            Presupuesto
          </button>
        </div>
      </div>
    </header>
  );
}

// ============================================================
// OBJETO 3D
// ============================================================

function PaintScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;

    if (!el) return;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    camera.position.set(0, 0, 8);

    const group = new THREE.Group();

    scene.add(group);

    const geometry = new THREE.TorusKnotGeometry(1.25, 0.42, 160, 24, 2, 3);

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xf47721,
      metalness: 0.35,
      roughness: 0.24,
      clearcoat: 1,
    });

    const sculpture = new THREE.Mesh(geometry, material);

    group.add(sculpture);

    const ringGeo = new THREE.TorusGeometry(2.15, 0.012, 8, 100);

    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff9a45,
      transparent: true,
      opacity: 0.45,
    });

    const ring = new THREE.Mesh(ringGeo, ringMat);

    ring.rotation.x = 0.9;

    group.add(ring);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x332211, 2));

    const key = new THREE.DirectionalLight(0xffe4c2, 4);

    key.position.set(3, 4, 5);

    scene.add(key);

    const rim = new THREE.DirectionalLight(0xff5500, 5);

    rim.position.set(-4, 0, -3);

    scene.add(rim);

    const resize = () => {
      const w = Math.max(el.clientWidth, 1);
      const h = Math.max(el.clientHeight, 1);

      renderer.setSize(w, h);

      camera.aspect = w / h;

      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);

    observer.observe(el);

    resize();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    let x = 0;
    let y = 0;
    let visible = true;
    let frame = 0;

    const move = (e: PointerEvent) => {
      x = (e.clientX / window.innerWidth - 0.5) * 0.7;
      y = (e.clientY / window.innerHeight - 0.5) * 0.7;
    };

    window.addEventListener('pointermove', move, {
      passive: true,
    });

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });

    visibility.observe(el);

    const animate = (t: number) => {
      frame = requestAnimationFrame(animate);

      if (!visible || document.hidden) return;

      if (!reduced.matches) {
        sculpture.rotation.y = t * 0.00028;
        sculpture.rotation.x = t * 0.00013;

        group.rotation.y += (x - group.rotation.y) * 0.05;
        group.rotation.x += (y - group.rotation.x) * 0.05;
      }

      renderer.render(scene, camera);
    };

    frame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();

      window.removeEventListener('pointermove', move);

      geometry.dispose();
      material.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      className="relative h-[320px] w-full sm:h-[460px] lg:h-[620px]"
      aria-hidden="true"
    >
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(ellipse,rgba(244,119,33,0.22),transparent_65%)]" />

      <div ref={host} className="absolute inset-0" />
    </div>
  );
}

// ============================================================
// PORTADA
// ============================================================

function Hero({ onOpenBudget }: { onOpenBudget: () => void }) {
  const { config } = useConfiguracion();
  return (
    <section
      id="inicio"
      className="relative flex min-h-[90vh] items-center overflow-hidden border-b border-white/5 bg-[#101010] pt-20"
    >
      <div className="absolute inset-0 z-0 opacity-40">
        <img
          src="https://images.unsplash.com/photo-1562259949-e8e7689d7828?auto=format&fit=crop&w=1600&q=80"
          alt="Fondo"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#101010] via-[#101010]/80 to-transparent z-0" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(244,119,33,0.15),transparent_60%)] z-0" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-4 px-5 py-12 sm:px-8 lg:grid-cols-[1.1fr_0.9fr]">
        <RevealBlock>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#F47721]/30 bg-[#F47721]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.25em] text-[#F47721]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#F47721]" />
            Pintura y decoración
          </span>

          <h1 className="mt-6 text-5xl font-bold leading-[0.95] tracking-tight text-[#F5F5F5] sm:text-6xl lg:text-7xl">
            {config.titulo_web.split('. ')[0]}

            {config.titulo_web.includes('. ') && (
              <>
                .<br />
                <span className="bg-gradient-to-r from-[#F47721] to-[#FF9A45] bg-clip-text text-transparent">
                  {config.titulo_web.split('. ').slice(1).join('. ')}
                </span>
              </>
            )}
          </h1>

          <p className="mt-6 max-w-xl text-base text-[#BDBDBD] sm:text-lg">
            {config.descripcion_web}
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <button
              onClick={onOpenBudget}
              className="rounded-full bg-[#F47721] px-8 py-4 text-sm font-bold text-[#101010] transition hover:scale-105 hover:bg-[#FF9A45]"
            >
              Solicitar presupuesto
            </button>

            <a
              href="#servicios"
              className="rounded-full border border-white/20 bg-white/5 px-8 py-4 text-sm font-bold text-[#F5F5F5] backdrop-blur transition hover:border-[#F47721] hover:bg-[#F47721]/10"
            >
              Descubrir servicios
            </a>
          </div>
        </RevealBlock>

        <PaintScene />
      </div>
    </section>
  );
}

// ============================================================
// TARJETAS DE SERVICIOS
// ============================================================

function ServiceCard({
  title,
  desc,
  index,
}: {
  title: string;
  desc: string;
  index: number;
}) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();

        setTilt({
          x: ((e.clientY - r.top) / r.height - 0.5) * -10,
          y: ((e.clientX - r.left) / r.width - 0.5) * 10,
        });
      }}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      className="group relative h-full rounded-2xl border border-white/10 bg-gradient-to-b from-[#1C1C1C] to-[#141414] p-6 transition-all duration-300 hover:border-[#F47721]/40"
      style={{
        transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transformStyle: 'preserve-3d',
      }}
    >
      <div className="mb-4 text-xs font-bold tracking-widest text-[#F47721]">
        {String(index + 1).padStart(2, '0')}
      </div>

      <h3 className="text-lg font-bold text-[#F5F5F5]">{title}</h3>

      <p className="mt-2 text-sm text-[#BDBDBD]">{desc}</p>

      <div className="absolute inset-0 rounded-2xl bg-[#F47721] opacity-0 blur-xl transition-opacity duration-500 group-hover:opacity-10 pointer-events-none" />
    </div>
  );
}

// ============================================================
// VISOR DE FOTOGRAFÍAS
// ============================================================

function GalleryViewer({ src, onClose }: { src: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKey);

    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/95 p-4 backdrop-blur"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Cerrar fotografía"
        className="absolute top-6 right-6 text-3xl text-white hover:text-[#F47721]"
      >
        ✕
      </button>

      <img
        src={src}
        alt="Vista ampliada"
        className="max-h-[90vh] max-w-full rounded-xl object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

// ============================================================
// FORMULARIO DE PRESUPUESTOS
// ============================================================

function BudgetModal({
  isOpen,
  onClose,
  servicios,
  cargandoServicios,
  errorServicios,
}: {
  isOpen: boolean;
  onClose: () => void;
  servicios: Servicio[];
  cargandoServicios: boolean;
  errorServicios: boolean;
}) {
  const [step, setStep] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    nombre: '',
    tel: '',
    email: '',
    servicio: '',
    inmueble: '',
    desc: '',
  });

  const steps = ['Servicio', 'Inmueble', 'Detalles', 'Contacto'];

  const campo =
    'w-full rounded-xl bg-[#101010] border border-white/10 p-3 text-sm text-white outline-none focus:border-[#F47721]';

  function cerrar() {
    if (enviando) return;

    setStep(0);
    setError('');
    setEnviado(false);

    setForm({
      nombre: '',
      tel: '',
      email: '',
      servicio: '',
      inmueble: '',
      desc: '',
    });

    onClose();
  }

  function siguiente() {
    setError('');

    if (
      step === 0 &&
      (!form.servicio || !servicios.some((s) => s.title === form.servicio))
    ) {
      setError('Selecciona un servicio disponible.');
      return;
    }

    if (step === 1 && !form.inmueble) {
      setError('Selecciona un tipo de inmueble.');
      return;
    }

    if (step === 2 && !form.desc.trim()) {
      setError('Describe el trabajo que necesitas.');
      return;
    }

    setStep((s) => s + 1);
  }

  async function enviarPresupuesto() {
    if (enviando || enviado) return;

    setError('');

    if (!form.nombre.trim()) {
      setError('Introduce tu nombre.');
      return;
    }

    if (form.tel.trim().length < 6) {
      setError('Introduce un teléfono válido.');
      return;
    }

    if (
      form.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
    ) {
      setError('Introduce un correo electrónico válido.');
      return;
    }

    if (!form.servicio || !form.inmueble || !form.desc.trim()) {
      setError('Completa todos los pasos.');
      return;
    }

    if (!servicios.some((s) => s.title === form.servicio)) {
      setStep(0);
      setError('Selecciona un servicio disponible.');
      return;
    }

    setEnviando(true);

    try {
      const { error: fallo } = await supabase.from('presupuestos').insert({
        nombre: form.nombre.trim(),
        telefono: form.tel.trim(),
        email: form.email.trim(),
        servicio: form.servicio,
        mensaje:
          'Tipo de inmueble: ' +
          form.inmueble +
          '\n\nDetalles: ' +
          form.desc.trim(),
      });

      if (fallo) throw fallo;

      setEnviado(true);
    } catch {
      setError('No se pudo enviar la solicitud. Inténtalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#1C1C1C]">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <h3 className="text-lg font-bold text-white">
            Solicitar Presupuesto
          </h3>

          <button
            onClick={cerrar}
            disabled={enviando}
            aria-label="Cerrar formulario"
            className="text-xl text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>

        {enviado ? (
          <div className="p-8 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10 text-4xl text-green-500">
              ✓
            </div>

            <h3 className="text-2xl font-bold text-white">
              ¡Solicitud enviada!
            </h3>

            <p className="mt-4 text-gray-400">
              Gracias por confiar en GARPISAN. Nos pondremos en contacto contigo
              lo antes posible.
            </p>

            <button
              onClick={cerrar}
              className="mt-8 w-full rounded-xl bg-[#F47721] p-4 font-bold text-black"
            >
              Volver a la web
            </button>
          </div>
        ) : (
          <div className="p-6">
            <div className="mb-3 flex gap-2">
              {steps.map((s, i) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full ${
                    i <= step ? 'bg-[#F47721]' : 'bg-white/10'
                  }`}
                />
              ))}
            </div>

            <p className="mb-6 text-xs text-gray-400">
              Paso {step + 1} de 4 — {steps[step]}
            </p>

            {step === 0 && (
              <div className="space-y-3">
                <p className="text-sm text-gray-300">¿Qué necesitas?</p>

                {cargandoServicios ? (
                  <p className="text-sm text-gray-400">Cargando servicios...</p>
                ) : errorServicios ? (
                  <p className="text-sm text-red-400">
                    No se pudieron cargar los servicios. Puedes contactar por
                    WhatsApp.
                  </p>
                ) : servicios.length === 0 ? (
                  <p className="text-sm text-gray-400">
                    No hay servicios disponibles en este momento.
                  </p>
                ) : (
                  <select
                    className={campo}
                    value={form.servicio}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        servicio: e.target.value,
                      })
                    }
                  >
                    <option value="">Selecciona un servicio</option>

                    {servicios.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <p className="text-sm text-gray-300">Tipo de inmueble</p>

                <select
                  className={campo}
                  value={form.inmueble}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      inmueble: e.target.value,
                    })
                  }
                >
                  <option value="">Selecciona un tipo</option>
                  <option value="Vivienda">Vivienda</option>
                  <option value="Local comercial">Local comercial</option>
                  <option value="Comunidad">Comunidad</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <p className="text-sm text-gray-300">
                  Cuéntanos qué trabajo necesitas
                </p>

                <textarea
                  className={`${campo} min-h-[130px]`}
                  placeholder="Metros cuadrados, estado de las paredes, detalles del trabajo..."
                  maxLength={4500}
                  value={form.desc}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      desc: e.target.value,
                    })
                  }
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <input
                  className={campo}
                  placeholder="Nombre completo"
                  maxLength={150}
                  disabled={enviando}
                  value={form.nombre}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      nombre: e.target.value,
                    })
                  }
                />

                <input
                  type="tel"
                  className={campo}
                  placeholder="Teléfono"
                  maxLength={30}
                  disabled={enviando}
                  value={form.tel}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      tel: e.target.value,
                    })
                  }
                />

                <input
                  type="email"
                  className={campo}
                  placeholder="Email (opcional)"
                  maxLength={254}
                  disabled={enviando}
                  value={form.email}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      email: e.target.value,
                    })
                  }
                />

                <p className="text-xs leading-relaxed text-gray-400">
                  Usaremos tus datos para responder a tu solicitud de
                  presupuesto.
                </p>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400"
              >
                {error}
              </p>
            )}

            <div className="mt-8 flex justify-between gap-3">
              <button
                disabled={enviando}
                onClick={() => {
                  setError('');

                  if (step > 0) {
                    setStep((s) => s - 1);
                  } else {
                    cerrar();
                  }
                }}
                className="px-4 py-2 text-sm text-gray-400 hover:text-white"
              >
                {step === 0 ? 'Cancelar' : 'Atrás'}
              </button>

              {step < 3 ? (
                <button
                  onClick={siguiente}
                  disabled={
                    step === 0 &&
                    (cargandoServicios ||
                      errorServicios ||
                      servicios.length === 0)
                  }
                  className="rounded-xl bg-[#F47721] px-6 py-3 text-sm font-bold text-black hover:bg-[#FF9A45] disabled:opacity-50"
                >
                  Siguiente
                </button>
              ) : (
                <button
                  onClick={enviarPresupuesto}
                  disabled={enviando}
                  className="rounded-xl bg-[#F47721] px-6 py-3 text-sm font-bold text-black disabled:opacity-50"
                >
                  {enviando ? 'Enviando...' : 'Enviar solicitud'}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// PÁGINA PRINCIPAL
// ============================================================

export default function Page() {
  const { config, WHATSAPP_OK, wa } = useConfiguracion();
  const [preload, setPreload] = useState(true);
  const [budgetOpen, setBudgetOpen] = useState(false);

  const [galleryImg, setGalleryImg] = useState<string | null>(null);

  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const [progress, setProgress] = useState(0);

  // SERVICIOS DE SUPABASE

  const [servicios, setServicios] = useState<Servicio[]>([]);

  const [cargandoServicios, setCargandoServicios] = useState(true);

  const [errorServicios, setErrorServicios] = useState(false);

  // PROYECTOS DE SUPABASE

  const [proyectos, setProyectos] = useState<Proyecto[]>([]);

  const [cargandoProyectos, setCargandoProyectos] = useState(true);

  const [errorProyectos, setErrorProyectos] = useState(false);

  // CARGAR SERVICIOS ACTIVOS

  useEffect(() => {
    let cancelado = false;

    async function cargarServicios() {
      try {
        const { data, error } = await supabase
          .from('servicios')
          .select('id, titulo, descripcion')
          .eq('activo', true)
          .order('titulo', { ascending: true });

        if (error) throw error;

        if (!cancelado) {
          setServicios(
            (data || []).map((s) => ({
              id: s.id,
              title: s.titulo,
              desc: s.descripcion || '',
            }))
          );

          setErrorServicios(false);
        }
      } catch {
        if (!cancelado) {
          setServicios([]);
          setErrorServicios(true);
        }
      } finally {
        if (!cancelado) {
          setCargandoServicios(false);
        }
      }
    }

    cargarServicios();

    window.addEventListener('focus', cargarServicios);

    return () => {
      cancelado = true;

      window.removeEventListener('focus', cargarServicios);
    };
  }, []);

  // CARGAR PROYECTOS PUBLICADOS

  useEffect(() => {
    let cancelado = false;

    async function cargarProyectos() {
      try {
        const { data, error } = await supabase
          .from('proyectos')
          .select(
            'id, titulo, descripcion, categoria, imagen, imagen_antes, imagen_despues'
          )
          .eq('publicado', true)
          .order('creado', { ascending: false });

        if (error) throw error;

        const lista = await Promise.all(
          (data || []).map(async (p) => {
            const proyecto = { ...p };

            for (const campo of [
              'imagen',
              'imagen_antes',
              'imagen_despues',
            ] as const) {
              if (p[campo]) {
                const { data: foto } = await supabase.storage
                  .from('proyectos')
                  .createSignedUrl(p[campo], 600);

                proyecto[campo] = foto?.signedUrl || null;
              }
            }

            return proyecto;
          })
        );

        if (!cancelado) {
          setProyectos(lista);
          setErrorProyectos(false);
        }
      } catch {
        if (!cancelado) {
          setErrorProyectos(true);
        }
      } finally {
        if (!cancelado) {
          setCargandoProyectos(false);
        }
      }
    }

    cargarProyectos();

    return () => {
      cancelado = true;
    };
  }, []);

  // BARRA DE PROGRESO

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;

      setProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
    };

    window.addEventListener('scroll', onScroll, {
      passive: true,
    });

    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#101010] text-[#F5F5F5] font-sans selection:bg-[#F47721] selection:text-[#101010]">
      <div
        className="fixed top-0 left-0 z-[300] h-[2px] bg-[#F47721] transition-all duration-100"
        style={{ width: `${progress}%` }}
      />

      {preload && <Preloader onDone={() => setPreload(false)} />}

      <Header onOpenBudget={() => setBudgetOpen(true)} />

      <main>
        <Hero onOpenBudget={() => setBudgetOpen(true)} />

        {/* SERVICIOS */}

        <section id="servicios" className="py-24 sm:py-32">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">
                01 — Servicios
              </span>

              <h2 className="text-3xl font-bold sm:text-5xl">
                Lo que hacemos.
              </h2>
            </RevealBlock>

            {cargandoServicios ? (
              <p className="mt-12 text-center text-gray-400">
                Cargando servicios...
              </p>
            ) : errorServicios ? (
              <div className="mt-12 rounded-2xl border border-white/10 bg-[#1C1C1C] p-8 text-center">
                <p className="text-gray-400">
                  No se pudieron cargar los servicios.
                </p>

                <button
                  onClick={() => window.location.reload()}
                  className="mt-5 rounded-full bg-[#F47721] px-6 py-3 text-sm font-bold text-black"
                >
                  Volver a intentar
                </button>
              </div>
            ) : servicios.length === 0 ? (
              <div className="mt-12 rounded-2xl border border-white/10 bg-[#1C1C1C] p-10 text-center">
                <h3 className="text-xl font-bold">Próximamente</h3>

                <p className="mt-3 text-gray-400">
                  Estamos actualizando nuestros servicios.
                </p>
              </div>
            ) : (
              <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {servicios.map((s, i) => (
                  <RevealBlock
                    key={s.id}
                    delay={`${i * 50}ms`}
                    className="h-full"
                  >
                    <ServiceCard title={s.title} desc={s.desc} index={i} />
                  </RevealBlock>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* GALERÍA */}

        <section
          id="proyectos"
          className="border-y border-white/5 bg-[#0F0F0F] py-24 sm:py-32"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">
                02 — Proyectos
              </span>

              <h2 className="text-3xl font-bold sm:text-5xl">
                Nuestros trabajos.
              </h2>

              <p className="mt-4 text-sm text-[#BDBDBD]">
                Descubre los proyectos realizados por GARPISAN.
              </p>
            </RevealBlock>

            {cargandoProyectos ? (
              <p className="mt-12 text-center text-gray-400">
                Cargando proyectos...
              </p>
            ) : errorProyectos ? (
              <p className="mt-12 text-center text-gray-400">
                No se pudieron cargar los proyectos.
              </p>
            ) : proyectos.length === 0 ? (
              <div className="mt-12 rounded-2xl border border-white/10 bg-[#1C1C1C] p-10 text-center">
                <h3 className="text-xl font-bold">Próximamente</h3>

                <p className="mt-3 text-gray-400">
                  Estamos preparando nuestra galería de trabajos.
                </p>
              </div>
            ) : (
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {proyectos.map((p, i) => (
                  <RevealBlock key={p.id} delay={`${i * 50}ms`}>
                    <div className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1C1C1C]">
                      {p.imagen && (
                        <img
                          src={p.imagen}
                          alt={p.titulo}
                          loading="lazy"
                          onClick={() => setGalleryImg(p.imagen)}
                          className="aspect-[4/3] w-full cursor-pointer object-cover"
                        />
                      )}

                      <div className="p-6">
                        <span className="text-xs font-bold uppercase tracking-widest text-[#F47721]">
                          {p.categoria}
                        </span>

                        <h3 className="mt-2 text-xl font-bold">{p.titulo}</h3>

                        <p className="mt-3 text-sm text-gray-400">
                          {p.descripcion}
                        </p>

                        {p.imagen_antes && p.imagen_despues && (
                          <div className="mt-5 grid grid-cols-2 gap-3">
                            <div>
                              <img
                                src={p.imagen_antes}
                                alt="Antes"
                                loading="lazy"
                                onClick={() => setGalleryImg(p.imagen_antes)}
                                className="aspect-square w-full cursor-pointer rounded-xl object-cover"
                              />

                              <p className="mt-2 text-center text-xs text-gray-400">
                                Antes
                              </p>
                            </div>

                            <div>
                              <img
                                src={p.imagen_despues}
                                alt="Después"
                                loading="lazy"
                                onClick={() => setGalleryImg(p.imagen_despues)}
                                className="aspect-square w-full cursor-pointer rounded-xl object-cover"
                              />

                              <p className="mt-2 text-center text-xs font-bold text-[#F47721]">
                                Después
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </RevealBlock>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* NOSOTROS */}

        <section id="nosotros" className="py-24 sm:py-32">
          <div className="mx-auto grid w-full max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">
                03 — Nosotros
              </span>

              <h2 className="text-3xl font-bold sm:text-5xl">
                Un equipo pequeño,
                <br />
                <span className="text-[#F47721]">un trabajo cuidado.</span>
              </h2>

              <p className="mt-6 text-[#BDBDBD]">
                GARPISAN es una empresa de pintura y decoración orientada al
                cuidado de los espacios y los acabados.
              </p>

              <p className="mt-4 text-[#BDBDBD]">
                La preparación de las superficies es fundamental para conseguir
                un acabado cuidado.
              </p>
            </RevealBlock>

            <RevealBlock
              delay="100ms"
              className="relative aspect-[4/5] overflow-hidden rounded-2xl"
            >
              <img
                src="https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=800&q=80"
                alt="Nosotros"
                className="h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#101010] to-transparent opacity-60" />
            </RevealBlock>
          </div>
        </section>

        {/* PROCESO */}

        <section className="border-t border-white/5 bg-[#1C1C1C] py-24 sm:py-32">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">
                04 — Proceso
              </span>

              <h2 className="text-3xl font-bold sm:text-5xl">
                Cómo trabajamos.
              </h2>
            </RevealBlock>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROCESS.map((p, i) => (
                <RevealBlock key={p.n} delay={`${i * 50}ms`}>
                  <div className="rounded-xl border border-white/10 bg-[#101010] p-6 transition hover:border-[#F47721]">
                    <div className="text-3xl font-bold text-[#F47721] opacity-50">
                      {p.n}
                    </div>

                    <h3 className="mt-2 text-lg font-bold">{p.t}</h3>

                    <p className="mt-1 text-sm text-[#BDBDBD]">{p.d}</p>
                  </div>
                </RevealBlock>
              ))}
            </div>
          </div>
        </section>

        {/* PREGUNTAS FRECUENTES */}

        <section className="py-24 sm:py-32">
          <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
            <RevealBlock>
              <span className="mb-3 inline-block text-[10px] font-bold uppercase tracking-[0.3em] text-[#F47721]">
                05 — FAQ
              </span>

              <h2 className="mb-10 text-3xl font-bold sm:text-4xl">
                Dudas habituales.
              </h2>
            </RevealBlock>

            <div className="space-y-3">
              {FAQ.map((f, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/10 bg-[#1C1C1C]"
                >
                  <button
                    onClick={() => setFaqOpen(faqOpen === i ? null : i)}
                    aria-expanded={faqOpen === i}
                    className="flex w-full items-center justify-between p-5 text-left font-bold"
                  >
                    {f.q}

                    <span className="text-[#F47721]">
                      {faqOpen === i ? '−' : '+'}
                    </span>
                  </button>

                  <div
                    className={`overflow-hidden transition-all ${
                      faqOpen === i ? 'max-h-40' : 'max-h-0'
                    }`}
                  >
                    <p className="border-t border-white/5 p-5 text-sm text-[#BDBDBD]">
                      {f.q === '¿En qué zonas trabajáis?'
                        ? config.zona
                          ? `Nuestra zona de trabajo: ${config.zona}.`
                          : 'Consúltanos para conocer nuestra zona de trabajo.'
                        : f.a}{' '}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACTO */}

        <section
          id="contacto"
          className="border-t border-white/5 bg-[#0A0A0A] py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8 text-center">
            <RevealBlock>
              <h2 className="text-4xl font-bold sm:text-5xl">
                ¿Empezamos tu proyecto?
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-[#BDBDBD]">
                Cuéntanos qué necesitas y te prepararemos una propuesta sin
                compromiso.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <button
                  onClick={() => setBudgetOpen(true)}
                  className="rounded-full bg-[#F47721] px-8 py-4 text-sm font-bold text-[#101010] hover:bg-[#FF9A45]"
                >
                  Pedir presupuesto
                </button>

                {WHATSAPP_OK && (
                  <a
                    href={wa('Hola, quiero información.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full bg-[#25D366] px-8 py-4 text-sm font-bold text-white hover:bg-[#1DB954]"
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </RevealBlock>
          </div>
        </section>
      </main>

      {/* PIE DE PÁGINA */}

      <footer className="border-t border-white/10 bg-[#101010] py-12 text-[#BDBDBD]">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 className="text-2xl font-bold text-[#F47721]">
                {config.nombre}
              </h3>

              <p className="mt-3 text-sm">{config.descripcion_web}</p>
            </div>

            <div>
              <h3 className="font-bold text-white">Contacto</h3>

              <div className="mt-4 space-y-3 text-sm">
                {config.telefono && (
                  <a
                    href={`tel:${config.telefono}`}
                    className="block hover:text-[#F47721]"
                  >
                    Teléfono: {config.telefono}
                  </a>
                )}

                {config.email && (
                  <a
                    href={`mailto:${config.email}`}
                    className="block break-all hover:text-[#F47721]"
                  >
                    {config.email}
                  </a>
                )}

                {WHATSAPP_OK && (
                  <a
                    href={wa('Hola, quiero información.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-[#25D366]"
                  >
                    Contactar por WhatsApp
                  </a>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-bold text-white">Zona y horario</h3>

              <p className="mt-4 text-sm">{config.zona}</p>

              <p className="mt-3 text-sm">{config.horario}</p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center text-xs">
            © {new Date().getFullYear()} {config.nombre}. Todos los derechos
            reservados.
          </div>
        </div>
      </footer>

      {/* FORMULARIO CON SERVICIOS REALES */}

      <BudgetModal
        isOpen={budgetOpen}
        onClose={() => setBudgetOpen(false)}
        servicios={servicios}
        cargandoServicios={cargandoServicios}
        errorServicios={errorServicios}
      />

      {/* VISOR DE FOTOGRAFÍAS */}

      {galleryImg && (
        <GalleryViewer src={galleryImg} onClose={() => setGalleryImg(null)} />
      )}

      {/* WHATSAPP FLOTANTE */}

      {WHATSAPP_OK && (
        <a
          href={wa('Hola, quiero información.')}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contactar por WhatsApp"
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition hover:scale-110"
        >
          <span aria-hidden="true">WA</span>
        </a>
      )}
    </div>
  );
}
