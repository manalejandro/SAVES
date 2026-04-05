import fs from 'node:fs';
import path from 'node:path';
import type { Block, Transaction } from './types';
import {
  computeBlockHash,
  computeMerkleRoot,
  generateTxId,
} from './crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const CHAIN_FILE = path.join(DATA_DIR, 'blockchain.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadChain(): Block[] {
  ensureDir();
  if (!fs.existsSync(CHAIN_FILE)) {
    const genesis = makeGenesisBlock();
    fs.writeFileSync(CHAIN_FILE, JSON.stringify([genesis], null, 2));
    return [genesis];
  }
  return JSON.parse(fs.readFileSync(CHAIN_FILE, 'utf-8')) as Block[];
}

function saveChain(chain: Block[]) {
  ensureDir();
  fs.writeFileSync(CHAIN_FILE, JSON.stringify(chain, null, 2));
}

function makeGenesisBlock(): Block {
  const base = {
    index: 0,
    timestamp: 1743033600000, // 2025-03-27T00:00:00Z
    previousHash: '0'.repeat(64),
    transactions: [] as Transaction[],
    merkleRoot: computeMerkleRoot([]),
    nonce: 42,
  };
  return { ...base, hash: computeBlockHash(base) };
}

export function getChain(): Block[] {
  return loadChain();
}

export function getLastBlock(): Block {
  const chain = loadChain();
  return chain[chain.length - 1];
}

export function addTransaction(
  txData: Omit<Transaction, 'txId' | 'timestamp'>
): { block: Block; txId: string } {
  const chain = loadChain();
  const last = chain[chain.length - 1];

  const tx: Transaction = {
    ...txData,
    txId: generateTxId(),
    timestamp: Date.now(),
  };

  const blockBase = {
    index: last.index + 1,
    timestamp: Date.now(),
    previousHash: last.hash,
    transactions: [tx],
    merkleRoot: computeMerkleRoot([tx.txId]),
    nonce: 0,
  };

  const block: Block = { ...blockBase, hash: computeBlockHash(blockBase) };
  chain.push(block);
  saveChain(chain);

  return { block, txId: tx.txId };
}

export function addTransactionToChain(
  chain: Block[],
  txData: Omit<Transaction, 'txId' | 'timestamp'>,
  ts: number
): { chain: Block[]; block: Block; txId: string } {
  const last = chain[chain.length - 1];
  const tx: Transaction = { ...txData, txId: generateTxId(), timestamp: ts };
  const base = {
    index: last.index + 1,
    timestamp: ts,
    previousHash: last.hash,
    transactions: [tx],
    merkleRoot: computeMerkleRoot([tx.txId]),
    nonce: 0,
  };
  const block: Block = { ...base, hash: computeBlockHash(base) };
  return { chain: [...chain, block], block, txId: tx.txId };
}

export function isChainValid(chain: Block[]): boolean {
  for (let i = 1; i < chain.length; i++) {
    const b = chain[i];
    const prev = chain[i - 1];
    if (b.previousHash !== prev.hash) return false;
    const { hash: _hash, ...rest } = b;
    const expected = computeBlockHash(rest);
    if (b.hash !== expected) return false;
  }
  return true;
}

export function findByCommitment(
  commitment: string
): { block: Block; tx: Transaction } | null {
  const chain = loadChain();
  for (const block of chain) {
    for (const tx of block.transactions) {
      if (tx.commitment === commitment) return { block, tx };
    }
  }
  return null;
}

export function nullifierExists(nullifier: string): boolean {
  const chain = loadChain();
  for (const block of chain) {
    for (const tx of block.transactions) {
      if (tx.nullifier === nullifier) return true;
    }
  }
  return false;
}

export function getStats() {
  const chain = loadChain();
  const totalVotes = chain.reduce(
    (acc, b) => acc + b.transactions.filter((t) => t.type === 'VOTE').length,
    0
  );
  const totalPolls = chain.reduce(
    (acc, b) =>
      acc + b.transactions.filter((t) => t.type === 'POLL_CREATE').length,
    0
  );
  return {
    totalBlocks: chain.length,
    totalVotes,
    totalPolls,
    isValid: isChainValid(chain),
    lastBlockHash: chain[chain.length - 1].hash,
    lastBlockTime: chain[chain.length - 1].timestamp,
  };
}
