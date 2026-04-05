import { NextRequest } from 'next/server';
import { getPoll, recordVote } from '@/lib/store';
import { addTransaction, nullifierExists } from '@/lib/blockchain';
import { generateNullifier, generateCommitment, sha256 } from '@/lib/crypto';
import type { VoteReceipt } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { pollId, choiceId, voterHash, blindingFactor } = body;

  if (!pollId || !choiceId || !voterHash || !blindingFactor) {
    return Response.json({ error: 'Datos incompletos' }, { status: 400 });
  }

  // Validate inputs (no arbitrary code execution — just hex validation)
  const hexRe = /^[0-9a-f]{16,128}$/i;
  if (!hexRe.test(voterHash)) {
    return Response.json({ error: 'voterHash inválido' }, { status: 400 });
  }

  const poll = getPoll(pollId);
  if (!poll) return Response.json({ error: 'Encuesta no encontrada' }, { status: 404 });
  if (poll.status !== 'active') {
    return Response.json({ error: 'La encuesta está cerrada' }, { status: 400 });
  }
  if (poll.endsAt < Date.now()) {
    return Response.json({ error: 'La votación ha expirado' }, { status: 400 });
  }

  const option = poll.options.find((o) => o.id === choiceId);
  if (!option) return Response.json({ error: 'Opción no válida' }, { status: 400 });

  const nullifier = generateNullifier(voterHash, pollId);
  const commitment = generateCommitment(pollId, choiceId, blindingFactor);

  // Check double voting
  if (nullifierExists(nullifier)) {
    return Response.json({ error: 'Ya has votado en esta encuesta' }, { status: 409 });
  }

  // Add to blockchain
  const { block, txId } = addTransaction({
    type: 'VOTE',
    pollId,
    nullifier,
    commitment,
  });

  // Update poll vote counts
  recordVote(pollId, choiceId, nullifier);

  const receipt: VoteReceipt = {
    txId,
    blockIndex: block.index,
    blockHash: block.hash,
    pollId,
    pollTitle: poll.title,
    commitment,
    nullifier,
    timestamp: block.timestamp,
    verificationData: {
      choiceId,
      blindingFactor,
    },
  };

  return Response.json(receipt, { status: 201 });
}
