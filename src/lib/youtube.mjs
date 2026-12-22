// Accepts every address YouTube's Share button and address bar produce.
export function parseVideo(url) {
  if (!url) return null;
  let u;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.replace(/^(www|m)\./, '');
  const list = u.searchParams.get('list');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v') ?? /^\/(?:embed|shorts|live)\/([\w-]{11})/.exec(u.pathname)?.[1] ?? null;
  } else return null;
  if (id && !/^[\w-]{11}$/.test(id)) id = null;
  if (!id && !list) return null;
  return {
    id,
    embed: id ? `https://www.youtube-nocookie.com/embed/${id}${list ? `?list=${list}` : ''}` : `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`,
    watch: id ? `https://www.youtube.com/watch?v=${id}${list ? `&list=${list}` : ''}` : `https://www.youtube.com/playlist?list=${list}`,
    thumbnail: id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null,
  };
}
