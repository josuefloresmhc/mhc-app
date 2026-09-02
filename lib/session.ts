// Signed session cookie that carries the customer's EMAIL (not an access flag).
// Access itself is always decided by looking the email up in the database, so
// this cookie only answers "who is this visitor" — it never, on its own, grants
// access. Signed with HMAC via Web Crypto so it verifies in both the Node
// runtime and the Edge middleware.

// A session cookie older than this must be re-established (re-login). Access
// expiry is separate and enforced against the DB; this is just cookie hygiene.
const SESSION_MAX_AGE_MS = 60 * 24 * 60 * 60 * 1000; // 60 days

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value: string): Uint8Array {
  const padLength = (4 - (value.length % 4)) % 4;
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat(padLength);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function getSigningKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** Creates a signed session token identifying `email`. */
export async function createSessionToken(email: string, secret: string): Promise<string> {
  const payloadBytes = new TextEncoder().encode(JSON.stringify({ email, iat: Date.now() }));
  const key = await getSigningKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, payloadBytes as BufferSource);
  return `${base64UrlEncode(payloadBytes)}.${base64UrlEncode(new Uint8Array(signature))}`;
}

/** Verifies signature + age. Returns the email, or null if invalid/expired. */
export async function verifySessionToken(token: string, secret: string): Promise<string | null> {
  try {
    const [payloadB64, sigB64] = token.split(".");
    if (!payloadB64 || !sigB64) return null;

    const payloadBytes = base64UrlDecode(payloadB64);
    const signatureBytes = base64UrlDecode(sigB64);
    const key = await getSigningKey(secret);

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as BufferSource,
      payloadBytes as BufferSource,
    );
    if (!isValid) return null;

    const payload = JSON.parse(new TextDecoder().decode(payloadBytes)) as {
      email?: string;
      iat?: number;
    };
    if (typeof payload.email !== "string" || typeof payload.iat !== "number") return null;
    if (Date.now() - payload.iat > SESSION_MAX_AGE_MS) return null;
    return payload.email;
  } catch {
    return null;
  }
}

/** SHA-256 hex digest — used to store login codes without keeping the plaintext. */
export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
