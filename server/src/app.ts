import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { auth } from './auth';
import { catalogue } from './catalogue';
import { search } from './search';
import { profile } from './profile';
import { likes } from './likes';
import { playlists } from './playlists';
import { people } from './people';
import { chats } from './chats';
import { youtube } from './youtube';
import { history } from './history';
import { site } from './site';
import { ApiError } from './errors';

export const app = express();
// Behind a host's proxy, set TRUST_PROXY=1 so rate limits see each visitor's address, not the proxy's.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again later.' } },
});
for (const p of ['register', 'login', 'forgot-password', 'reset-password', 'resend-verification', 'verify-email']) {
  app.use(`/api/v1/auth/${p}`, limiter);
}
app.use('/api/v1/auth', auth);

const browseLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Try again later.' } },
});
const perVisitor = (limit: number) => rateLimit({
  windowMs: 15 * 60 * 1000, limit, standardHeaders: true, legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many requests. Wait a few minutes and try again.' } },
});
// Chat checks for new messages every few seconds, so it gets its own, higher limit. Sending has a lower one.
app.use('/api/v1/me/chats', perVisitor(1500));
app.post('/api/v1/me/chats/:userId', perVisitor(150));
app.use('/api/v1', chats); // before the limit on /me below, so polling doesn't use it up
app.use('/api/v1/users', perVisitor(300));
app.use('/api/v1', people);

// The daily number of YouTube searches is shared by everyone, so one visitor can't use them all.
app.use('/api/v1/youtube/search', perVisitor(20));
app.use('/api/v1/youtube/videos', perVisitor(200));
app.use('/api/v1', youtube);

app.use(['/api/v1/artists', '/api/v1/songs', '/api/v1/search', '/api/v1/me'], browseLimiter);
app.use('/api/v1', catalogue);
app.use('/api/v1', history);
app.use('/api/v1', search);
app.use('/api/v1', profile);
app.use('/api/v1', likes);
app.use('/api/v1', playlists);
app.use(site);

// Serve the frontend from the same origin. Only these paths are public: never the whole repo, which holds server/.env.
const ROOT = path.resolve(__dirname, '../..');
app.use('/css', express.static(path.join(ROOT, 'css')));
app.use('/js', express.static(path.join(ROOT, 'js')));
app.get(['/', '/index.html'], (_req, res) => res.sendFile(path.join(ROOT, 'index.html')));
app.get('/logo.png', (_req, res) => res.sendFile(path.join(ROOT, 'logo.png')));

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
  } else if ((err as { type?: string })?.type === 'entity.parse.failed') {
    res.status(400).json({ error: { code: 'VALIDATION_FAILED', message: 'Request body must be valid JSON.' } });
  } else {
    console.error(err);
    res.status(500).json({ error: { code: 'UNKNOWN', message: 'Something went wrong. Please try again.' } });
  }
});
