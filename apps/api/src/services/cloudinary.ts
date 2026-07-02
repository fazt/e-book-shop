import { v2 as cloudinary } from 'cloudinary';

const configured =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

if (configured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

export async function uploadCover(buffer: Buffer, filename: string): Promise<string> {
  if (!configured) {
    return `https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg`;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'covers',
        resource_type: 'image',
        format: 'webp',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
        public_id: filename.replace(/\.[^/.]+$/, ''),
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export async function uploadEbook(
  buffer: Buffer,
  filename: string,
  format: 'pdf' | 'epub'
): Promise<{ publicId: string; fileSize: number }> {
  if (!configured) {
    return {
      publicId: `ebooks/demo-${filename}`,
      fileSize: buffer.length,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'ebooks',
        resource_type: 'raw',
        type: 'authenticated',
        public_id: `${filename.replace(/\.[^/.]+$/, '')}-${format}`,
      },
      (error, result) => {
        if (error) reject(error);
        else
          resolve({
            publicId: result!.public_id,
            fileSize: result!.bytes || buffer.length,
          });
      }
    );
    stream.end(buffer);
  });
}

export function getSignedDownloadUrl(publicId: string, expiresInSeconds = 300): string {
  if (!configured) {
    return `https://res.cloudinary.com/demo/raw/upload/${publicId}`;
  }

  return cloudinary.utils.private_download_url(publicId, '', {
    resource_type: 'raw',
    type: 'authenticated',
    expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
  });
}

export async function uploadAvatar(buffer: Buffer, userId: string): Promise<string> {
  if (!configured) {
    return `https://res.cloudinary.com/demo/image/upload/v1312461204/sample.jpg`;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'avatars',
        resource_type: 'image',
        format: 'webp',
        public_id: `avatar-${userId}`,
        overwrite: true,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result!.secure_url);
      }
    );
    stream.end(buffer);
  });
}
