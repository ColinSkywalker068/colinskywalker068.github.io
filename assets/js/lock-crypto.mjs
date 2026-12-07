// The format stores a four-byte version, 16-byte salt, 12-byte IV, and ciphertext
// followed by the 16-byte GCM authentication tag.
const headerSize = 32;
const iterations = 1_000_000;

export function validateEncryptedFile(bytes, expectedVersion) {
  const version = new TextDecoder().decode(bytes.subarray(0, 4));
  if (version !== expectedVersion || bytes.length <= headerSize + 16) {
    throw new Error("Invalid encrypted file format");
  }
}

export async function decryptFile(bytes, password) {
  const passwordBytes = new TextEncoder().encode(password);
  let material;

  try {
    material = await crypto.subtle.importKey("raw", passwordBytes, "PBKDF2", false, ["deriveKey"]);
  } finally {
    passwordBytes.fill(0);
  }

  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes.subarray(4, 20), iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );

  return new Uint8Array(await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: bytes.subarray(20, headerSize), additionalData: bytes.subarray(0, headerSize) },
    key,
    bytes.subarray(headerSize),
  ));
}
