import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://nxxcslamfqqsjpvqyzoi.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_q111hdJqJ48CL9R2BGk93g_Xj67ccJ_';

export const isSupabaseConfigured = (): boolean => {
  const url: string = SUPABASE_URL;
  const key: string = SUPABASE_ANON_KEY;
  return Boolean(
    url &&
      key &&
      url !== 'YOUR_SUPABASE_URL' &&
      url.startsWith('https://')
  );
};

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export function compressImageToDataUrl(
  fileOrBlob: Blob,
  maxWidth = 1080,
  quality = 0.82
): Promise<{ dataUrl: string; blob: Blob }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('이미지 파일을 읽을 수 없습니다.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('유효한 이미지 형식이 아닙니다.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.round(img.width * scale);
        const targetHeight = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('캔버스 컨텍스트를 초기화할 수 없습니다.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        canvas.toBlob(
          (compressedBlob) => {
            resolve({
              dataUrl,
              blob: compressedBlob || fileOrBlob,
            });
          },
          'image/jpeg',
          quality
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

export async function uploadItemImage(
  fileOrBlob: Blob,
  label = 'item'
): Promise<{ url: string; storageSynced: boolean }> {
  const { dataUrl, blob } = await compressImageToDataUrl(fileOrBlob, 1080, 0.82);

  if (!isSupabaseConfigured()) {
    return { url: dataUrl, storageSynced: false };
  }

  try {
    const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '');
    const filePath = `uploads/${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${safeLabel}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from('item-images')
      .upload(filePath, blob, {
        contentType: 'image/jpeg',
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { url: dataUrl, storageSynced: false };
    }

    const { data: publicData } = supabase.storage
      .from('item-images')
      .getPublicUrl(filePath);

    if (publicData?.publicUrl) {
      return { url: publicData.publicUrl, storageSynced: true };
    }
    return { url: dataUrl, storageSynced: false };
  } catch {
    return { url: dataUrl, storageSynced: false };
  }
}
