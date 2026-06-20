const toDataUrlViaCanvas = (url) => new Promise((resolve, reject) => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    } catch {
      reject(new Error('Impossible de convertir l\'image'));
    }
  };
  img.onerror = () => reject(new Error('Image inaccessible'));
  img.src = url;
});

export const loadImageAsDataUrl = async (url) => {
  const trimmed = url?.trim();
  if (!trimmed) return null;

  try {
    const res = await fetch(trimmed, { mode: 'cors' });
    if (!res.ok) throw new Error('fetch failed');
    const blob = await res.blob();
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch {
    try {
      return await toDataUrlViaCanvas(trimmed);
    } catch {
      return null;
    }
  }
};

export const getImageFormat = (dataUrl) => (dataUrl?.includes('image/png') ? 'PNG' : 'JPEG');
