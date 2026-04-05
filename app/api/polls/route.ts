import { NextRequest } from 'next/server';
import { getPolls, createPoll } from '@/lib/store';

export async function GET() {
  const polls = getPolls();
  return Response.json(polls);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { title, description, options, endsAt, category } = body;

  if (!title || !options || options.length < 2 || !endsAt) {
    return Response.json({ error: 'Datos incompletos' }, { status: 400 });
  }

  if (options.length > 8) {
    return Response.json({ error: 'Máximo 8 opciones' }, { status: 400 });
  }

  const cleanOptions = (options as string[]).map((o: string) => o.trim()).filter(Boolean);
  if (cleanOptions.length < 2) {
    return Response.json({ error: 'Al menos 2 opciones válidas' }, { status: 400 });
  }

  const poll = createPoll({
    title: String(title).slice(0, 300),
    description: String(description ?? '').slice(0, 1000),
    options: cleanOptions,
    endsAt: Number(endsAt),
    category: String(category ?? 'General').slice(0, 50),
  });

  return Response.json(poll, { status: 201 });
}
