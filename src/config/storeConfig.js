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
    // Optional ISO deadline (e.g. '2026-12-20T18:00:00+03:00'); empty uses daysAheadFallback
    targetDate: '2026-12-02T16:31:13+03:00',
    daysAheadFallback: 2,
    // true = roll forward in daysAheadFallback-day cycles after expiry; false = stop at 00:00:00
    autoRepeat: false,
    // true = hide the occasion banner once countdown reaches 0; false = keep it visible at 00:00:00
    hideWhenExpired: false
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

export function resolveCountdownTarget(
  targetDate,
  daysFallback,
  now = Date.now(),
  autoRepeat = false
) {
  const safeDays = Math.max(0, Number(daysFallback) || 0);
  const cycleMs = Math.max(1, safeDays) * 86400000;

  if (targetDate) {
    const parsed = Date.parse(targetDate);
    if (!Number.isNaN(parsed)) {
      if (parsed > now || !autoRepeat) return parsed;
      const steps = Math.floor((now - parsed) / cycleMs) + 1;
      return parsed + steps * cycleMs;
    }
  }

  return now + safeDays * 86400000;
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
