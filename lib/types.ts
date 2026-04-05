export type PollStatus = 'active' | 'closed';

export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  options: PollOption[];
  status: PollStatus;
  createdAt: number;
  endsAt: number;
  totalVotes: number;
  category: string;
  blockHash?: string;
}

export type TransactionType = 'POLL_CREATE' | 'VOTE' | 'POLL_CLOSE';

export interface Transaction {
  txId: string;
  type: TransactionType;
  pollId: string;
  nullifier?: string;
  commitment?: string;
  timestamp: number;
}

export interface Block {
  index: number;
  timestamp: number;
  previousHash: string;
  hash: string;
  transactions: Transaction[];
  merkleRoot: string;
  nonce: number;
}

export interface VoteReceipt {
  txId: string;
  blockIndex: number;
  blockHash: string;
  pollId: string;
  pollTitle: string;
  commitment: string;
  nullifier: string;
  timestamp: number;
  verificationData: {
    choiceId: string;
    blindingFactor: string;
  };
}

export interface AuthChallenge {
  challengeId: string;
  nonce: string;
  expiresAt: number;
}

export interface VerifyResult {
  valid: boolean;
  blockIndex?: number;
  blockHash?: number;
  txId?: string;
  timestamp?: number;
  pollId?: string;
  message: string;
}

export interface BlockchainStats {
  totalBlocks: number;
  totalVotes: number;
  totalPolls: number;
  isValid: boolean;
  lastBlockHash: string;
  lastBlockTime: number;
}
