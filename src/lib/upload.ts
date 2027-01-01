import { MEDIA_BUCKET, supabase } from './supabase';

const MAX_BYTES = 25 * 1024 * 1024;

function safeName(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9._-]/g, '_');
  return clean.slice(-80) || 'file';
}

export async function uploadMedia(file: Blob, userId: string, folder: string, filename?: string): Promise<string> {
  if (file.size > MAX_BYTES) throw new Error('File is larger than 25 MB.');
  if (file.size === 0) throw new Error('The selected file is empty.');
  const rawName = filename || ('name' in file && typeof (file as File).name === 'string' ? (file as File).name : 'upload.bin');
  const ext = rawName.includes('.') ? rawName.slice(rawName.lastIndexOf('.')) : '';
  const path = `${userId}/${folder}/${crypto.randomUUID()}${ext ? safeName(ext) : ''}`;
  const contentType = file.type || 'application/octet-stream';
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    contentType,
    upsert: false,
    cacheControl: '31536000',
  });
  if (error) throw new Error(error.message);
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}
