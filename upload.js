import { Router } from 'express';
import multer from 'multer';
import { cloudinary, cloudinaryReady } from '../config/cloudinary.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/', requireAuth, upload.single('image'), async (req, res, next) => {
  try {
    if (!cloudinaryReady) return res.status(503).json({ message: 'Cloudinary not configured.' });
    if (!req.file) return res.status(400).json({ message: 'No image uploaded.' });
    const dataUri = 'data:' + req.file.mimetype + ';base64,' + req.file.buffer.toString('base64');
    const result = await cloudinary.uploader.upload(dataUri, { folder: 'campusnest_listings', resource_type: 'image' });
    return res.status(201).json({ imageUrl: result.secure_url, publicId: result.public_id });
  } catch (err) { return next(err); }
});

export default router;
