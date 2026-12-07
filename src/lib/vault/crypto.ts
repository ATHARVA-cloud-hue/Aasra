/*
  THE VAULT'S CRYPTOGRAPHY.

  Everything here runs in the browser, using the Web Crypto API
  (window.crypto.subtle). Two promises hold the whole feature together:

    1. The passphrase never leaves these functions. It is turned into a
       key and then forgotten. It is never stored, never sent anywhere,
       never written to disk.
    2. The key that encrypts a family's documents is never stored either.
       The caller keeps it in memory only while the vault is open, and
       drops it the moment the vault is locked or the tab is closed.

  The scheme:
    key   = PBKDF2(passphrase, salt, 210,000 rounds, SHA-256) -> AES-GCM 256
    blob  = AES-GCM(key, iv = 12 random bytes, plaintext)

  Because only the passphrase can rebuild the key, and we never keep the
  passphrase, nobody, not us, not a server, not someone who steals the
  stored ciphertext, can read a document without it. The flip side, which
  the screen says plainly, is that a forgotten passphrase cannot be reset.

  A small "verifier" (a known string, encrypted once when the vault is
  created) lets us tell a right passphrase from a wrong one on unlock
  without ever storing the passphrase to compare against.
*/

const PBKDF2_ROUNDS = 210_000;
const VERIFIER_TEXT = "aasra-vault-v1";

function subtle(): SubtleCrypto {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    // A very old browser, or a page served over plain http. Both are rare,
    // and both are better met with a clear sentence than a thrown stack.
    throw new Error("secure-context-unavailable");
  }
  return window.crypto.subtle;
}

export function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(new ArrayBuffer(length));
  window.crypto.getRandomValues(bytes);
  return bytes;
}

// ---- base64, so salts, ivs and ciphertext can live as plain strings ----

export function toBase64(input: ArrayBuffer | Uint8Array): string {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// ---- deriving the key, and using it ----

export async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const material = await subtle().importKey(
    "raw",
    new TextEncoder().encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return subtle().deriveKey(
    { name: "PBKDF2", salt, iterations: PBKDF2_ROUNDS, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false, // not extractable: the key cannot be read back out of memory
    ["encrypt", "decrypt"],
  );
}

export type Sealed = { iv: string; cipher: string };

export async function seal(key: CryptoKey, data: BufferSource): Promise<Sealed> {
  const iv = randomBytes(12);
  const cipher = await subtle().encrypt({ name: "AES-GCM", iv }, key, data);
  return { iv: toBase64(iv), cipher: toBase64(cipher) };
}

export async function open(key: CryptoKey, sealed: Sealed): Promise<ArrayBuffer> {
  const iv = fromBase64(sealed.iv);
  const cipher = fromBase64(sealed.cipher);
  return subtle().decrypt({ name: "AES-GCM", iv }, key, cipher);
}

// ---- the verifier: proof a passphrase is the right one ----

export async function makeVerifier(key: CryptoKey): Promise<Sealed> {
  return seal(key, new TextEncoder().encode(VERIFIER_TEXT));
}

export async function verifierMatches(key: CryptoKey, verifier: Sealed): Promise<boolean> {
  try {
    const plain = await open(key, verifier);
    return new TextDecoder().decode(plain) === VERIFIER_TEXT;
  } catch {
    // AES-GCM throws on a wrong key, which is exactly a wrong passphrase.
    return false;
  }
}
