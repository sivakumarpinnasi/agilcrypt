import crypto from 'node:crypto';

export function hashLegacy(data: string): string {
  return crypto.createHash('md5').update(data).digest('hex');
}

export function hashModern(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

export function generateKeys() {
  return crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
}

export function encryptData(key: Buffer, iv: Buffer, text: string): Buffer {
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
}

export function dynamicHash(data: string): string {
  return crypto.createHash(process.env.HASH_ALGO || 'sha256').update(data).digest('hex');
}
