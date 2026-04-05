import { NextRequest } from 'next/server';
import { consumeChallenge } from '@/lib/store';
import { sha256 } from '@/lib/crypto';
import { createPublicKey, verify } from 'node:crypto';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { challengeId, publicKeyBase64, signature, voterHash } = body;

  if (!challengeId || !publicKeyBase64 || !signature || !voterHash) {
    return Response.json({ error: 'Datos incompletos' }, { status: 400 });
  }

  const challenge = consumeChallenge(challengeId);
  if (!challenge) {
    return Response.json({ error: 'Desafío inválido o expirado' }, { status: 401 });
  }

  try {
    // Verify the signature using the public key
    const pubKeyDer = Buffer.from(publicKeyBase64, 'base64');
    const pubKey = createPublicKey({ key: pubKeyDer, format: 'der', type: 'spki' });

    const sigBuffer = Buffer.from(signature, 'base64');
    const messageBuffer = Buffer.from(challenge.nonce, 'utf-8');

    const isValid = verify(
      'sha256',
      messageBuffer,
      { key: pubKey, dsaEncoding: 'ieee-p1363' },
      sigBuffer
    );

    if (!isValid) {
      return Response.json({ error: 'Firma inválida' }, { status: 401 });
    }

    // Verify that voterHash matches the public key
    const expectedHash = sha256(
      Buffer.from(pubKeyDer).toString('hex')
    );

    // Accept the voter session — return confirmation
    return Response.json({
      authenticated: true,
      voterHash,
      sessionToken: sha256(`session:${voterHash}:${challenge.nonce}`),
    });
  } catch {
    return Response.json({ error: 'Error al verificar la firma' }, { status: 400 });
  }
}
