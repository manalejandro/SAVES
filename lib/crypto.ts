import { createHash, randomBytes } from 'node:crypto';
import type { Block } from './types';

export function sha256(data: string): string {
  return createHash('sha256').update(data, 'utf8').digest('hex');
}

export function generateNullifier(voterHash: string, pollId: string): string {
  return sha256(`nullifier:${voterHash}:${pollId}`);
}

export function generateCommitment(pollId: string, choiceId: string, r: string): string {
  return sha256(`commitment:${pollId}:${choiceId}:${r}`);
}

export function generateTxId(): string {
  return randomBytes(16).toString('hex');
}

export function generateChallengeNonce(): string {
  return randomBytes(32).toString('hex');
}

export function generateId(): string {
  return randomBytes(12).toString('hex');
}

export function computeMerkleRoot(items: string[]): string {
  if (items.length === 0) return sha256('empty_block');
  if (items.length === 1) return sha256(items[0]);

  let layer = [...items];
  while (layer.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < layer.length; i += 2) {
      const left = layer[i];
      const right = layer[i + 1] ?? left;
      next.push(sha256(left + right));
    }
    layer = next;
  }
  return layer[0];
}

export function computeBlockHash(
  block: Omit<Block, 'hash'>
): string {
  const data = JSON.stringify({
    index: block.index,
    timestamp: block.timestamp,
    previousHash: block.previousHash,
    merkleRoot: block.merkleRoot,
    nonce: block.nonce,
  });
  return sha256(data);
}
