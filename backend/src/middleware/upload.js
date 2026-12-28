import multer from 'multer';

export const MAX_IMAGE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB limit
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const storage = multer.memoryStorage();

export const uploadSingleImage = multer({
  storage,
  limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has((file.mimetype || '').toLowerCase())) {
      const err = new Error('Only JPEG, JPG, PNG, and WebP image files are allowed.');
      err.status = 400;
      return cb(err);
    }
    return cb(null, true);
  },
}).single('image');
