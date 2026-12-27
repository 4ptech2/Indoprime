/** The kit's pictures, by file name: picture('pool-towels.jpg') or picture('borders/rib.jpg'). */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('../assets/images/**/*.jpg', { eager: true });

export function picture(name: string) {
  const file = files[`../assets/images/${name}`];
  if (!file) throw new Error(`There is no picture called ${name} in src/assets/images.`);
  return file.default;
}
