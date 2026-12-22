import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const all = import.meta.glob<{ default: ImageMetadata }>('/content/images/*.{jpg,jpeg,png,webp,gif,avif,JPG,JPEG,PNG}');

/** Looks up a file in content/images; a wrong name stops the build with a clear message. */
export async function findImage(name: string, usedIn = ''): Promise<ImageMetadata> {
  const load = all[`/content/images/${name.replace(/^\/?(content\/)?images\//, '')}`];
  if (!load) throw new Error(`Image "${name}" ${usedIn && `(used in ${usedIn}) `}is not in content/images.`);
  return (await load()).default;
}

export async function bodyImage(name: string) {
  if (/^https?:/.test(name)) throw new Error(`Upload the image ${name} to content/images and use its file name.`);
  const src = await findImage(name);
  const out = await getImage({ src, width: Math.min(src.width, 1200), format: 'webp' });
  return { src: out.src, width: Number(out.attributes.width), height: Number(out.attributes.height) };
}
