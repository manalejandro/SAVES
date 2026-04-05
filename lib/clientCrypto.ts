/**
 * Client-side cryptographic utilities using Web Crypto API.
 * These functions mirror the server-side crypto.ts but run in the browser.
 */

async function digest(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoder.encode(data));
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function sha256Client(data: string): Promise<string> {
  return digest(data);
}

export async function computeCommitment(
  pollId: string,
  choiceId: string,
  r: string
): Promise<string> {
  return digest(`commitment:${pollId}:${choiceId}:${r}`);
}

export async function computeNullifier(
  voterHash: string,
  pollId: string
): Promise<string> {
  return digest(`nullifier:${voterHash}:${pollId}`);
}

export async function computeVoterHash(publicKeyRaw: ArrayBuffer): Promise<string> {
  const buffer = await globalThis.crypto.subtle.digest('SHA-256', publicKeyRaw);
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateBlindingFactor(): string {
  const bytes = new Uint8Array(24);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

const IDB_NAME = 'saves_voter_store';
const IDB_STORE = 'keypairs';
const KEY_ID = 'voter_keypair';

async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      (e.target as IDBOpenDBRequest).result.createObjectStore(IDB_STORE);
    };
    req.onsuccess = (e) => resolve((e.target as IDBOpenDBRequest).result);
    req.onerror = () => reject(req.error);
  });
}

export async function getOrCreateKeypair(): Promise<{
  publicKey: CryptoKey;
  privateKey: CryptoKey;
  fingerprint: string;
}> {
  const db = await openDB();

  const existing = await new Promise<CryptoKeyPair | undefined>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(KEY_ID);
    req.onsuccess = () => resolve(req.result as CryptoKeyPair | undefined);
    req.onerror = () => reject(req.error);
  });

  if (existing) {
    const exported = await globalThis.crypto.subtle.exportKey('spki', existing.publicKey);
    const fingerprint = await computeVoterHash(exported);
    return { publicKey: existing.publicKey, privateKey: existing.privateKey, fingerprint };
  }

  const keypair = await globalThis.crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign', 'verify']
  );

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    const req = tx.objectStore(IDB_STORE).put(keypair, KEY_ID);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });

  const exported = await globalThis.crypto.subtle.exportKey('spki', keypair.publicKey);
  const fingerprint = await computeVoterHash(exported);
  return { publicKey: keypair.publicKey, privateKey: keypair.privateKey, fingerprint };
}

export async function signChallenge(
  privateKey: CryptoKey,
  nonce: string
): Promise<string> {
  const encoder = new TextEncoder();
  const sigBuffer = await globalThis.crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    encoder.encode(nonce)
  );
  return btoa(String.fromCharCode(...new Uint8Array(sigBuffer)));
}

export async function exportPublicKeyBase64(publicKey: CryptoKey): Promise<string> {
  const spki = await globalThis.crypto.subtle.exportKey('spki', publicKey);
  return btoa(String.fromCharCode(...new Uint8Array(spki)));
}
