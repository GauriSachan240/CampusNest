import { Router } from 'express';
import { db, firebaseReady } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const APPROVED_DOMAINS = ['.ac.in', '.edu.in', '.edu', 'gla.ac.in', 'sanskriti.edu.in'];
const isApproved = (email = '') => APPROVED_DOMAINS.some((d) => email.toLowerCase().trim().endsWith(d));

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.status(503).json({ message: 'Firestore not configured.' });
    const ref = db.collection('users').doc(req.user.uid);
    const snap = await ref.get();
    if (!snap.exists) {
      const verified = isApproved(req.user.email);
      const profile = {
        id: req.user.uid,
        name: req.user.email.split('@')[0] || 'Mathura Student',
        email: req.user.email,
        college: 'Mathura Area Student',
        locality: 'Krishna Nagar, Mathura',
        verificationStatus: verified ? 'verified' : 'pending_review',
        verificationMethod: verified ? 'College Domain Verified' : 'Awaiting Moderator Approval',
        createdAt: new Date().toISOString(),
      };
      await ref.set(profile);
      return res.json({ user: profile });
    }
    return res.json({ user: { id: snap.id, ...snap.data() } });
  } catch (err) { return next(err); }
});

router.post('/profile', requireAuth, async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.status(503).json({ message: 'Firestore not configured.' });
    const { name, college, course, locality, idNote } = req.body;
    if (!name || !college) return res.status(400).json({ message: 'Name and college are required.' });
    const verified = isApproved(req.user.email);
    const profile = {
      id: req.user.uid,
      name: String(name).trim(),
      email: req.user.email,
      college: String(college).trim(),
      course: String(course || 'Student Member').trim(),
      locality: String(locality || 'Krishna Nagar, Mathura').trim(),
      verificationStatus: verified ? 'verified' : 'pending_review',
      verificationMethod: verified ? 'College Domain Verified' : (idNote ? 'ID Submitted (' + String(idNote).trim() + ')' : 'Awaiting Moderator Approval'),
      updatedAt: new Date().toISOString(),
    };
    await db.collection('users').doc(req.user.uid).set(profile, { merge: true });
    return res.status(201).json({ user: profile });
  } catch (err) { return next(err); }
});

export default router;
