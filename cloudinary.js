import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const cloudinaryReady = Boolean(env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret);
if (cloudinaryReady) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}
export { cloudinary };
