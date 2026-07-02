import 'dotenv/config';
import { uploadCover, uploadEbook } from '../src/services/cloudinary';

async function main() {
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );

  const coverUrl = await uploadCover(png, 'test-cover.png');
  console.log('Cover upload OK');
  console.log('URL:', coverUrl);

  const ebook = await uploadEbook(
    Buffer.from('%PDF-1.4 test ebook upload'),
    'test-ebook.pdf',
    'pdf'
  );
  console.log('Ebook upload OK');
  console.log('Public ID:', ebook.publicId);
  console.log('Size (bytes):', ebook.fileSize);
}

main().catch((err) => {
  console.error('Upload failed:', err);
  process.exit(1);
});
