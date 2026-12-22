import { createHash, randomUUID } from 'crypto';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export interface User {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  emailVerified: boolean;
  failedLogins: number;
  lockedUntil: number | null;
}

export interface Session {
  id: string;
  userId: string;
  familyId: string;       // all sessions created by rotating one login share a family
  refreshHash: string;    // only a hash of the refresh secret is stored
  keepSignedIn: boolean;
  expiresAt: number;
  revoked: boolean;
  rotated: boolean;       // set when this refresh token has been exchanged for a new one
}

// In-memory store for development. When the database team's schema is ready,
// replace each method body with a PostgreSQL query. Callers don't change.
class MemoryStore {
  users = new Map<string, User>();
  sessions = new Map<string, Session>();
  accessTokens = new Map<string, { sessionId: string; expiresAt: number }>(); // keyed by sha256(token)
  verifyTokens = new Map<string, { userId: string; expiresAt: number }>();    // keyed by sha256(token)
  private emailIndex = new Map<string, string>();

  createUser(data: { email: string; displayName: string; passwordHash: string }): User {
    const user: User = {
      id: `usr_${randomUUID()}`,
      email: data.email,
      displayName: data.displayName,
      passwordHash: data.passwordHash,
      emailVerified: false,
      failedLogins: 0,
      lockedUntil: null,
    };
    this.users.set(user.id, user);
    this.emailIndex.set(user.email, user.id);
    return user;
  }

  findByEmail(email: string): User | undefined {
    const id = this.emailIndex.get(email.trim().toLowerCase());
    return id ? this.users.get(id) : undefined;
  }

  emailTaken(email: string): boolean {
    return this.emailIndex.has(email.trim().toLowerCase());
  }

  revokeFamily(familyId: string): void {
    for (const s of this.sessions.values()) if (s.familyId === familyId) s.revoked = true;
  }

  revokeAllForUser(userId: string): void {
    for (const s of this.sessions.values()) if (s.userId === userId) s.revoked = true;
  }
}

export const store = new MemoryStore();
