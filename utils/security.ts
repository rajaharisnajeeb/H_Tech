
// Military-grade Client-Side Encryption using Web Crypto API (AES-GCM)

const ALGORITHM = 'AES-GCM';
const KEY_STORAGE_NAME = 'secure_vault_key';

// Generate or retrieve a cryptographic key
const getKey = async (): Promise<CryptoKey> => {
  // In a real scenario with backend, this would be derived from a user password.
  // For this local-first app, we generate a high-entropy key and store it.
  // Note: If the user clears cache, they lose access (Trade-off for security).
  
  let keyJson = localStorage.getItem(KEY_STORAGE_NAME);
  
  if (keyJson) {
    const keyData = JSON.parse(keyJson);
    return window.crypto.subtle.importKey(
      'jwk',
      keyData,
      { name: ALGORITHM, length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  } else {
    const key = await window.crypto.subtle.generateKey(
      { name: ALGORITHM, length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
    const exportedKey = await window.crypto.subtle.exportKey('jwk', key);
    localStorage.setItem(KEY_STORAGE_NAME, JSON.stringify(exportedKey));
    return key;
  }
};

export const encryptData = async (data: any): Promise<{ cipher: string; iv: string }> => {
  try {
    const key = await getKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV
    const encodedData = new TextEncoder().encode(JSON.stringify(data));

    const encryptedContent = await window.crypto.subtle.encrypt(
      { name: ALGORITHM, iv: iv },
      key,
      encodedData
    );

    // Convert buffers to base64 for storage
    const cipherArray = Array.from(new Uint8Array(encryptedContent));
    const ivArray = Array.from(iv);
    
    return {
      cipher: btoa(String.fromCharCode.apply(null, cipherArray)),
      iv: btoa(String.fromCharCode.apply(null, ivArray))
    };
  } catch (e) {
    console.error("Encryption failed", e);
    throw new Error("Security Check Failed");
  }
};

export const decryptData = async (cipher: string, iv: string): Promise<any> => {
  try {
    const key = await getKey();
    const ivArray = Uint8Array.from(atob(iv), c => c.charCodeAt(0));
    const cipherArray = Uint8Array.from(atob(cipher), c => c.charCodeAt(0));

    const decryptedContent = await window.crypto.subtle.decrypt(
      { name: ALGORITHM, iv: ivArray },
      key,
      cipherArray
    );

    const decodedString = new TextDecoder().decode(decryptedContent);
    return JSON.parse(decodedString);
  } catch (e) {
    console.error("Decryption failed", e);
    return null;
  }
};
