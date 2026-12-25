export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export function fail(status: number, code: string, message: string): never {
  throw new ApiError(status, code, message);
}

// Translate Supabase Auth errors into our { error: { code, message } } codes.
export function authFail(e: { code?: string; status?: number }): never {
  if (e.status === 429) fail(429, 'RATE_LIMITED', 'Too many attempts. Try again later.');
  switch (e.code) {
    case 'invalid_credentials': return fail(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
    case 'email_not_confirmed': return fail(403, 'EMAIL_NOT_VERIFIED', 'Verify your email before signing in.');
    case 'user_already_exists':
    case 'email_exists': return fail(409, 'EMAIL_TAKEN', 'An account with this email already exists.');
    case 'weak_password': return fail(400, 'VALIDATION_FAILED', 'Choose a stronger password.');
    case 'same_password': return fail(400, 'VALIDATION_FAILED', 'Choose a different password.');
    case 'otp_expired': return fail(400, 'TOKEN_INVALID_OR_EXPIRED', 'This link is invalid or has expired.');
  }
  console.error('Supabase auth error', e.status, e.code);
  return fail(500, 'UNKNOWN', 'Something went wrong. Please try again.');
}
