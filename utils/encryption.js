import crypto from "node:crypto";

function xorEncryptDecrypt(text, secret) {
  if (typeof text !== "string" || typeof secret !== "string") {
    console.error("Invalid input: both text and secret must be strings.");
    return null;
  }

  if (text.length === 0 || secret.length === 0) {
    console.error("Text and secret must not be empty.");
    return null;
  }

  const textChars = text.split("");
  const secretChars = secret.split("");
  let result = "";

  for (let i = 0; i < textChars.length; i++) {
    const encryptedCharCode =
      textChars[i].charCodeAt(0) ^
      secretChars[i % secretChars.length].charCodeAt(0);
    result += String.fromCharCode(encryptedCharCode);
  }

  return result;
}

function encrypt(text, secret) {
  const encrypted = xorEncryptDecrypt(text, secret);
  return btoa(encrypted);
}

function decrypt(encryptedText, secret) {
  let _encryptedText = encryptedText?.split(".txt")[0];
  console.log("🚀  decrypt encryptedText:", encryptedText);
  try {
    const decodedBase64 = decodeURIComponent(_encryptedText);

    const base64Pattern = /^[A-Za-z0-9+/]+={0,2}$/;
    if (!base64Pattern.test(decodedBase64)) {
      throw new Error("Invalid Base64 format");
    }

    const decoded = atob(decodedBase64);
    return xorEncryptDecrypt(decoded, secret);
  } catch (error) {
    console.error("Error decoding Base64 string:", error);
    return null;
  }
}

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getKey() {
  const rawKey = process.env.ENCRYPTION_KEY;

  if (!rawKey || !/^[a-fA-F0-9]{64}$/.test(rawKey)) {
    throw new Error(
      "ENCRYPTION_KEY must be exactly 64 hexadecimal characters (32 bytes)."
    );
  }

  return Buffer.from(rawKey, "hex");
}

export function encryptSecret(plainText) {  
  const iv = crypto.randomBytes(IV_LENGTH);
  console.log("ALGORITHM", ALGORITHM)
  const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);

  return {
    passwordCiphertext: encrypted.toString("base64"),
    passwordIv: iv.toString("base64"),
    passwordAuthTag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptSecret({ passwordCiphertext, passwordIv, passwordAuthTag }) {
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(passwordIv, "base64")
  );

  decipher.setAuthTag(Buffer.from(passwordAuthTag, "base64"));

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(passwordCiphertext, "base64")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

export { encrypt, decrypt };
