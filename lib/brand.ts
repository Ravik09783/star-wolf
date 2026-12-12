/**
 * Built-in brand mark: the Star Wolf emblem (star + wolf + swoosh) in orange and white on a
 * transparent background. It needs a dark backing (ink), so the light header shows it inside an
 * ink badge. Used when no logo is uploaded in Settings → Brand (`brand.logo_url` still wins).
 * Source art: the full logo with its wordmark; only the emblem is used on the site.
 */
export const BRAND_EMBLEM = {
  src: '/brand/star-wolf-emblem.png',
  width: 320,
  height: 182,
} as const;

/** The name that goes with the emblem. */
export const BRAND_NAME = 'Star Wolf';

/**
 * The brand name to show next to the emblem: the one saved in Settings → Brand, or BRAND_NAME while
 * the settings still hold the "Your Brand" placeholder (a placeholder beside the real emblem looks fake).
 */
export function brandName(saved: string | null | undefined, isPlaceholder = false): string {
  const name = saved?.trim();
  return !name || isPlaceholder || name === 'Your Brand' ? BRAND_NAME : name;
}
