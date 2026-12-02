'use client';

import { useState } from 'react';
import { supabase } from '../../supabase';

export default function Prueba() {
  const [mensaje, setMensaje] = useState('');

  async function comprobar() {
    const { error } = await supabase
      .from('servicios')
      .select('titulo')
      .limit(1);

    setMensaje(
      error ? 'Error: ' + error.message : 'Supabase conectado correctamente'
    );
  }

  return (
    <main className="min-h-screen bg-[#121212] text-white p-10">
      <h1 className="text-3xl font-bold text-[#F47721]">
        GARPISAN - Prueba de conexión
      </h1>

      <button
        onClick={comprobar}
        className="mt-8 bg-[#F47721] text-black p-4 rounded-xl"
      >
        Comprobar conexión
      </button>

      <p className="mt-6">{mensaje}</p>
    </main>
  );
}
