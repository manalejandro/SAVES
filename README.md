# SAVES · Sistema Anónimo de Voto Electrónico Seguro

**SAVES** es una plataforma de votación electrónica anónima y verificable que combina criptografía de clave pública, compromisos criptográficos y blockchain para garantizar:

- ✅ **Anonimato total** del votante — el servidor nunca conoce tu identidad ni tu voto
- 🔗 **Verificabilidad pública** — cualquier voto puede verificarse sin revelar quién lo emitió
- 🔒 **Autenticación segura** — compatible con DNIe y certificados FNMT via Web Crypto API
- ⛓️ **Inmutabilidad** — los votos se registran en una blockchain con árboles de Merkle

![SAVES](picture.png)

---

## 📐 Protocolo criptográfico

### 1. Autenticación anónima

```
Voter → keypair ECDSA P-256 (guardado en IndexedDB, no exportable)
Voter → voterHash = SHA256(publicKey_spki_hex)
Voter → GET /api/auth/challenge  →  { challengeId, nonce }
Voter → signature = ECDSA.sign(nonce, privateKey)
Voter → POST /api/auth/verify { challengeId, publicKeyBase64, signature }
Server → verifica firma ECDSA → devuelve sessionToken
```

### 2. Commitment Scheme (voto ciego)

```
r          = 24 random bytes  (blindingFactor)
commitment = SHA256("commitment:" + pollId + ":" + choiceId + ":" + r)
nullifier  = SHA256("nullifier:"  + voterHash + ":" + pollId)

POST /api/votes → blockchain almacena { nullifier, commitment }
                → devuelve VoteReceipt con verificationData
```

### 3. Verificación

```
GET /verify  →  { pollId, choiceId, blindingFactor }
  → commitment = SHA256("commitment:" + pollId + ":" + choiceId + ":" + r)
  → buscar commitment en blockchain  →  { valid, blockIndex, txId }
```

---

## 🛠 Stack

| Capa | Tecnología |
|------|-----------|
| Framework | Next.js 16 App Router |
| UI | React 19 + Tailwind CSS v4 |
| Crypto cliente | Web Crypto API (ECDSA P-256) |
| Crypto servidor | Node.js `crypto` (SHA-256) |
| Almacenamiento | Blockchain JSON file-based |

---

## 🚀 Uso

```bash
git clone https://github.com/manalejandro/saves.git
cd saves
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Los datos se inicializan automáticamente en `data/`.

---

## 📄 Licencia

MIT © 2026 · [manalejandro](https://github.com/manalejandro)
