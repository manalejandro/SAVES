import { NextRequest } from 'next/server';
import { findByCommitment } from '@/lib/blockchain';
import { generateCommitment } from '@/lib/crypto';
import type { VerifyResult } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { pollId, choiceId, blindingFactor } = body;

  if (!pollId || !choiceId || !blindingFactor) {
    return Response.json({ valid: false, message: 'Datos incompletos' } satisfies VerifyResult);
  }

  const commitment = generateCommitment(pollId, choiceId, blindingFactor);
  const found = findByCommitment(commitment);

  if (!found) {
    const result: VerifyResult = {
      valid: false,
      message: 'Compromiso no encontrado en la cadena. Verifica los datos del recibo.',
    };
    return Response.json(result);
  }

  const result: VerifyResult = {
    valid: true,
    blockIndex: found.block.index,
    blockHash: found.block.hash as unknown as number,
    txId: found.tx.txId,
    timestamp: found.tx.timestamp,
    pollId: found.tx.pollId,
    message: `Voto verificado en el bloque #${found.block.index}`,
  };

  return Response.json(result);
}
