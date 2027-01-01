export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/img') {
      const target = url.searchParams.get('url');
      if (!target) return new Response('Missing url', { status: 400 });
      try {
        const res = await fetch(target, { redirect: 'follow' });
        const headers = new Headers(res.headers);
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cache-Control', 'public, max-age=86400');
        return new Response(res.body, { status: res.status, headers });
      } catch {
        return new Response('Fetch error', { status: 502 });
      }
    }
    if (url.pathname === '/drive-folder') {
      const folderUrl = url.searchParams.get('url') || '';
      const m = folderUrl.match(/folders\/([a-zA-Z0-9_-]+)/);
      if (!m) return Response.json({ error: 'Enlace de carpeta inválido' }, { status: 400 });
      try {
        const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${m[1]}#list`, { redirect: 'follow' });
        const html = await res.text();
        const photos = [];
        const videos = [];
        const entryRe = /id="entry-([a-zA-Z0-9_-]+)"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
        let match;
        while ((match = entryRe.exec(html)) !== null) {
          const id = match[1];
          const name = match[2].trim();
          if (/\.(mp4|mov|webm|m4v|avi)$/i.test(name)) {
            videos.push({ id, name, url: `https://drive.google.com/file/d/${id}/preview` });
          } else if (/\.(jpe?g|png|webp|gif|bmp)$/i.test(name) || !/\.[a-z0-9]{2,5}$/i.test(name)) {
            photos.push({ id, name, url: `/img?url=${encodeURIComponent(`https://drive.google.com/thumbnail?id=${id}&sz=w1200`)}` });
          }
        }
        return Response.json({ photos, videos });
      } catch {
        return Response.json({ error: 'No se pudo leer la carpeta de Drive' }, { status: 502 });
      }
    }
    return env.ASSETS.fetch(request);
  }
};
