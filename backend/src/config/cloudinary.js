import { v2 as cloudinary } from 'cloudinary';
import { configStatus, env } from './env.js';

if (configStatus.cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadImageBuffer(buffer, folder = 'greencampus/reports') {
  if (!configStatus.cloudinaryConfigured) {
    throw new Error('Cloudinary is not configured in backend/.env');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

export async function verifyCloudinaryConnection() {
  if (!configStatus.cloudinaryConfigured) {
    return { ok: false, reason: 'not_configured' };
  }
  const res = await cloudinary.api.ping();
  return { ok: res.status === 'ok' };
}

export default cloudinary;
