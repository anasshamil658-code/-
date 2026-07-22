/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Cyber Shield Encryption & Obfuscation System
 * Implements lightweight XOR-based cipher and Base64 padding
 * to hide readable text from LocalStorage inspections, preventing physical/local session hijacking.
 */

const SECRET_SALT = "CyberShieldSecretSalt_AnasShamil_2026";

/**
 * Encrypts a string using character shifts and base64 encoding.
 */
export function encryptData(plainText: string): string {
  if (!plainText) return "";
  try {
    // Stage 1: XOR shift with salt
    let salted = "";
    for (let i = 0; i < plainText.length; i++) {
      const charCode = plainText.charCodeAt(i);
      const saltCode = SECRET_SALT.charCodeAt(i % SECRET_SALT.length);
      salted += String.fromCharCode(charCode ^ saltCode);
    }
    // Stage 2: Encode to base64 with security prefix
    const base64 = btoa(unescape(encodeURIComponent(salted)));
    return `__CYBER_SECURE__:${base64}`;
  } catch (err) {
    console.error("Cyber Shield Encryption Failed:", err);
    return plainText; // Fallback
  }
}

/**
 * Decrypts a previously encrypted string. Supports cleartext fallback for legacy data.
 */
export function decryptData(cipherText: string | null): string {
  if (!cipherText) return "";
  if (!cipherText.startsWith("__CYBER_SECURE__:")) {
    // Pre-existing cleartext data fallback
    return cipherText;
  }
  try {
    const base64Part = cipherText.replace("__CYBER_SECURE__:", "");
    const salted = decodeURIComponent(escape(atob(base64Part)));
    
    let plainText = "";
    for (let i = 0; i < salted.length; i++) {
      const charCode = salted.charCodeAt(i);
      const saltCode = SECRET_SALT.charCodeAt(i % SECRET_SALT.length);
      plainText += String.fromCharCode(charCode ^ saltCode);
    }
    return plainText;
  } catch (err) {
    console.error("Cyber Shield Decryption Failed:", err);
    return cipherText; // Fallback to raw text
  }
}

/**
 * Secure wrapper for localStorage.setItem
 */
export function secureSetItem(key: string, value: string): void {
  const encryptedValue = encryptData(value);
  localStorage.setItem(key, encryptedValue);
}

/**
 * Secure wrapper for localStorage.getItem
 */
export function secureGetItem(key: string): string | null {
  const value = localStorage.getItem(key);
  if (!value) return null;
  return decryptData(value);
}
