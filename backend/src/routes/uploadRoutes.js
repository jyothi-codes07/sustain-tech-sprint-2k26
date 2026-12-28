import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { uploadImageBuffer } from '../config/cloudinary.js';

const router = Router();

router.post('/', protect, uploadSingleImage, async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided.' });
    }

    const folder = req.body.folder === 'after' ? 'greencampus/after' : 'greencampus/before';
    const result = await uploadImageBuffer(req.file.buffer, folder);
    return res.status(201).json(result);
  } catch (err) {
    return next(err);
  }
});

export default router;
