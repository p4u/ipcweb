import { Marked } from 'marked';
import { asset, href, langs } from './i18n';
import { parseVideo } from './youtube.mjs';
import { bodyImage } from './images';

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/<[^>]+>|\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export interface Heading { depth: number; text: string; id: string }

function localLink(url: string, lang: string) {
  if (url.startsWith('www.')) return `https://${url}`;
  if (/^[a-z][\w+.-]*:/i.test(url) && !/^(https?|mailto|tel):/i.test(url)) throw new Error(`The link "${url}" is not a web address.`);
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  if (/\.\w+$/.test(url.split(/[?#]/)[0]) || langs.includes(url.split('/')[1])) return asset(url);
  return href(lang, url);
}

/**
 * Renders a content file's Markdown. A YouTube address alone on a line becomes
 * a player, and links starting with "/" stay in the reader's language.
 */
export async function renderMarkdown(source: string, lang: string, file = 'the text') {
  try {
    return await render(source, lang);
  } catch (e) {
    // marked adds a request to report the error to its authors.
    throw new Error(`${file}: ${(e as Error).message.split('\nPlease report')[0]}`);
  }
}

async function render(source: string, lang: string) {
  const headings: Heading[] = [];
  const images = new Map<string, { src: string; width: number; height: number }>();
  const marked = new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type === 'image') images.set(token.href, await bodyImage(token.href));
    },
    renderer: {
      html({ text }) {
        if (/^\s*<!--/.test(text)) return '';
        throw new Error(`Remove the HTML code ${text.trim().slice(0, 60)}`);
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const text = html.replace(/<[^>]+>/g, '');
        const root = slugify(text) || 'section';
        let id = root;
        for (let n = 2; headings.some((h) => h.id === id); n++) id = `${root}-${n}`;
        headings.push({ depth, text, id });
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
      link({ href: url, tokens }) {
        const external = /^https?:/.test(url) ? ' rel="noopener"' : '';
        return `<a href="${esc(localLink(url, lang))}"${external}>${this.parser.parseInline(tokens)}</a>`;
      },
      image({ href: url, text }) {
        const img = images.get(url)!;
        return `<img src="${img.src}" width="${img.width}" height="${img.height}" alt="${esc(text)}" loading="lazy" decoding="async">`;
      },
      paragraph({ tokens, text }) {
        const video = /^\S+$/.test(text.trim()) ? parseVideo(text.trim()) : null;
        if (video) return videoHtml(video, '');
        // "**Section 7.**" can be linked and cited as #article-i-7.
        const section = /^\*\*\p{L}+ (\d+)\./u.exec(text)?.[1];
        const parent = headings.findLast((h) => h.depth === 2)?.id;
        const id = section && parent ? ` id="${parent}-${section}"` : '';
        return `<p${id}>${this.parser.parseInline(tokens)}</p>\n`;
      },
    },
  });
  return { html: await marked.parse(source), headings };
}

/** Click-to-load player: nothing is requested from YouTube but the thumbnail. */
export function videoHtml(video: NonNullable<ReturnType<typeof parseVideo>>, title: string) {
  const poster = video.thumbnail ? `<img src="${video.thumbnail}" alt="" loading="lazy" width="480" height="360">` : '';
  return `<a class="video" href="${esc(video.watch)}" data-embed="${esc(video.embed)}" aria-label="${esc(title || 'YouTube')}">${poster}<span class="video-play" aria-hidden="true"></span></a>\n`;
}

/** Plain text of a Markdown source, for descriptions and llms-full.txt. */
export function plainText(source: string) {
  return source
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^https?:\/\/\S+$/gm, '')
    .replace(/^\s*(#{1,6}|>|-|\d+\.)\s+/gm, '')
    .replace(/\\([*_#.\-])/g, '$1')
    .replace(/\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function excerpt(source: string, max = 155) {
  const text = plainText(source);
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}
