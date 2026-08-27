import { supabase } from '../config/supabase.js';

/**
 * Upload crop diagnostic image to Supabase Storage bucket 'crop-images'
 */
export const uploadDiagnosticImage = async (userId, fileBuffer, originalName, mimeType) => {
  const extension = originalName.split('.').pop() || 'jpg';
  const filePath = `${userId}/${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${extension}`;

  const { data, error } = await supabase.storage
    .from('crop-images')
    .upload(filePath, fileBuffer, {
      contentType: mimeType,
      cacheControl: '3600',
      upsert: true
    });

  if (error) {
    console.error("Supabase Storage Upload Error:", error);
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data: { publicUrl } } = supabase.storage
    .from('crop-images')
    .getPublicUrl(filePath);

  return publicUrl;
};
