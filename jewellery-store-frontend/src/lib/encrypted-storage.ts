'use client';

import type { StateStorage } from 'zustand/middleware';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importAesKey(secret: string): Promise<CryptoKey> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(secret));
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

async function encryptValue(plainText: string, secret: string): Promise<string> {
  const key = await importAesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(plainText)
  );

  const cipherBytes = new Uint8Array(cipherBuffer);
  const combined = new Uint8Array(iv.length + cipherBytes.length);
  combined.set(iv, 0);
  combined.set(cipherBytes, iv.length);

  return `v1:${bytesToBase64(combined)}`;
}

async function decryptValue(payload: string, secret: string): Promise<string | null> {
  if (!payload.startsWith('v1:')) return null;
  const raw = base64ToBytes(payload.slice(3));
  if (raw.length <= 12) return null;

  const iv = raw.slice(0, 12);
  const cipherBytes = raw.slice(12);
  const key = await importAesKey(secret);

  const plainBuffer = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, cipherBytes);
  return decoder.decode(plainBuffer);
}

export function createEncryptedStorage(secret: string): StateStorage {
  return {
    getItem: async (name: string): Promise<string | null> => {
      if (typeof window === 'undefined') return null;
      const stored = window.localStorage.getItem(name);
      if (!stored) return null;

      try {
        if (!window.crypto?.subtle || !secret) return stored;
        const decrypted = await decryptValue(stored, secret);
        if (decrypted !== null) return decrypted;

        // If unencrypted legacy JSON was previously stored, clear or migrate
        window.localStorage.removeItem(name);
        return null;
      } catch {
        // Tampered or wrong-key ciphertext: wipe instead of crashing hydration
        window.localStorage.removeItem(name);
        return null;
      }
    },

    setItem: async (name: string, value: string): Promise<void> => {
      if (typeof window === 'undefined') return;
      if (!window.crypto?.subtle || !secret) {
        window.localStorage.setItem(name, value);
        return;
      }
      const encrypted = await encryptValue(value, secret);
      window.localStorage.setItem(name, encrypted);
    },

    removeItem: async (name: string): Promise<void> => {
      if (typeof window === 'undefined') return;
      window.localStorage.removeItem(name);
    },
  };
}