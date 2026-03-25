import CryptoJS from 'crypto-js';

// Input sanitization
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove potential XSS characters
    .replace(/javascript:/gi, '') // Remove javascript: URLs
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

// HTML escape function
export function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Validate wallet address format
export function isValidWalletAddress(address: string, type: 'ethereum' | 'bitcoin' | 'solana' | 'xrp' = 'ethereum'): boolean {
  switch (type) {
    case 'ethereum':
      return /^0x[a-fA-F0-9]{40}$/.test(address);
    case 'bitcoin':
      return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/.test(address);
    case 'solana':
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
    case 'xrp':
      return /^r[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(address);
    default:
      return false;
  }
}

// Rate limiter
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  
  isAllowed(key: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!this.requests.has(key)) {
      this.requests.set(key, []);
    }
    
    const requestTimes = this.requests.get(key)!;
    
    // Remove old requests outside the window
    const validRequests = requestTimes.filter(time => time > windowStart);
    this.requests.set(key, validRequests);
    
    if (validRequests.length >= maxRequests) {
      return false;
    }
    
    validRequests.push(now);
    this.requests.set(key, validRequests);
    return true;
  }
  
  getRemainingRequests(key: string, maxRequests: number, windowMs: number): number {
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!this.requests.has(key)) {
      return maxRequests;
    }
    
    const validRequests = this.requests.get(key)!.filter(time => time > windowStart);
    return Math.max(0, maxRequests - validRequests.length);
  }
  
  getResetTime(key: string, windowMs: number): number {
    if (!this.requests.has(key)) {
      return 0;
    }
    
    const requestTimes = this.requests.get(key)!;
    if (requestTimes.length === 0) {
      return 0;
    }
    
    const oldestRequest = Math.min(...requestTimes);
    return oldestRequest + windowMs;
  }
}

export const rateLimiter = new RateLimiter();

// CSRF protection
export class CSRFProtection {
  private static token: string | null = null;
  
  static generateToken(): string {
    if (typeof window === 'undefined') return '';
    
    this.token = CryptoJS.lib.WordArray.random(32).toString();
    sessionStorage.setItem('csrfToken', this.token);
    return this.token;
  }
  
  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    
    if (!this.token) {
      this.token = sessionStorage.getItem('csrfToken');
    }
    
    return this.token;
  }
  
  static validateToken(token: string): boolean {
    const storedToken = this.getToken();
    return storedToken !== null && storedToken === token;
  }
  
  static clearToken(): void {
    this.token = null;
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('csrfToken');
    }
  }
}

// Content Security Policy helper
export function getCSPHeader(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'", // Needed for React
    "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
    "font-src 'self' fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' wss: https: api.coingecko.com api.coindesk.com",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
  ].join('; ');
}

// Secure session management
export class SessionManager {
  private static readonly SESSION_KEY = 'afroswap_session';
  private static readonly SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
  
  static createSession(userId: string, walletAddress: string): string {
    if (typeof window === 'undefined') return '';
    
    const sessionData = {
      userId,
      walletAddress,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.SESSION_DURATION,
      fingerprint: this.generateFingerprint(),
    };
    
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(sessionData),
      this.getEncryptionKey()
    ).toString();
    
    localStorage.setItem(this.SESSION_KEY, encrypted);
    return encrypted;
  }
  
  static getSession(): any | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const encrypted = localStorage.getItem(this.SESSION_KEY);
      if (!encrypted) return null;
      
      const decrypted = CryptoJS.AES.decrypt(encrypted, this.getEncryptionKey());
      const sessionData = JSON.parse(decrypted.toString(CryptoJS.enc.Utf8));
      
      // Check expiration
      if (sessionData.expiresAt < Date.now()) {
        this.clearSession();
        return null;
      }
      
      // Validate fingerprint
      if (sessionData.fingerprint !== this.generateFingerprint()) {
        this.clearSession();
        return null;
      }
      
      return sessionData;
    } catch (error) {
      this.clearSession();
      return null;
    }
  }
  
  static clearSession(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(this.SESSION_KEY);
  }
  
  static refreshSession(): boolean {
    const session = this.getSession();
    if (!session) return false;
    
    return !!this.createSession(session.userId, session.walletAddress);
  }
  
  private static generateFingerprint(): string {
    if (typeof window === 'undefined') return '';
    
    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
    ];
    
    return CryptoJS.SHA256(components.join('|')).toString();
  }
  
  private static getEncryptionKey(): string {
    // In production, this should be derived from secure sources
    return process.env.VITE_SESSION_SECRET || 'default-key-change-in-production';
  }
}

