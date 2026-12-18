import express from 'express';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { requireAuth, signAuthToken } from '../middleware/auth.js';

const CredentialsSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const DEMO_USER_EMAIL = 'demo@rejectshield.org';
const DEMO_USER_PASS = 'DemoUser!2026';

export async function ensureDemoUser(store) {
  const existing = await store.findUserByEmail(DEMO_USER_EMAIL);
  if (existing) return existing;
  const passwordHash = await bcrypt.hash(DEMO_USER_PASS, 10);
  try {
    return await store.createUser({
      email: DEMO_USER_EMAIL,
      passwordHash,
      isDemo: true,
    });
  } catch (err) {
    if (err.code === '23505') {
      return store.findUserByEmail(DEMO_USER_EMAIL);
    }
    throw err;
  }
}

export function createAuthRouter(store) {
  const router = express.Router();

  router.post('/register', async (req, res, next) => {
    try {
      const parsed = CredentialsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid input.' });
      }

      const { email, password } = parsed.data;
      const existing = await store.findUserByEmail(email);
      if (existing) {
        return res.status(409).json({
          message: 'An account with this email already exists. Try logging in instead.',
        });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await store.createUser({ email, passwordHash, isDemo: false });
      const token = signAuthToken(user);

      return res.status(201).json({
        token,
        user: { id: user.id, email: user.email, isDemo: false },
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const parsed = CredentialsSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid input.' });
      }

      const { email, password } = parsed.data;
      const user = await store.findUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: 'Email or password did not match.' });
      }

      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) {
        return res.status(401).json({ message: 'Email or password did not match.' });
      }

      const token = signAuthToken(user);
      return res.json({
        token,
        user: { id: user.id, email: user.email, isDemo: Boolean(user.is_demo) },
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/demo', async (_req, res, next) => {
    try {
      const demoUser = await ensureDemoUser(store);
      const token = signAuthToken(demoUser);
      return res.json({
        token,
        user: { id: demoUser.id, email: demoUser.email, isDemo: true },
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/me', requireAuth, async (req, res) => {
    return res.json({ user: req.user });
  });

  return router;
}
