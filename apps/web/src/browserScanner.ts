import {
  DEFAULT_IGNORE_DIRS,
  getMatchingRulesForFile,
  scanVirtualFiles,
  type VirtualFile
} from '@quantumizers/agilcrypt/browser';
import type { ScanResult } from './types';

const MAX_FILE_BYTES = 1024 * 1024; // 1 MB

const SAMPLE_FILES: VirtualFile[] = [
  {
    relativePath: 'auth.ts',
    content: `import crypto from 'node:crypto';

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
}`
  },
  {
    relativePath: 'crypto_service.py',
    content: `import hashlib
import ssl
from cryptography.hazmat.primitives.asymmetric import rsa, ec

def legacy_digest(payload: bytes) -> str:
    return hashlib.sha1(payload).hexdigest()

def create_rsa_key():
    return rsa.generate_private_key(public_exponent=65537, key_size=2048)

def create_ec_key():
    return ec.generate_private_key(ec.SECP256R1())

def legacy_ssl_context():
    return ssl.SSLContext(ssl.PROTOCOL_TLSv1_1)`
  },
  {
    relativePath: 'nginx.conf',
    content: `server {
    listen 443 ssl;
    ssl_protocols TLSv1.1 TLSv1.2;
    ssl_certificate /etc/ssl/certs/server.pem;
}`
  },
  {
    relativePath: 'package.json',
    content: `{
  "name": "sample-app",
  "version": "1.0.0",
  "dependencies": {
    "jsonwebtoken": "^9.0.2",
    "jose": "^5.9.0"
  }
}`
  }
];

export function scanSampleInBrowser(): ScanResult {
  return scanVirtualFiles(SAMPLE_FILES, {
    projectName: 'sample-app',
    targetPath: 'sample-app (built-in)'
  }) as unknown as ScanResult;
}

export async function scanDirectoryHandleInBrowser(
  dirHandle: FileSystemDirectoryHandle
): Promise<ScanResult> {
  const virtualFiles: VirtualFile[] = [];
  let skippedFiles = 0;

  async function walk(handle: FileSystemDirectoryHandle, prefix: string): Promise<void> {
    for await (const entry of (handle as unknown as {
      values(): AsyncIterable<FileSystemHandle>;
    }).values()) {
      if (entry.kind === 'directory') {
        if (DEFAULT_IGNORE_DIRS.has(entry.name)) {
          skippedFiles++;
          continue;
        }
        await walk(
          entry as FileSystemDirectoryHandle,
          prefix ? `${prefix}/${entry.name}` : entry.name
        );
      } else if (entry.kind === 'file') {
        const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
        if (getMatchingRulesForFile(relativePath).length === 0) {
          skippedFiles++;
          continue;
        }
        try {
          const file = await (entry as FileSystemFileHandle).getFile();
          if (file.size > MAX_FILE_BYTES) {
            skippedFiles++;
            continue;
          }
          const content = await file.text();
          virtualFiles.push({ relativePath, content });
        } catch {
          skippedFiles++;
        }
      }
    }
  }

  await walk(dirHandle, '');
  return scanVirtualFiles(virtualFiles, {
    projectName: dirHandle.name,
    targetPath: dirHandle.name,
    skippedFiles
  }) as unknown as ScanResult;
}

export async function scanFileListInBrowser(fileList: FileList): Promise<ScanResult> {
  const virtualFiles: VirtualFile[] = [];
  let skippedFiles = 0;
  let projectName = 'local-project';

  const files = Array.from(fileList);
  if (files.length > 0 && files[0].webkitRelativePath) {
    projectName = files[0].webkitRelativePath.split('/')[0] || projectName;
  }

  for (const file of files) {
    const rawRel = file.webkitRelativePath || file.name;
    const parts = rawRel.split('/');
    const relPath = parts.length > 1 ? parts.slice(1).join('/') : rawRel;

    if (parts.some((p) => DEFAULT_IGNORE_DIRS.has(p))) {
      skippedFiles++;
      continue;
    }

    if (getMatchingRulesForFile(relPath).length === 0 || file.size > MAX_FILE_BYTES) {
      skippedFiles++;
      continue;
    }

    try {
      const content = await file.text();
      virtualFiles.push({ relativePath: relPath, content });
    } catch {
      skippedFiles++;
    }
  }

  return scanVirtualFiles(virtualFiles, {
    projectName,
    targetPath: projectName,
    skippedFiles
  }) as unknown as ScanResult;
}
