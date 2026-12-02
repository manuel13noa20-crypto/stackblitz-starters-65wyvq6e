'use client';

import { useEffect, useState } from 'react';
import { supabase } from '../../supabase';

type Presupuesto = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  servicio: string;
  mensaje: string;
  estado: string;
  creado: string;
};

type Proyecto = {
  id: string;
  titulo: string;
  descripcion: string | null;
  categoria: string | null;
  imagen: string | null;
  imagen_antes: string | null;
  imagen_despues: string | null;
  publicado: boolean;
};

type Servicio = {
  id: string;
  titulo: string;
  descripcion: string | null;
  imagen: string | null;
  activo: boolean;
};

const camposFotos = ['imagen', 'imagen_antes', 'imagen_despues'] as const;

type CampoFoto = (typeof camposFotos)[number];

const etiquetas = {
  imagen: 'Fotografía principal',
  imagen_antes: 'Fotografía del antes',
  imagen_despues: 'Fotografía del después',
};

const formularioVacio = {
  titulo: '',
  descripcion: '',
  categoria: '',
  publicado: false,
};

const servicioVacio = {
  titulo: '',
  descripcion: '',
  activo: true,
};

const campo =
  'w-full bg-[#121212] border border-gray-700 rounded-xl p-3 mt-2 text-white';

const boton =
  'bg-[#F47721] text-black font-bold px-5 py-3 rounded-xl disabled:opacity-50';

const secundario = 'bg-[#303030] px-4 py-3 rounded-xl disabled:opacity-50';

const eliminar =
  'border border-red-700 text-red-400 px-4 py-3 rounded-xl disabled:opacity-50';

