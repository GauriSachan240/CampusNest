import { auth, firebaseReady } from '../config/firebase.js';

export async function requireAuth(req, res, next) {
  try {
    if (!firebaseReady || !auth) return res.status(503).json({ message: 'Firebase Auth not configured.' });
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) return res.status(401).json({ message: 'Authentication required.' });
    const decoded = await auth.verifyIdToken(token);
    req.user = { uid: decoded.uid, email: decoded.email || '' };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
}
