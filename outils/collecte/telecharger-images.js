/**
 * Télécharge une liste d'images en une seule archive ZIP, depuis la page ouverte dans Chrome.
 *
 * Usage (agent, via l'outil javascript de Claude in Chrome) :
 *   1. Injecter ce fichier tel quel (il définit window.__telechargerImagesZip).
 *   2. await window.__telechargerImagesZip([{ url, name }], 'slug-source.zip')
 *      → { ok: [noms], failed: [{ name, url, error }], bytes }
 *   Le navigateur enregistre l'archive dans le dossier Téléchargements.
 *
 * - Aucune dépendance : ZIP « stocké » (sans compression, les JPEG sont déjà compressés), CRC-32 calculé ici.
 * - Les images sont récupérées sans cookies (credentials: 'omit') : les CDN publics (Instagram, Google)
 *   les servent avec CORS ouvert ; une image refusée est listée dans `failed` sans bloquer les autres.
 * - Noms de fichiers : seuls [a-z0-9._-] sont conservés ; l'extension est déduite du type MIME.
 */
(() => {
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  const crc32 = (bytes) => {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif', 'image/heic': 'heic' };

  const safeName = (name, mime) => {
    const base = String(name).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\.[a-z0-9]{2,5}$/, '').replace(/[^a-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'image';
    return `${base}.${EXT[mime] || 'jpg'}`;
  };

  const u16 = (v) => [v & 0xff, (v >>> 8) & 0xff];
  const u32 = (v) => [v & 0xff, (v >>> 8) & 0xff, (v >>> 16) & 0xff, (v >>> 24) & 0xff];

  function buildZip(files) {
    const enc = new TextEncoder();
    const chunks = [];
    const central = [];
    let offset = 0;
    for (const f of files) {
      const name = enc.encode(f.name);
      const crc = crc32(f.data);
      const size = f.data.length;
      // En-tête local : version 2.0, drapeau UTF-8 (bit 11), méthode 0 (stockage).
      const local = new Uint8Array([
        ...u32(0x04034b50), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
        ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0),
      ]);
      chunks.push(local, name, f.data);
      central.push(new Uint8Array([
        ...u32(0x02014b50), ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21),
        ...u32(crc), ...u32(size), ...u32(size), ...u16(name.length), ...u16(0), ...u16(0),
        ...u16(0), ...u16(0), ...u32(0), ...u32(offset),
      ]), name);
      offset += local.length + name.length + size;
    }
    const centralSize = central.reduce((s, c) => s + c.length, 0);
    const end = new Uint8Array([
      ...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length),
      ...u32(centralSize), ...u32(offset), ...u16(0),
    ]);
    return new Blob([...chunks, ...central, end], { type: 'application/zip' });
  }

  window.__telechargerImagesZip = async (items, zipName = 'images.zip', { concurrency = 4 } = {}) => {
    if (!Array.isArray(items) || items.length === 0) throw new Error('liste d’images vide');
    if (items.length > 400) throw new Error('400 images maximum par archive');
    const files = [];
    const failed = [];
    const used = new Set();
    let i = 0;

    const worker = async () => {
      while (i < items.length) {
        const item = items[i++];
        try {
          const res = await fetch(item.url, { credentials: 'omit', mode: 'cors', cache: 'no-store' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const mime = (res.headers.get('content-type') || '').split(';')[0].trim();
          if (!mime.startsWith('image/')) throw new Error(`type inattendu ${mime || '(vide)'}`);
          let name = safeName(item.name, mime);
          for (let n = 2; used.has(name); n++) name = name.replace(/(-\d+)?(\.[a-z]+)$/, `-${n}$2`);
          used.add(name);
          files.push({ name, url: item.url, data: new Uint8Array(await res.arrayBuffer()) });
        } catch (e) {
          failed.push({ name: item.name, url: item.url, error: String(e && e.message || e) });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));

    if (files.length === 0) return { ok: [], failed, bytes: 0 };
    // Index des sources dans l'archive, pour tracer chaque photo jusqu'à son URL d'origine.
    const index = new TextEncoder().encode(JSON.stringify(files.map((f) => ({ file: f.name, url: f.url })), null, 2));
    const blob = buildZip([...files, { name: 'index-sources.json', data: index }]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = zipName.endsWith('.zip') ? zipName : `${zipName}.zip`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 10_000);
    return { ok: files.map((f) => f.name), failed, bytes: blob.size };
  };
})();
