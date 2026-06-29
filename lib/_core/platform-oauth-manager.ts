/**
 * Platform OAuth Manager
 * Handles OAuth token encryption, storage, and refresh logic
 */

import { OAuthToken, PlatformType } from "./platform-connector";

/**
 * Encrypted token storage format
 */
export interface EncryptedTokenData {
  encrypted: string;
  iv: string;
  salt: string;
  algorithm: string;
}

/**
 * OAuth Manager for handling token lifecycle
 */
export class PlatformOAuthManager {
  private encryptionKey: string;
  private tokenCache: Map<string, OAuthToken> = new Map();

  constructor(encryptionKey: string) {
    this.encryptionKey = encryptionKey;
  }

  /**
   * Generate OAuth state for CSRF protection
   */
  generateState(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /**
   * Encrypt token for secure storage
   */
  encryptToken(token: OAuthToken): EncryptedTokenData {
    // TODO: Implement AES-256 encryption
    // For now, return mock encrypted data
    return {
      encrypted: Buffer.from(JSON.stringify(token)).toString("base64"),
      iv: "mock-iv",
      salt: "mock-salt",
      algorithm: "AES-256-GCM",
    };
  }

  /**
   * Decrypt token from storage
   */
  decryptToken(encrypted: EncryptedTokenData): OAuthToken {
    // TODO: Implement AES-256 decryption
    // For now, parse mock encrypted data
    try {
      const json = Buffer.from(encrypted.encrypted, "base64").toString("utf-8");
      return JSON.parse(json);
    } catch (error) {
      throw new Error("Failed to decrypt token");
    }
  }

  /**
   * Store token in cache
   */
  cacheToken(userId: number, platform: PlatformType, token: OAuthToken): void {
    const key = `${userId}:${platform}`;
    this.tokenCache.set(key, token);
  }

  /**
   * Retrieve token from cache
   */
  getCachedToken(userId: number, platform: PlatformType): OAuthToken | null {
    const key = `${userId}:${platform}`;
    return this.tokenCache.get(key) || null;
  }

  /**
   * Clear cached token
   */
  clearCachedToken(userId: number, platform: PlatformType): void {
    const key = `${userId}:${platform}`;
    this.tokenCache.delete(key);
  }

  /**
   * Check if token is expired
   */
  isTokenExpired(token: OAuthToken): boolean {
    if (!token.expiresAt) {
      return false; // Assume valid if no expiration
    }
    return Date.now() >= token.expiresAt;
  }

  /**
   * Calculate token expiration timestamp
   */
  calculateExpiresAt(expiresIn: number): number {
    return Date.now() + expiresIn * 1000;
  }

  /**
   * Validate OAuth response
   */
  validateOAuthResponse(response: any): boolean {
    if (!response.access_token) {
      return false;
    }
    return true;
  }

  /**
   * Build OAuth token from response
   */
  buildToken(response: any): OAuthToken {
    return {
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      expiresIn: response.expires_in,
      expiresAt: this.calculateExpiresAt(response.expires_in || 3600),
      scope: response.scope,
      tokenType: response.token_type || "Bearer",
    };
  }

  /**
   * Format token for API requests
   */
  formatAuthHeader(token: OAuthToken): string {
    return `${token.tokenType || "Bearer"} ${token.accessToken}`;
  }
}

/**
 * Rate limiter for API requests
 */
export class RateLimiter {
  private limits: Map<string, { count: number; resetAt: number }> = new Map();
  private maxRequests: number;
  private windowMs: number;

  constructor(maxRequests: number = 100, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Check if request is allowed
   */
  isAllowed(key: string): boolean {
    const now = Date.now();
    const limit = this.limits.get(key);

    if (!limit || now >= limit.resetAt) {
      // Reset window
      this.limits.set(key, {
        count: 1,
        resetAt: now + this.windowMs,
      });
      return true;
    }

    if (limit.count < this.maxRequests) {
      limit.count++;
      return true;
    }

    return false;
  }

  /**
   * Get remaining requests in current window
   */
  getRemaining(key: string): number {
    const limit = this.limits.get(key);
    if (!limit || Date.now() >= limit.resetAt) {
      return this.maxRequests;
    }
    return Math.max(0, this.maxRequests - limit.count);
  }

  /**
   * Get time until window reset
   */
  getResetTime(key: string): number {
    const limit = this.limits.get(key);
    if (!limit) {
      return 0;
    }
    return Math.max(0, limit.resetAt - Date.now());
  }
}

/**
 * Retry strategy for failed requests
 */
export class RetryStrategy {
  private maxRetries: number;
  private baseDelay: number;
  private maxDelay: number;

  constructor(maxRetries: number = 3, baseDelay: number = 1000, maxDelay: number = 30000) {
    this.maxRetries = maxRetries;
    this.baseDelay = baseDelay;
    this.maxDelay = maxDelay;
  }

  /**
   * Calculate delay for retry attempt
   */
  getDelay(attempt: number): number {
    // Exponential backoff with jitter
    const exponentialDelay = this.baseDelay * Math.pow(2, attempt);
    const jitter = Math.random() * exponentialDelay * 0.1;
    const delay = Math.min(exponentialDelay + jitter, this.maxDelay);
    return Math.round(delay);
  }

  /**
   * Check if should retry
   */
  shouldRetry(attempt: number, error: any): boolean {
    if (attempt >= this.maxRetries) {
      return false;
    }

    // Retry on network errors and 5xx status codes
    if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
      return true;
    }

    if (error.status >= 500 && error.status < 600) {
      return true;
    }

    // Don't retry on 4xx errors except 429 (rate limit)
    if (error.status === 429) {
      return true;
    }

    return false;
  }

  /**
   * Execute function with retry logic
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    let lastError: any;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;

        if (!this.shouldRetry(attempt, error)) {
          throw error;
        }

        const delay = this.getDelay(attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }
}

/**
 * Platform API request builder
 */
export class PlatformApiRequest {
  private url: string;
  private method: string = "GET";
  private headers: Record<string, string> = {};
  private body?: any;
  private timeout: number = 30000;

  constructor(url: string) {
    this.url = url;
  }

  setMethod(method: string): this {
    this.method = method;
    return this;
  }

  setHeader(key: string, value: string): this {
    this.headers[key] = value;
    return this;
  }

  setHeaders(headers: Record<string, string>): this {
    this.headers = { ...this.headers, ...headers };
    return this;
  }

  setBody(body: any): this {
    this.body = body;
    return this;
  }

  setTimeout(timeout: number): this {
    this.timeout = timeout;
    return this;
  }

  async execute(): Promise<any> {
    const options: RequestInit = {
      method: this.method,
      headers: this.headers,
      timeout: this.timeout,
    };

    if (this.body) {
      options.body = typeof this.body === "string" ? this.body : JSON.stringify(this.body);
    }

    const response = await fetch(this.url, options);

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }
}
