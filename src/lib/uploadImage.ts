import { supabase } from './supabaseClient';

export const MAX_PROPERTY_IMAGES = 10;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function validateImageFile(file: File) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  const allowedExtensions = new Set(['jpg', 'jpeg', 'png', 'webp']);

  if (!extension || !allowedExtensions.has(extension)) {
    throw new Error('Formato de imagen no permitido. Usá JPG, PNG o WebP.');
  }
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('El tipo MIME de la imagen no es válido.');
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('Cada imagen debe pesar como máximo 10 MB.');
  }
}

export async function uploadImageToSupabase(file: File, propiedadId: string | number) {
  const fileExt = file.name.split('.').pop();
  validateImageFile(file);
  const fileName = `${propiedadId}/${Date.now()}.${fileExt}`;
  const filePath = `propiedades/${fileName}`;

  const { data, error } = await supabase.storage
    .from('propiedades-inmobiliaria')
    .upload(filePath, file);

  if (error) throw error;

  // Obtener URL pública
  const { data: publicUrlData } = supabase
    .storage
    .from('propiedades-inmobiliaria')
    .getPublicUrl(filePath);

  return publicUrlData.publicUrl;
}


// Imagenes del contenido institucional: mismo bucket, carpeta contenido/.
export async function uploadSiteImage(file: File, section: string) {
  validateImageFile(file);
  const fileExt = file.name.split('.').pop()!.toLowerCase();
  const filePath = `contenido/${section}/${Date.now()}.${fileExt}`;
  const bucket = supabase.storage.from('propiedades-inmobiliaria');

  const { error } = await bucket.upload(filePath, file);
  if (error) throw error;

  return bucket.getPublicUrl(filePath).data.publicUrl;
}
