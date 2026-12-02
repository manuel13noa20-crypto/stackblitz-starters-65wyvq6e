import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    ok: true,
    mensaje: 'Servidor de GARPISAN funcionando',
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const token = body.token;
    const secret = process.env.TURNSTILE_SECRET_KEY;

    if (!secret) {
      return NextResponse.json(
        { ok: false, mensaje: 'Configuración no disponible' },
        { status: 503 }
      );
    }

    if (!token || typeof token !== 'string') {
      return NextResponse.json(
        { ok: false, mensaje: 'Completa la verificación' },
        { status: 400 }
      );
    }

    const respuesta = await fetch(
      'https://challenges.cloudflare.com/turnstile/v0/siteverify',
      {
        method: 'POST',
        body: new URLSearchParams({
          secret: secret,
          response: token,
        }),
      }
    );

    const resultado = await respuesta.json();

    if (!respuesta.ok || !resultado.success) {
      return NextResponse.json(
        { ok: false, mensaje: 'Verificación incorrecta' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      mensaje: 'Verificación correcta',
    });
  } catch {
    return NextResponse.json(
      { ok: false, mensaje: 'Error en la verificación' },
      { status: 500 }
    );
  }
}
