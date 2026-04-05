import { createChallenge } from '@/lib/store';

export async function GET() {
  const challenge = createChallenge();
  return Response.json(challenge);
}
