// Central store configuration — update your brand, campus, and contact channels in one file.
export const storeConfig = {
  brandName: 'TGstore',
  tagline: 'Campus Delivery • Free',
  campusName: 'Main Campus',
  currency: 'ETB',
  phoneDisplay: '+251 911 000 000',
  phoneHref: 'tel:+251911000000',
  telegramHandle: '@tgstore_campus',
  telegramUrl: 'https://t.me/tgstore_campus',
  whatsappNumber: '251911000000',
  whatsappUrl: 'https://wa.me/251911000000',
  brandAssets: {
    logoLight: '/brand/logo-light.png',
    logoDark: '/brand/logo-dark.png'
  },
  hero: {
    badge: 'Seasonal Craft Edition',
    title: 'Handmade Floral Bouquets & Valentine’s Sets',
    subtitle: 'Eco-friendly textured paper creations, individually creased and delivered free to your dorm.',
    startingPrice: 'From 25 ETB',
    image: '/uploads/seed/valentine-box.jpg'
  },
  occasionBanner: {
    badge: 'Limited Season Batch',
    title: "Valentine's & Semester Gifting",
    subtitle: 'Dorm pre-orders close 24 hours prior to our campus holiday delivery run.',
    ctaLabel: "View Valentine's Specials",
    targetCategory: 'valentines',
    // Set target ISO date for countdown; automatically rolls forward if in the past
    daysAheadFallback: 4
  }
};

const rawApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const API_BASE_URL =
  rawApiBase && !/^https?:\/\//i.test(rawApiBase) && !rawApiBase.startsWith('/')
    ? `https://${rawApiBase}`
    : rawApiBase;

export function resolveImageUrl(path) {
  if (!path) return '/uploads/seed/rose-bouquet.jpg';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:') || path.startsWith('blob:')) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function isVideoMedia(media) {
  if (!media) return false;
  if (typeof media === 'object') {
    if (media.media_type === 'video') return true;
    if (media.type && media.type.startsWith('video/')) return true;
    return /\.(mp4|webm|mov)(\?.*)?$/i.test(media.image_url || media.url || '');
  }
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(media);
}
