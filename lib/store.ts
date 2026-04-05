import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type { Block, Poll, AuthChallenge, Transaction } from './types';
import {
  sha256,
  generateId,
  generateCommitment,
  generateNullifier,
  computeBlockHash,
  computeMerkleRoot,
  generateTxId,
} from './crypto';

const DATA_DIR = path.join(process.cwd(), 'data');
const POLLS_FILE = path.join(DATA_DIR, 'polls.json');
const NULLIFIERS_FILE = path.join(DATA_DIR, 'nullifiers.json');
const CHALLENGES_FILE = path.join(DATA_DIR, 'challenges.json');
const CHAIN_FILE = path.join(DATA_DIR, 'blockchain.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readJSON<T>(file: string, fallback: T): T {
  try {
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf-8')) as T;
  } catch {
    /* ignore */
  }
  return fallback;
}

function writeJSON(file: string, data: unknown) {
  ensureDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// ─── Init guard ───────────────────────────────────────────────────────────────

let initialized = false;

function initIfNeeded() {
  if (initialized) return;
  initialized = true;
  if (fs.existsSync(POLLS_FILE)) return;
  seedData();
}

// ─── Polls ────────────────────────────────────────────────────────────────────

export function getPolls(): Poll[] {
  initIfNeeded();
  return readJSON<Poll[]>(POLLS_FILE, []);
}

export function getPoll(id: string): Poll | null {
  return getPolls().find((p) => p.id === id) ?? null;
}

export function createPoll(data: {
  title: string;
  description: string;
  options: string[];
  endsAt: number;
  category: string;
}): Poll {
  const polls = getPolls();
  const poll: Poll = {
    id: generateId(),
    title: data.title,
    description: data.description,
    options: data.options.map((text) => ({ id: generateId(), text, voteCount: 0 })),
    status: 'active',
    createdAt: Date.now(),
    endsAt: data.endsAt,
    totalVotes: 0,
    category: data.category,
  };
  polls.push(poll);
  writeJSON(POLLS_FILE, polls);
  return poll;
}

export function recordVote(
  pollId: string,
  choiceId: string,
  nullifier: string
): boolean {
  const polls = getPolls();
  const poll = polls.find((p) => p.id === pollId);
  if (!poll || poll.status !== 'active') return false;
  const option = poll.options.find((o) => o.id === choiceId);
  if (!option) return false;

  option.voteCount += 1;
  poll.totalVotes += 1;
  writeJSON(POLLS_FILE, polls);

  const nullifiers = readJSON<string[]>(NULLIFIERS_FILE, []);
  nullifiers.push(nullifier);
  writeJSON(NULLIFIERS_FILE, nullifiers);
  return true;
}

// ─── Challenges ───────────────────────────────────────────────────────────────

export function createChallenge(): AuthChallenge {
  const challenges = readJSON<AuthChallenge[]>(CHALLENGES_FILE, []);
  const bytes = Array.from({ length: 32 }, () => Math.floor(Math.random() * 256));
  const challenge: AuthChallenge = {
    challengeId: generateId(),
    nonce: Buffer.from(bytes).toString('hex'),
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
  challenges.push(challenge);
  writeJSON(CHALLENGES_FILE, challenges.slice(-100));
  return challenge;
}

export function consumeChallenge(challengeId: string): AuthChallenge | null {
  const challenges = readJSON<AuthChallenge[]>(CHALLENGES_FILE, []);
  const idx = challenges.findIndex(
    (c) => c.challengeId === challengeId && c.expiresAt > Date.now()
  );
  if (idx === -1) return null;
  const [ch] = challenges.splice(idx, 1);
  writeJSON(CHALLENGES_FILE, challenges);
  return ch;
}

// ─── Seed helpers ─────────────────────────────────────────────────────────────

function appendBlock(
  chain: Block[],
  txData: Omit<Transaction, 'txId' | 'timestamp'>,
  ts: number
): { chain: Block[]; block: Block } {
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
  return { chain: [...chain, block], block };
}

function weightedChoice(options: string[], weights: number[]): string {
  const total = weights.reduce((a, b) => a + b, 0);
  let rnd = Math.random() * total;
  for (let i = 0; i < options.length; i++) {
    rnd -= weights[i];
    if (rnd <= 0) return options[i];
  }
  return options[options.length - 1];
}

// ─── Seed data ────────────────────────────────────────────────────────────────

function seedData() {
  ensureDir();

  const now = Date.now();
  const DAY = 86_400_000;

  const polls: Poll[] = [
    {
      id: 'poll_jornada',
      title: '¿Apoya la reducción de la jornada laboral máxima a 37,5 horas semanales?',
      description:
        'La propuesta plantea reducir la jornada laboral máxima legal sin reducción salarial, con un período de adaptación de 2 años para las empresas.',
      options: [
        { id: 'jornada_favor', text: 'A favor', voteCount: 0 },
        { id: 'jornada_contra', text: 'En contra', voteCount: 0 },
        { id: 'jornada_abst', text: 'Me abstengo', voteCount: 0 },
      ],
      status: 'active',
      createdAt: now - 7 * DAY,
      endsAt: now + 14 * DAY,
      totalVotes: 0,
      category: 'Laboral',
    },
    {
      id: 'poll_voto_e',
      title: '¿Debería implementarse el voto electrónico en todas las elecciones generales?',
      description:
        'El debate sobre modernizar el sistema electoral mediante el voto electrónico con autenticación por DNIe y medidas de seguridad criptográficas.',
      options: [
        { id: 've_si_total', text: 'Sí, de forma completa', voteCount: 0 },
        { id: 've_si_gradual', text: 'Sí, de forma gradual', voteCount: 0 },
        { id: 've_no', text: 'No, mantener el voto en papel', voteCount: 0 },
        { id: 've_info', text: 'Necesito más información', voteCount: 0 },
      ],
      status: 'active',
      createdAt: now - 5 * DAY,
      endsAt: now + 10 * DAY,
      totalVotes: 0,
      category: 'Democracia',
    },
    {
      id: 'poll_ia',
      title: '¿Está de acuerdo con la regulación estricta de la IA en el sector público?',
      description:
        'La propuesta incluye auditorías obligatorias, prohibición de sistemas de vigilancia masiva y creación de un organismo supervisor independiente.',
      options: [
        { id: 'ia_favor', text: 'Totalmente de acuerdo', voteCount: 0 },
        { id: 'ia_parcial', text: 'Parcialmente de acuerdo', voteCount: 0 },
        { id: 'ia_contra', text: 'En desacuerdo', voteCount: 0 },
      ],
      status: 'active',
      createdAt: now - 3 * DAY,
      endsAt: now + 20 * DAY,
      totalVotes: 0,
      category: 'Tecnología',
    },
    {
      id: 'poll_vivienda',
      title: '¿Apoya las medidas de la nueva Ley de Vivienda para limitar los alquileres?',
      description:
        'La ley establece zonas de mercado tensionado donde los propietarios deben justificar subidas superiores al IPC.',
      options: [
        { id: 'vivienda_favor', text: 'De acuerdo', voteCount: 0 },
        { id: 'vivienda_parcial', text: 'Parcialmente de acuerdo', voteCount: 0 },
        { id: 'vivienda_contra', text: 'En desacuerdo', voteCount: 0 },
      ],
      status: 'closed',
      createdAt: now - 45 * DAY,
      endsAt: now - 10 * DAY,
      totalVotes: 0,
      category: 'Vivienda',
    },
  ];

  const pollStartTimes: Record<string, number> = {
    poll_jornada: now - 7 * DAY,
    poll_voto_e: now - 5 * DAY,
    poll_ia: now - 3 * DAY,
    poll_vivienda: now - 45 * DAY,
  };

  const voteWeights: Record<string, number[]> = {
    poll_jornada: [0.58, 0.31, 0.11],
    poll_voto_e: [0.33, 0.40, 0.19, 0.08],
    poll_ia: [0.45, 0.37, 0.18],
    poll_vivienda: [0.38, 0.34, 0.28],
  };

  // Genesis block
  const genesisBase = {
    index: 0,
    timestamp: now - 60 * DAY,
    previousHash: '0'.repeat(64),
    transactions: [] as Transaction[],
    merkleRoot: computeMerkleRoot([]),
    nonce: 42,
  };
  let chain: Block[] = [{ ...genesisBase, hash: computeBlockHash(genesisBase) }];

  // Poll creation blocks
  for (const poll of polls) {
    const ts = pollStartTimes[poll.id] ?? now - 7 * DAY;
    const result = appendBlock(chain, { type: 'POLL_CREATE', pollId: poll.id }, ts);
    chain = result.chain;
    poll.blockHash = result.block.hash;
  }

  // Close poll_vivienda
  const closeResult = appendBlock(
    chain,
    { type: 'POLL_CLOSE', pollId: 'poll_vivienda' },
    now - 10 * DAY
  );
  chain = closeResult.chain;

  // Generate seed votes
  const nullifiers: string[] = [];
  const voterCount = 72;

  for (let i = 0; i < voterCount; i++) {
    const voterKey = `seed_voter_${String(i).padStart(3, '0')}`;
    const voterHash = sha256(`voter:${voterKey}`);

    for (const poll of polls) {
      const w = voteWeights[poll.id] ?? poll.options.map(() => 1 / poll.options.length);
      const choiceId = weightedChoice(poll.options.map((o) => o.id), w);
      const r = `seed_r_${voterKey}_${poll.id}`;
      const nullifier = generateNullifier(voterHash, poll.id);
      const commitment = generateCommitment(poll.id, choiceId, r);

      const baseTime = pollStartTimes[poll.id] ?? now - 7 * DAY;
      const ts = baseTime + Math.floor(Math.random() * Math.max(1, now - baseTime));

      const result = appendBlock(chain, { type: 'VOTE', pollId: poll.id, nullifier, commitment }, ts);
      chain = result.chain;
      nullifiers.push(nullifier);

      const opt = poll.options.find((o) => o.id === choiceId);
      if (opt) {
        opt.voteCount += 1;
        poll.totalVotes += 1;
      }
    }
  }

  writeJSON(POLLS_FILE, polls);
  writeJSON(CHAIN_FILE, chain);
  writeJSON(NULLIFIERS_FILE, nullifiers);
}
