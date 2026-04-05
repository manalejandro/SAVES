import { getPoll } from '@/lib/store';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const poll = getPoll(id);
  if (!poll) return Response.json({ error: 'Encuesta no encontrada' }, { status: 404 });
  return Response.json(poll);
}
