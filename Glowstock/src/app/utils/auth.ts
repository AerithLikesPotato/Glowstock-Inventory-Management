// Simple encryption/decryption utilities
const SECRET_KEY = 'glowstock-2026-secret';

export function encrypt(text: string): string {
  // Simple Base64 encoding with obfuscation
  const encoded = btoa(text + SECRET_KEY);
  return encoded.split('').reverse().join('');
}

export function decrypt(encrypted: string): string {
  try {
    const reversed = encrypted.split('').reverse().join('');
    const decoded = atob(reversed);
    return decoded.replace(SECRET_KEY, '');
  } catch {
    return '';
  }
}

export function setAuthToken(username: string, password: string): void {
  const token = encrypt(`${username}:${password}:${Date.now()}`);
  localStorage.setItem('glowstock_auth', token);
  localStorage.setItem('glowstock_user', username);
}

export function getAuthToken(): string | null {
  return localStorage.getItem('glowstock_auth');
}

export function getCurrentUser(): string | null {
  return localStorage.getItem('glowstock_user');
}

export function isAuthenticated(): boolean {
  const token = getAuthToken();
  if (!token) return false;

  try {
    const decrypted = decrypt(token);
    const parts = decrypted.split(':');
    if (parts.length !== 3) return false;

    // Check if token is not older than 24 hours
    const timestamp = parseInt(parts[2]);
    const now = Date.now();
    const hoursPassed = (now - timestamp) / (1000 * 60 * 60);

    return hoursPassed < 24;
  } catch {
    return false;
  }
}

export function logout(): void {
  localStorage.removeItem('glowstock_auth');
  localStorage.removeItem('glowstock_user');
  localStorage.removeItem('glowstock_theme');
}