// API request signing
export class RequestSigner {
  static signRequest(method: string, url: string, body?: any, privateKey?: string): string {
    const timestamp = Date.now().toString();
    const payload = method + url + (body ? JSON.stringify(body) : '') + timestamp;
    
    if (privateKey) {
      return CryptoJS.HmacSHA256(payload, privateKey).toString();
    }
    
    // Fallback for demo purposes
    return CryptoJS.SHA256(payload).toString();
  }
  
  static verifySignature(signature: string, method: string, url: string, body?: any, publicKey?: string): boolean {
    const expectedSignature = this.signRequest(method, url, body, publicKey);
    return signature === expectedSignature;
  }
}

// Input validation schemas
export const ValidationSchemas = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[\d\s-()]{10,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  username: /^[a-zA-Z0-9_]{3,20}$/,
  walletAddress: /^0x[a-fA-F0-9]{40}$/,
  amount: /^\d+(\.\d{1,8})?$/,
  
  validatePassword(password: string): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (password.length < 8) errors.push('Password must be at least 8 characters');
    if (!/[a-z]/.test(password)) errors.push('Password must contain lowercase letter');
    if (!/[A-Z]/.test(password)) errors.push('Password must contain uppercase letter');
    if (!/\d/.test(password)) errors.push('Password must contain number');
    if (!/[@$!%*?&]/.test(password)) errors.push('Password must contain special character');
    
    return { isValid: errors.length === 0, errors };
  },
  
  validateWalletAddress(address: string): boolean {
    return this.walletAddress.test(address);
  },
  
  validateAmount(amount: string): { isValid: boolean; error?: string } {
    if (!this.amount.test(amount)) {
      return { isValid: false, error: 'Invalid amount format' };
    }
    
    const num = parseFloat(amount);
    if (num <= 0) {
      return { isValid: false, error: 'Amount must be greater than 0' };
    }
    
    if (num > 1000000) {
      return { isValid: false, error: 'Amount too large' };
    }
    
    return { isValid: true };
  }
};

// Secure file upload validation
export class FileValidator {
  private static readonly ALLOWED_TYPES = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/webp',
    'application/pdf'
  ];
  
  private static readonly MAX_SIZE = 5 * 1024 * 1024; // 5MB
  
  static validateFile(file: File): { isValid: boolean; error?: string } {
    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return { isValid: false, error: 'File type not allowed' };
    }
    
    if (file.size > this.MAX_SIZE) {
      return { isValid: false, error: 'File too large (max 5MB)' };
    }
    
    // Check for malicious file extensions
    const dangerousExtensions = ['.exe', '.bat', '.cmd', '.scr', '.pif', '.com'];
    const fileName = file.name.toLowerCase();
    
    if (dangerousExtensions.some(ext => fileName.endsWith(ext))) {
      return { isValid: false, error: 'Dangerous file type detected' };
    }
    
    return { isValid: true };
  }
  
  static generateSecureFileName(originalName: string): string {
    const extension = originalName.split('.').pop() || '';
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2);
    
    return `${timestamp}_${random}.${extension}`;
  }
}

// Error handling and logging
export class SecurityLogger {
  static logSecurityEvent(event: string, details: any, severity: 'low' | 'medium' | 'high' = 'medium') {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      severity,
      details,
      userAgent: navigator.userAgent,
      url: window.location.href,
    };
    
    // In production, send to security monitoring service
    console.warn('[SECURITY]', logEntry);
    
    // Store locally for debugging
    if (typeof localStorage !== 'undefined') {
      const logs = JSON.parse(localStorage.getItem('security_logs') || '[]');
      logs.push(logEntry);
      
      // Keep only last 100 entries
      if (logs.length > 100) {
        logs.splice(0, logs.length - 100);
      }
      
      localStorage.setItem('security_logs', JSON.stringify(logs));
    }
  }
  
  static getSecurityLogs(): any[] {
    if (typeof localStorage === 'undefined') return [];
    return JSON.parse(localStorage.getItem('security_logs') || '[]');
  }
  
  static clearSecurityLogs(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('security_logs');
    }
  }
}