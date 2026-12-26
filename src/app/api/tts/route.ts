import { NextResponse } from 'next/server';
import { z } from 'zod';
export async function POST(request: Request) {
  if (!process.env.TTS_ENDPOINT)
    return NextResponse.json({ error: 'TTS não configurado' }, { status: 503 });
  try {
    const { text } = z.object({ text: z.string().min(1).max(2000) }).parse(await request.json());
    const response = await fetch(process.env.TTS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: 'es-MX' }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/'))
      throw new Error();
    return new Response(await response.arrayBuffer(), {
      headers: {
        'Content-Type': response.headers.get('content-type')!,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Síntese indisponível' }, { status: 502 });
  }
}