export default function AdminPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [sesion, setSesion] = useState(false);
  const [seccion, setSeccion] = useState('Inicio');

  const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([]);

  const [proyectos, setProyectos] = useState<Proyecto[]>([]);

  const [servicios, setServicios] = useState<Servicio[]>([]);

  const [fotos, setFotos] = useState<Record<string, string>>({});

  const [cargandoDatos, setCargandoDatos] = useState(false);

  const [errorDatos, setErrorDatos] = useState('');
  const [aviso, setAviso] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [editando, setEditando] = useState<Proyecto | null>(null);

  const [form, setForm] = useState(formularioVacio);

  const [archivos, setArchivos] = useState<Partial<Record<CampoFoto, File>>>(
    {}
  );

  const [mostrarServicio, setMostrarServicio] = useState(false);

  const [servicioEditado, setServicioEditado] = useState<Servicio | null>(null);

  const [formServicio, setFormServicio] = useState(servicioVacio);

  async function comprobarAdministrador() {
    const { data: usuario, error: errorUsuario } =
      await supabase.auth.getUser();

    if (errorUsuario || !usuario.user) return false;

    const { data, error } = await supabase
      .from('administradores')
      .select('user_id')
      .eq('user_id', usuario.user.id)
      .maybeSingle();

    return !error && !!data;
  }

  useEffect(() => {
    let activo = true;

    async function verificar() {
      try {
        const autorizado = await comprobarAdministrador();

        if (activo) setSesion(autorizado);
      } catch {
        if (activo) setSesion(false);
      } finally {
        if (activo) setCargando(false);
      }
    }

    verificar();

    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    if (sesion) cargarDatos();
  }, [sesion]);

  async function cargarDatos() {
    setCargandoDatos(true);
    setErrorDatos('');

    try {
      const [p, pr, s] = await Promise.all([
        supabase
          .from('presupuestos')
          .select('*')
          .order('creado', { ascending: false }),

        supabase
          .from('proyectos')
          .select('*')
          .order('creado', { ascending: false }),

        supabase
          .from('servicios')
          .select('*')
          .order('titulo', { ascending: true }),
      ]);

      setPresupuestos(p.error ? [] : p.data || []);
      setServicios(s.error ? [] : s.data || []);

      if (!pr.error) {
        const lista: Proyecto[] = pr.data || [];

        setProyectos(lista);

        const rutas = Array.from(
          new Set(
            lista.flatMap((proyecto) =>
              camposFotos
                .map((c) => proyecto[c])
                .filter((ruta): ruta is string => !!ruta)
            )
          )
        );

        const urls: Record<string, string> = {};

        await Promise.all(
          rutas.map(async (ruta) => {
            const { data } = await supabase.storage
              .from('proyectos')
              .createSignedUrl(ruta, 3600);

            if (data) {
              urls[ruta] = data.signedUrl;
            }
          })
        );

        setFotos(urls);
      } else {
        setProyectos([]);
        setFotos({});
      }

      const errores = [
        p.error?.message,
        pr.error?.message,
        s.error?.message,
      ].filter(Boolean);

      if (errores.length) {
        setErrorDatos('Error al cargar datos: ' + errores.join(' | '));
      }
    } catch {
      setErrorDatos('Error de conexión.');
    } finally {
      setCargandoDatos(false);
    }
  }

  async function iniciarSesion(e: React.FormEvent) {
    e.preventDefault();

    setCargando(true);
    setMensaje('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMensaje('Correo o contraseña incorrectos.');
        return;
      }

      const autorizado = await comprobarAdministrador();

      if (!autorizado) {
        await supabase.auth.signOut();

        setSesion(false);
        setMensaje('No tienes permisos de administrador.');

        return;
      }

      setSesion(true);
      setPassword('');
    } catch {
      setSesion(false);
      setMensaje('Error de conexión.');
    } finally {
      setCargando(false);
    }
  }

  async function cerrarSesion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setErrorDatos('No se pudo cerrar la sesión.');
      return;
    }

    setSesion(false);
    setPassword('');
    setMensaje('');
    setPresupuestos([]);
    setProyectos([]);
    setServicios([]);
    setFotos({});
    setErrorDatos('');
    setAviso('');

    cerrarFormulario();
    cerrarServicio();

    setSeccion('Inicio');
  }

  async function cambiarEstado(id: string, estado: string) {
    if (guardando) return;

    setGuardando(true);
    setErrorDatos('');
    setAviso('');

    try {
      const { data, error } = await supabase
        .from('presupuestos')
        .update({ estado })
        .eq('id', id)
        .select('id')
        .single();

      if (error || !data) throw error;

      await cargarDatos();

      setAviso('Estado actualizado.');
    } catch {
      setErrorDatos('No se pudo actualizar el estado.');
    } finally {
      setGuardando(false);
    }
  }

  function nuevoProyecto() {
    setEditando(null);
    setForm(formularioVacio);
    setArchivos({});
    setErrorDatos('');
    setAviso('');
    setMostrarFormulario(true);
    setSeccion('Proyectos');
  }

  function editarProyecto(p: Proyecto) {
    setEditando(p);

    setForm({
      titulo: p.titulo,
      descripcion: p.descripcion || '',
      categoria: p.categoria || '',
      publicado: p.publicado,
    });

    setArchivos({});
    setErrorDatos('');
    setAviso('');
    setMostrarFormulario(true);
    setSeccion('Proyectos');
  }

  function cerrarFormulario() {
    setMostrarFormulario(false);
    setEditando(null);
    setForm(formularioVacio);
    setArchivos({});
  }

  function seleccionarFoto(tipo: CampoFoto, archivo?: File) {
    setErrorDatos('');

    if (!archivo) {
      setArchivos((anterior) => ({
        ...anterior,
        [tipo]: undefined,
      }));

      return;
    }

    const permitidos = ['image/jpeg', 'image/png', 'image/webp'];

    if (!permitidos.includes(archivo.type)) {
      setErrorDatos('Utiliza imágenes JPG, PNG o WEBP.');

      setArchivos((anterior) => ({
        ...anterior,
        [tipo]: undefined,
      }));

      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      setErrorDatos('La fotografía supera los 5 MB.');

      setArchivos((anterior) => ({
        ...anterior,
        [tipo]: undefined,
      }));

      return;
    }

    setArchivos((anterior) => ({
      ...anterior,
      [tipo]: archivo,
    }));
  }

  async function guardarProyecto(e: React.FormEvent) {
    e.preventDefault();

    if (guardando) return;

    if (!form.titulo.trim()) {
      setErrorDatos('Introduce un título.');
      return;
    }

    setGuardando(true);
    setErrorDatos('');
    setAviso('');

    const nuevasRutas: string[] = [];
    const antiguasRutas: string[] = [];

    let guardado = false;

    try {
      const id = editando?.id || crypto.randomUUID();

      const imagenes: Record<CampoFoto, string | null> = {
        imagen: editando?.imagen || null,
        imagen_antes: editando?.imagen_antes || null,
        imagen_despues: editando?.imagen_despues || null,
      };

      for (const tipo of camposFotos) {
        const archivo = archivos[tipo];

        if (!archivo) continue;

        const extension =
          archivo.type === 'image/png'
            ? 'png'
            : archivo.type === 'image/webp'
            ? 'webp'
            : 'jpg';

        const ruta = `${id}/${tipo}-` + `${crypto.randomUUID()}.${extension}`;

        const { error } = await supabase.storage
          .from('proyectos')
          .upload(ruta, archivo, {
            contentType: archivo.type,
            upsert: false,
          });

        if (error) throw error;

        nuevasRutas.push(ruta);

        const anterior = imagenes[tipo];

        if (anterior) {
          antiguasRutas.push(anterior);
        }

        imagenes[tipo] = ruta;
      }

      if (form.publicado && !imagenes.imagen) {
        throw new Error('FOTO_OBLIGATORIA');
      }

      const datos = {
        titulo: form.titulo.trim(),
        descripcion: form.descripcion.trim(),
        categoria: form.categoria.trim(),
        publicado: form.publicado,
        ...imagenes,
      };

      const resultado = editando
        ? await supabase
            .from('proyectos')
            .update(datos)
            .eq('id', id)
            .select('id')
            .single()
        : await supabase
            .from('proyectos')
            .insert({ id, ...datos })
            .select('id')
            .single();

      if (resultado.error || !resultado.data) {
        throw resultado.error || new Error('GUARDADO');
      }

      guardado = true;

      let avisoLimpieza = '';

      if (antiguasRutas.length) {
        const { error } = await supabase.storage
          .from('proyectos')
          .remove(antiguasRutas);

        if (error) {
          avisoLimpieza = ' Algunas fotos antiguas no pudieron eliminarse.';
        }
      }

      cerrarFormulario();

      await cargarDatos();

      setAviso('Proyecto guardado correctamente.' + avisoLimpieza);
    } catch (error) {
      let avisoLimpieza = '';

      if (!guardado && nuevasRutas.length) {
        const { error: limpieza } = await supabase.storage
          .from('proyectos')
          .remove(nuevasRutas);

        if (limpieza) {
          avisoLimpieza = ' No se pudieron limpiar algunas fotos.';
        }
      }

      setErrorDatos(
        (error instanceof Error && error.message === 'FOTO_OBLIGATORIA'
          ? 'Añade una fotografía principal antes de publicar.'
          : 'No se pudo guardar el proyecto.') + avisoLimpieza
      );
    } finally {
      setGuardando(false);
    }
  }

  async function cambiarPublicacion(p: Proyecto) {
    if (guardando) return;

    setErrorDatos('');
    setAviso('');

    if (!p.publicado && !p.imagen) {
      setErrorDatos('Añade primero una fotografía principal.');
      return;
    }

    setGuardando(true);

    try {
      const { data, error } = await supabase
        .from('proyectos')
        .update({ publicado: !p.publicado })
        .eq('id', p.id)
        .select('id')
        .single();

      if (error || !data) throw error;

      cerrarFormulario();

      await cargarDatos();

      setAviso(
        p.publicado ? 'Proyecto ocultado.' : 'Proyecto marcado como publicado.'
      );
    } catch {
      setErrorDatos('No se pudo cambiar la publicación.');
    } finally {
      setGuardando(false);
    }
  }

  async function eliminarProyecto(p: Proyecto) {
    if (guardando) return;

    if (
      !window.confirm(
        `¿Eliminar definitivamente "${p.titulo}" y sus fotografías?`
      )
    ) {
      return;
    }

    setGuardando(true);
    setErrorDatos('');
    setAviso('');

    try {
      const { data, error } = await supabase
        .from('proyectos')
        .delete()
        .eq('id', p.id)
        .select('id')
        .single();

      if (error || !data) throw error;

      const rutas = camposFotos
        .map((c) => p[c])
        .filter((ruta): ruta is string => !!ruta);

      let avisoLimpieza = '';

      if (rutas.length) {
        const { error } = await supabase.storage
          .from('proyectos')
          .remove(rutas);

        if (error) {
          avisoLimpieza = ' Algunas fotografías siguen en Storage.';
        }
      }

      cerrarFormulario();

      await cargarDatos();

      setAviso('Proyecto eliminado.' + avisoLimpieza);
    } catch {
      setErrorDatos('No se pudo eliminar el proyecto.');
    } finally {
      setGuardando(false);
    }
  }

  function abrirServicio(s?: Servicio) {
    setServicioEditado(s || null);

    setFormServicio(
      s
        ? {
            titulo: s.titulo,
            descripcion: s.descripcion || '',
            activo: s.activo,
          }
        : servicioVacio
    );

    setErrorDatos('');
    setAviso('');
    setMostrarServicio(true);
    setSeccion('Servicios');
  }

  function cerrarServicio() {
    setMostrarServicio(false);
    setServicioEditado(null);
    setFormServicio(servicioVacio);
  }

  async function guardarServicio(e: React.FormEvent) {
    e.preventDefault();

    if (guardando) return;

    if (!formServicio.titulo.trim()) {
      setErrorDatos('Introduce el título del servicio.');

      return;
    }

    setGuardando(true);
    setErrorDatos('');
    setAviso('');

    try {
      const datos = {
        titulo: formServicio.titulo.trim(),
        descripcion: formServicio.descripcion.trim(),
        activo: formServicio.activo,
      };

      const resultado = servicioEditado
        ? await supabase
            .from('servicios')
            .update(datos)
            .eq('id', servicioEditado.id)
            .select('id')
            .single()
        : await supabase
            .from('servicios')
            .insert({
              id: crypto.randomUUID(),
              ...datos,
            })
            .select('id')
            .single();

      if (resultado.error || !resultado.data) {
        throw resultado.error;
      }

      cerrarServicio();

      await cargarDatos();

      setAviso('Servicio guardado correctamente.');
    } catch (error: any) {
      setErrorDatos(
        'No se pudo guardar el servicio. ' + (error?.message || '')
      );
    } finally {
      setGuardando(false);
    }
  }

  async function modificarServicio(s: Servicio, borrar = false) {
    if (guardando) return;

    if (borrar && !window.confirm(`¿Eliminar definitivamente "${s.titulo}"?`)) {
      return;
    }

    setGuardando(true);
    setErrorDatos('');
    setAviso('');

    try {
      const resultado = borrar
        ? await supabase
            .from('servicios')
            .delete()
            .eq('id', s.id)
            .select('id')
            .single()
        : await supabase
            .from('servicios')
            .update({ activo: !s.activo })
            .eq('id', s.id)
            .select('id')
            .single();

      if (resultado.error || !resultado.data) {
        throw resultado.error;
      }

      cerrarServicio();

      await cargarDatos();

      setAviso(
        borrar
          ? 'Servicio eliminado.'
          : s.activo
          ? 'Servicio ocultado.'
          : 'Servicio activado.'
      );
    } catch (error: any) {
      setErrorDatos(
        'No se pudo modificar el servicio. ' + (error?.message || '')
      );
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) {
    return (
      <main className="min-h-screen bg-[#121212] text-white flex items-center justify-center">
        Cargando GARPISAN...
      </main>
    );
  }

  if (!sesion) {
    return (
      <main className="min-h-screen bg-[#121212] text-white flex items-center justify-center p-6">
        <div className="bg-[#202020] rounded-3xl p-8 w-full max-w-md">
          <div className="bg-[#F47721] text-black font-bold text-3xl w-16 h-16 rounded-2xl flex items-center justify-center mx-auto">
            G
          </div>

          <h1 className="text-3xl font-bold text-center mt-5">GARPISAN</h1>

          <p className="text-gray-400 text-center mb-8">
            Panel de administración
          </p>

          <form onSubmit={iniciarSesion} className="space-y-5">
            <label className="block">
              Correo electrónico
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={campo}
              />
            </label>

            <label className="block">
              Contraseña
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={campo}
              />
            </label>

            <button className={`${boton} w-full`}>Iniciar sesión</button>
          </form>

          <p role="status" className="text-center mt-5">
            {mensaje}
          </p>
        </div>
      </main>
    );
  }

  const opciones = [
    'Inicio',
    'Presupuestos',
    'Proyectos',
    'Fotografías',
    'Servicios',
    'Configuración',
  ];

  const totalFotos = proyectos.reduce(
    (total, p) => total + camposFotos.filter((c) => !!p[c]).length,
    0
  );

  return (
    <main className="min-h-screen bg-[#121212] text-white">
      <div className="flex flex-col md:flex-row min-h-screen">
        <aside className="bg-[#202020] md:w-64 p-6 shrink-0">
          <h1 className="text-2xl font-bold text-[#F47721]">GARPISAN</h1>

          <p className="text-gray-400 text-sm mt-2 mb-8">Administración</p>

          <nav className="space-y-2">
            {opciones.map((opcion) => (
              <button
                key={opcion}
                disabled={guardando}
                onClick={() => {
                  setSeccion(opcion);
                  setAviso('');
                  setErrorDatos('');
                }}
                className={`w-full text-left p-3 rounded-xl ${
                  seccion === opcion
                    ? 'bg-[#F47721] text-black font-bold'
                    : 'hover:bg-[#303030]'
                }`}
              >
                {opcion}
              </button>
            ))}
          </nav>

          <button
            onClick={cerrarSesion}
            disabled={guardando || cargandoDatos}
            className="mt-10 w-full border border-red-500 text-red-400 p-3 rounded-xl disabled:opacity-50"
          >
            Cerrar sesión
          </button>
        </aside>

        <section className="flex-1 min-w-0 p-6 md:p-10">
          <p className="text-[#F47721] text-sm">PANEL DE CONTROL</p>

          <h2 className="text-4xl font-bold mt-2 mb-6">{seccion}</h2>

          {errorDatos && (
            <p
              role="alert"
              className="bg-red-950 text-red-300 p-4 rounded-xl mb-5"
            >
              {errorDatos}
            </p>
          )}

          {aviso && (
            <p
              role="status"
              className="bg-green-950 text-green-300 p-4 rounded-xl mb-5"
            >
              {aviso}
            </p>
          )}

          {seccion === 'Inicio' && (
            <>
              <p className="text-gray-400 mb-8">
                Bienvenido al centro de gestión de GARPISAN.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {[
                  {
                    nombre: 'Presupuestos',
                    total: presupuestos.length,
                  },
                  {
                    nombre: 'Proyectos',
                    total: proyectos.length,
                  },
                  {
                    nombre: 'Fotografías',
                    total: totalFotos,
                  },
                  {
                    nombre: 'Servicios',
                    total: servicios.length,
                  },
                ].map((item) => (
                  <button
                    key={item.nombre}
                    onClick={() => setSeccion(item.nombre)}
                    className="bg-[#202020] border border-gray-800 rounded-2xl p-6 text-left"
                  >
                    <p className="text-gray-400">{item.nombre}</p>

                    <p className="text-3xl font-bold text-[#F47721] mt-3">
                      {cargandoDatos || errorDatos ? '—' : item.total}
                    </p>

                    <p className="text-sm mt-3">Gestionar →</p>
                  </button>
                ))}
              </div>

              <div className="bg-[#202020] rounded-2xl p-6 mt-8">
                <h3 className="text-xl font-bold">Actividad reciente</h3>

                {cargandoDatos ? (
                  <p className="mt-4">Cargando...</p>
                ) : presupuestos.length === 0 ? (
                  <p className="text-gray-400 mt-4">
                    No hay solicitudes disponibles.
                  </p>
                ) : (
                  presupuestos.slice(0, 5).map((p) => (
                    <div key={p.id} className="border-b border-gray-700 py-4">
                      <p className="font-bold">{p.nombre}</p>

                      <p className="text-gray-400 text-sm">
                        {p.servicio} · {p.estado}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {seccion === 'Presupuestos' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <p className="text-gray-400">Solicitudes de tus clientes.</p>

                <button
                  onClick={cargarDatos}
                  disabled={cargandoDatos || guardando}
                  className={boton}
                >
                  Actualizar
                </button>
              </div>

              {cargandoDatos ? (
                <p>Cargando presupuestos...</p>
              ) : presupuestos.length === 0 ? (
                <p>No hay presupuestos disponibles.</p>
              ) : (
                <div className="space-y-5">
                  {presupuestos.map((p) => (
                    <article
                      key={p.id}
                      className="bg-[#202020] border border-gray-800 rounded-2xl p-6"
                    >
                      <div className="flex flex-wrap justify-between gap-4">
                        <div>
                          <h3 className="text-xl font-bold">{p.nombre}</h3>

                          <p className="text-[#F47721] mt-1">{p.servicio}</p>
                        </div>

                        <select
                          aria-label="Estado del presupuesto"
                          disabled={guardando}
                          value={p.estado || ''}
                          onChange={(e) => cambiarEstado(p.id, e.target.value)}
                          className="bg-[#121212] border border-gray-700 rounded-xl p-3"
                        >
                          {![
                            'pendiente',
                            'contactado',
                            'aceptado',
                            'rechazado',
                          ].includes(p.estado) && (
                            <option value={p.estado || ''}>
                              {p.estado || 'Sin estado'}
                            </option>
                          )}

                          <option value="pendiente">Pendiente</option>

                          <option value="contactado">Contactado</option>

                          <option value="aceptado">Aceptado</option>

                          <option value="rechazado">Rechazado</option>
                        </select>
                      </div>

                      <div className="mt-5 space-y-2 text-gray-300 break-words">
                        <p>Correo: {p.email}</p>
                        <p>Teléfono: {p.telefono}</p>

                        <p>
                          Fecha:{' '}
                          {p.creado
                            ? new Date(p.creado).toLocaleString('es-ES')
                            : 'Sin fecha'}
                        </p>
                      </div>

                      <div className="bg-[#121212] rounded-xl p-4 mt-5">
                        <p className="text-gray-400 text-sm mb-2">
                          Mensaje del cliente
                        </p>

                        <p className="whitespace-pre-wrap break-words">
                          {p.mensaje}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {seccion === 'Proyectos' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <p className="text-gray-400">
                  Gestiona los trabajos de GARPISAN.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={cargarDatos}
                    disabled={guardando || cargandoDatos}
                    className={secundario}
                  >
                    Actualizar
                  </button>

                  <button
                    onClick={nuevoProyecto}
                    disabled={guardando}
                    className={boton}
                  >
                    + Nuevo proyecto
                  </button>
                </div>
              </div>

              {mostrarFormulario && (
                <form
                  onSubmit={guardarProyecto}
                  className="bg-[#202020] rounded-2xl p-6 mb-8"
                >
                  <h3 className="text-2xl font-bold mb-6">
                    {editando ? 'Editar proyecto' : 'Nuevo proyecto'}
                  </h3>

                  <fieldset disabled={guardando} className="space-y-5">
                    <label className="block">
                      Título
                      <input
                        required
                        maxLength={150}
                        value={form.titulo}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            titulo: e.target.value,
                          })
                        }
                        className={campo}
                        placeholder="Ej. Renovación de vivienda"
                      />
                    </label>

                    <label className="block">
                      Categoría
                      <select
                        value={form.categoria}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            categoria: e.target.value,
                          })
                        }
                        className={campo}
                      >
                        <option value="">Seleccionar categoría</option>

                        {[
                          'Interior',
                          'Exterior',
                          'Fachadas',
                          'Decoración',
                          'Yeso y escayola',
                          'Restauración',
                          'Otros',
                        ].map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      Descripción
                      <textarea
                        value={form.descripcion}
                        maxLength={4000}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            descripcion: e.target.value,
                          })
                        }
                        className={`${campo} min-h-[120px]`}
                        placeholder="Describe el trabajo realizado..."
                      />
                    </label>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                      {camposFotos.map((tipo) => {
                        const ruta = editando?.[tipo];

                        return (
                          <div
                            key={tipo}
                            className="bg-[#121212] border border-dashed border-gray-600 rounded-xl p-4"
                          >
                            <p className="font-bold text-[#F47721] mb-3">
                              {etiquetas[tipo]}
                            </p>

                            {ruta && fotos[ruta] && (
                              <img
                                src={fotos[ruta]}
                                alt={etiquetas[tipo]}
                                className="w-full h-36 object-cover rounded-xl mb-3"
                              />
                            )}

                            <input
                              type="file"
                              aria-label={etiquetas[tipo]}
                              accept="image/jpeg,image/png,image/webp"
                              onChange={(e) => {
                                const archivo = e.target.files?.[0];

                                seleccionarFoto(tipo, archivo);

                                if (
                                  archivo &&
                                  (archivo.size > 5 * 1024 * 1024 ||
                                    ![
                                      'image/jpeg',
                                      'image/png',
                                      'image/webp',
                                    ].includes(archivo.type))
                                ) {
                                  e.target.value = '';
                                }
                              }}
                              className="w-full text-sm"
                            />

                            <p className="text-gray-500 text-xs mt-3">
                              JPG, PNG o WEBP. Máximo 5 MB.
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={form.publicado}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            publicado: e.target.checked,
                          })
                        }
                        className="w-5 h-5 accent-[#F47721]"
                      />
                      Publicar proyecto
                    </label>

                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className={boton}>
                        {guardando ? 'Guardando...' : 'Guardar proyecto'}
                      </button>

                      <button
                        type="button"
                        onClick={cerrarFormulario}
                        className={secundario}
                      >
                        Cancelar
                      </button>
                    </div>
                  </fieldset>
                </form>
              )}

              {cargandoDatos ? (
                <p>Cargando proyectos...</p>
              ) : proyectos.length === 0 ? (
                <div className="bg-[#202020] rounded-2xl p-10 text-center">
                  <h3 className="text-xl font-bold">
                    Todavía no hay proyectos
                  </h3>

                  <p className="text-gray-400 mt-3">
                    Crea tu primer proyecto y añade fotografías.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {proyectos.map((p) => (
                    <article
                      key={p.id}
                      className="bg-[#202020] border border-gray-800 rounded-2xl overflow-hidden"
                    >
                      {p.imagen && fotos[p.imagen] ? (
                        <img
                          src={fotos[p.imagen]}
                          alt={p.titulo}
                          className="w-full h-56 object-cover"
                        />
                      ) : (
                        <div className="h-40 bg-[#181818] flex items-center justify-center text-gray-500">
                          Sin fotografía disponible
                        </div>
                      )}

                      <div className="p-5">
                        <span
                          className={`text-xs px-3 py-1 rounded-full ${
                            p.publicado
                              ? 'bg-green-900 text-green-300'
                              : 'bg-gray-700 text-gray-300'
                          }`}
                        >
                          {p.publicado ? 'Publicado' : 'Borrador'}
                        </span>

                        <h3 className="text-xl font-bold mt-4">{p.titulo}</h3>

                        <p className="text-[#F47721] mt-1">{p.categoria}</p>

                        <p className="text-gray-400 mt-3 whitespace-pre-wrap break-words">
                          {p.descripcion}
                        </p>

                        <div className="grid grid-cols-2 gap-3 mt-4">
                          {(['imagen_antes', 'imagen_despues'] as const).map(
                            (tipo) => {
                              const ruta = p[tipo];

                              return ruta && fotos[ruta] ? (
                                <div key={tipo}>
                                  <img
                                    src={fotos[ruta]}
                                    alt={etiquetas[tipo]}
                                    className="w-full h-28 object-cover rounded-lg"
                                  />

                                  <p className="text-xs text-gray-400 mt-1">
                                    {tipo === 'imagen_antes'
                                      ? 'Antes'
                                      : 'Después'}
                                  </p>
                                </div>
                              ) : null;
                            }
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2 mt-5">
                          <button
                            disabled={guardando}
                            onClick={() => editarProyecto(p)}
                            className={secundario}
                          >
                            Editar
                          </button>

                          <button
                            disabled={guardando}
                            onClick={() => cambiarPublicacion(p)}
                            className={boton}
                          >
                            {p.publicado ? 'Ocultar' : 'Publicar'}
                          </button>

                          <button
                            disabled={guardando}
                            onClick={() => eliminarProyecto(p)}
                            className={eliminar}
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {seccion === 'Fotografías' && (
            <>
              <div className="flex flex-wrap justify-between gap-4 mb-6">
                <p className="text-gray-400">
                  Fotografías de todos tus proyectos.
                </p>

                <button
                  onClick={nuevoProyecto}
                  disabled={guardando}
                  className={boton}
                >
                  + Añadir proyecto con fotos
                </button>
              </div>

              {totalFotos === 0 && (
                <p className="text-gray-400">Todavía no hay fotografías.</p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {proyectos.flatMap((p) =>
                  camposFotos.map((tipo) => {
                    const ruta = p[tipo];

                    if (!ruta || !fotos[ruta]) {
                      return null;
                    }

                    return (
                      <article
                        key={`${p.id}-${tipo}`}
                        className="bg-[#202020] rounded-xl overflow-hidden"
                      >
                        <img
                          src={fotos[ruta]}
                          alt={p.titulo}
                          className="w-full h-52 object-cover"
                        />

                        <div className="p-4">
                          <h3 className="font-bold">{p.titulo}</h3>

                          <p className="text-gray-400 text-sm">
                            {etiquetas[tipo]}
                          </p>

                          <button
                            onClick={() => editarProyecto(p)}
                            disabled={guardando}
                            className="text-[#F47721] mt-3"
                          >
                            Editar proyecto →
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </>
          )}

          {seccion === 'Servicios' && (
            <>
              <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <p className="text-gray-400">
                  Gestiona los servicios de GARPISAN.
                </p>

                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={cargarDatos}
                    disabled={guardando || cargandoDatos}
                    className={secundario}
                  >
                    Actualizar
                  </button>

                  <button
                    onClick={() => abrirServicio()}
                    disabled={guardando}
                    className={boton}
                  >
                    + Nuevo servicio
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-[#202020] rounded-2xl p-5">
                  <p className="text-gray-400">Total de servicios</p>

                  <p className="text-3xl font-bold text-[#F47721] mt-2">
                    {servicios.length}
                  </p>
                </div>

                <div className="bg-[#202020] rounded-2xl p-5">
                  <p className="text-gray-400">Servicios activos</p>

                  <p className="text-3xl font-bold text-green-400 mt-2">
                    {servicios.filter((s) => s.activo).length}
                  </p>
                </div>

                <div className="bg-[#202020] rounded-2xl p-5">
                  <p className="text-gray-400">Servicios ocultos</p>

                  <p className="text-3xl font-bold text-gray-400 mt-2">
                    {servicios.filter((s) => !s.activo).length}
                  </p>
                </div>
              </div>

              {mostrarServicio && (
                <form
                  onSubmit={guardarServicio}
                  className="bg-[#202020] rounded-2xl p-6 mb-8"
                >
                  <h3 className="text-2xl font-bold mb-6">
                    {servicioEditado ? 'Editar servicio' : 'Nuevo servicio'}
                  </h3>

                  <fieldset disabled={guardando} className="space-y-5">
                    <label className="block">
                      Título
                      <input
                        required
                        maxLength={150}
                        className={campo}
                        value={formServicio.titulo}
                        placeholder="Ej. Pintura interior"
                        onChange={(e) =>
                          setFormServicio({
                            ...formServicio,
                            titulo: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="block">
                      Descripción
                      <textarea
                        maxLength={4000}
                        className={`${campo} min-h-[120px]`}
                        value={formServicio.descripcion}
                        placeholder="Describe el servicio..."
                        onChange={(e) =>
                          setFormServicio({
                            ...formServicio,
                            descripcion: e.target.value,
                          })
                        }
                      />
                    </label>

                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="w-5 h-5 accent-[#F47721]"
                        checked={formServicio.activo}
                        onChange={(e) =>
                          setFormServicio({
                            ...formServicio,
                            activo: e.target.checked,
                          })
                        }
                      />
                      Servicio activo
                    </label>

                    <div className="flex flex-wrap gap-3">
                      <button type="submit" className={boton}>
                        {guardando ? 'Guardando...' : 'Guardar servicio'}
                      </button>

                      <button
                        type="button"
                        onClick={cerrarServicio}
                        className={secundario}
                      >
                        Cancelar
                      </button>
                    </div>
                  </fieldset>
                </form>
              )}

              {cargandoDatos ? (
                <p>Cargando servicios...</p>
              ) : servicios.length === 0 ? (
                <div className="bg-[#202020] rounded-2xl p-10 text-center">
                  <h3 className="text-xl font-bold">
                    No hay servicios disponibles
                  </h3>

                  <p className="text-gray-400 mt-3">
                    Añade tu primer servicio.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {servicios.map((s) => (
                    <article
                      key={s.id}
                      className="bg-[#202020] border border-gray-800 rounded-2xl p-6"
                    >
                      <span
                        className={`text-xs px-3 py-1 rounded-full ${
                          s.activo
                            ? 'bg-green-900 text-green-300'
                            : 'bg-gray-700 text-gray-300'
                        }`}
                      >
                        {s.activo ? 'Activo' : 'Oculto'}
                      </span>

                      <h3 className="text-xl font-bold mt-4">{s.titulo}</h3>

                      <p className="text-gray-400 mt-3 whitespace-pre-wrap break-words">
                        {s.descripcion}
                      </p>

                      <div className="flex flex-wrap gap-2 mt-5">
                        <button
                          disabled={guardando}
                          onClick={() => abrirServicio(s)}
                          className={secundario}
                        >
                          Editar
                        </button>

                        <button
                          disabled={guardando}
                          onClick={() => modificarServicio(s)}
                          className={boton}
                        >
                          {s.activo ? 'Ocultar' : 'Activar'}
                        </button>

                        <button
                          disabled={guardando}
                          onClick={() => modificarServicio(s, true)}
                          className={eliminar}
                        >
                          Eliminar
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {seccion === 'Configuración' && <ConfiguracionEmpresa />}
        </section>
      </div>
    </main>
  );
}

function ConfiguracionEmpresa() {
  const campos = [
    { clave: 'nombre', etiqueta: 'Nombre de la empresa', tipo: 'text' },
    { clave: 'telefono', etiqueta: 'Teléfono', tipo: 'tel' },
    {
      clave: 'whatsapp',
      etiqueta: 'WhatsApp con prefijo internacional',
      tipo: 'tel',
    },
    { clave: 'email', etiqueta: 'Correo electrónico', tipo: 'email' },
    { clave: 'zona', etiqueta: 'Zona de trabajo', tipo: 'text' },
    { clave: 'horario', etiqueta: 'Horario orientativo', tipo: 'text' },
    {
      clave: 'titulo_web',
      etiqueta: 'Título principal de la web',
      tipo: 'text',
    },
    {
      clave: 'descripcion_web',
      etiqueta: 'Descripción de la empresa',
      tipo: 'text',
    },
  ];

  const [datos, setDatos] = useState<Record<string, string>>({});
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [aviso, setAviso] = useState('');
  const [disponible, setDisponible] = useState(false);

  async function cargarConfiguracion() {
    setCargando(true);
    setError('');
    setAviso('');
    setDisponible(false);

    try {
      const { data, error } = await supabase
        .from('configuracion')
        .select('*')
        .eq('id', 1)
        .single();

      if (error || !data) {
        throw new Error('No se pudo cargar la configuración.');
      }

      setDatos({
        nombre: data.nombre || '',
        telefono: data.telefono || '',
        whatsapp: data.whatsapp || '',
        email: data.email || '',
        zona: data.zona || '',
        horario: data.horario || '',
        titulo_web: data.titulo_web || '',
        descripcion_web: data.descripcion_web || '',
      });

      setDisponible(true);
    } catch {
      setError('No se pudo cargar la configuración.');
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  async function guardarConfiguracion(e: React.FormEvent) {
    e.preventDefault();

    if (guardando || !disponible) return;

    setError('');
    setAviso('');

    if (!datos.nombre?.trim()) {
      setError('Introduce el nombre de la empresa.');
      return;
    }

    const whatsapp = (datos.whatsapp || '').replace(/[\s+()-]/g, '');

    if (!/^[1-9]\d{7,14}$/.test(whatsapp)) {
      setError('Introduce un WhatsApp válido con prefijo internacional.');
      return;
    }

    setGuardando(true);

    try {
      const cambios = {
        nombre: datos.nombre.trim(),
        telefono: datos.telefono.trim(),
        whatsapp,
        email: datos.email.trim(),
        zona: datos.zona.trim(),
        horario: datos.horario.trim(),
        titulo_web: datos.titulo_web.trim(),
        descripcion_web: datos.descripcion_web.trim(),
      };

      const { data, error } = await supabase
        .from('configuracion')
        .update(cambios)
        .eq('id', 1)
        .select('id')
        .single();

      if (error || !data) {
        throw new Error('No se pudieron guardar los cambios.');
      }

      setDatos(cambios);
      setAviso('Configuración guardada correctamente.');
    } catch {
      setError(
        'No se pudieron guardar los cambios. Revisa la conexión y los permisos.'
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#202020] border border-gray-800 rounded-2xl p-6">
        <p className="text-[#F47721] text-sm font-bold">AJUSTES GENERALES</p>

        <h3 className="text-2xl font-bold mt-2">Configuración de GARPISAN</h3>

        <p className="text-gray-400 mt-3">
          Gestiona los datos públicos de tu empresa.
        </p>
      </div>

      {error && (
        <p role="alert" className="bg-red-950 text-red-300 p-4 rounded-xl">
          {error}
        </p>
      )}

      {aviso && (
        <p role="status" className="bg-green-950 text-green-300 p-4 rounded-xl">
          ✓ {aviso}
        </p>
      )}

      {cargando ? (
        <p className="text-gray-400">Cargando configuración...</p>
      ) : !disponible ? (
        <button onClick={cargarConfiguracion} className={boton}>
          Volver a intentar
        </button>
      ) : (
        <form
          onSubmit={guardarConfiguracion}
          className="bg-[#202020] border border-gray-800 rounded-2xl p-6"
        >
          <fieldset disabled={guardando} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {campos.map((item) => (
                <label
                  key={item.clave}
                  className={`block ${
                    item.clave === 'titulo_web' ||
                    item.clave === 'descripcion_web'
                      ? 'lg:col-span-2'
                      : ''
                  }`}
                >
                  <span className="font-medium text-gray-300">
                    {item.etiqueta}
                  </span>

                  {item.clave === 'descripcion_web' ? (
                    <textarea
                      className={`${campo} min-h-[120px]`}
                      maxLength={1000}
                      value={datos[item.clave] || ''}
                      onChange={(e) =>
                        setDatos((anterior) => ({
                          ...anterior,
                          [item.clave]: e.target.value,
                        }))
                      }
                    />
                  ) : (
                    <input
                      type={item.tipo}
                      className={campo}
                      required={
                        item.clave === 'nombre' || item.clave === 'whatsapp'
                      }
                      maxLength={300}
                      value={datos[item.clave] || ''}
                      onChange={(e) =>
                        setDatos((anterior) => ({
                          ...anterior,
                          [item.clave]: e.target.value,
                        }))
                      }
                    />
                  )}
                </label>
              ))}
            </div>

            <div className="bg-[#121212] border border-gray-800 rounded-xl p-5">
              <p className="text-[#F47721] font-bold">Información pública</p>

              <p className="text-gray-400 text-sm mt-2">
                Estos datos están destinados a mostrarse en la página web de
                GARPISAN. No introduzcas contraseñas ni información privada.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" className={boton}>
                {guardando ? 'Guardando cambios...' : 'Guardar cambios'}
              </button>

              <button
                type="button"
                onClick={cargarConfiguracion}
                className={secundario}
              >
                Recargar datos
              </button>
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
