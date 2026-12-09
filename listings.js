import { Router } from 'express';
import { db, firebaseReady } from '../config/firebase.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.json({ listings: [] });
    const { q = '', category = 'all', college = 'All Colleges', locality = 'All Localities' } = req.query;
    const snap = await db.collection('listings').orderBy('createdAtMs', 'desc').limit(120).get();
    let items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (category !== 'all') items = items.filter((i) => i.category === category);
    if (college !== 'All Colleges') items = items.filter((i) => i.college === college);
    if (locality !== 'All Localities') items = items.filter((i) => i.locality === locality);
    if (String(q).trim()) {
      const t = String(q).toLowerCase().trim();
      items = items.filter((i) => (i.title || '').toLowerCase().includes(t) || (i.description || '').toLowerCase().includes(t));
    }
    return res.json({ listings: items });
  } catch (err) { return next(err); }
});

router.post('/', requireAuth, async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.status(503).json({ message: 'Firestore not configured.' });
    const { title, price, category, condition, college, locality, description, images } = req.body;
    if (!title || !price || Number(price) <= 0 || !college || !description) {
      return res.status(400).json({ message: 'Title, price, college, and description are required.' });
    }
    const userSnap = await db.collection('users').doc(req.user.uid).get();
    const userData = userSnap.exists ? userSnap.data() : {};
    const docData = {
      title: String(title).trim(),
      price: Number(price),
      category: String(category || 'Other Student Essentials'),
      condition: String(condition || 'Good'),
      college: String(college).trim(),
      locality: String(locality || 'Mathura'),
      description: String(description).trim(),
      images: Array.isArray(images) ? images : [],
      sellerId: req.user.uid,
      sellerName: userData.name || req.user.email.split('@')[0],
      sellerVerificationStatus: userData.verificationStatus || 'pending_review',
      status: 'available',
      createdAtMs: Date.now(),
    };
    const ref = await db.collection('listings').add(docData);
    return res.status(201).json({ listing: { id: ref.id, ...docData } });
  } catch (err) { return next(err); }
});

router.patch('/:id/status', requireAuth, async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.status(503).json({ message: 'Firestore not configured.' });
    const { status } = req.body;
    if (!['available', 'pending', 'sold'].includes(status)) return res.status(400).json({ message: 'Invalid status.' });
    const ref = db.collection('listings').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'Not authorized.' });
    await ref.update({ status, updatedAtMs: Date.now() });
    return res.json({ id: snap.id, status });
  } catch (err) { return next(err); }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    if (!firebaseReady || !db) return res.status(503).json({ message: 'Firestore not configured.' });
    const ref = db.collection('listings').doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ message: 'Listing not found.' });
    if (snap.data().sellerId !== req.user.uid) return res.status(403).json({ message: 'Not authorized.' });
    await ref.delete();
    return res.json({ deleted: true, id: req.params.id });
  } catch (err) { return next(err); }
});

export default router;
