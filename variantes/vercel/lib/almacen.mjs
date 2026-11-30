/*
  Almacenamiento de los intentos de práctica.

  Producción: Vercel Blob privado (mismo proyecto y cuenta que la web).
  - Cada intento es un archivo JSON con sus acciones: {project}/intentos/{fecha}/{session}.json
  - Nunca se reescribe "a ciegas": cada guardado usa el ETag del archivo (ifMatch);
    si otra petición guardó antes, esta reintenta con los datos frescos.
  - El tablero lista los archivos del proyecto y descarga solo esos archivos:
    no hace una lectura por acción.

  Prueba local: cinta de archivos con la misma interfaz, activada solo con MODO_LOCAL=1.
  En Vercel esa variable no existe, así que producción nunca usa el disco.
*/
import { put, get, list, BlobPreconditionFailedError } from '@vercel/blob';

function almacenBlob() {
  return {
    tipo: 'vercel-blob',
    async leer(pathname) {
      const r = await get(pathname, { access: 'private', useCache: false });
      if (!r || r.statusCode !== 200) return null;
      // Blob puede devolver ETag débil (W/"...") al leer; ifMatch exige el fuerte.
      return { texto: await new Response(r.stream).text(), etag: String(r.blob.etag || "").replace(/^W\//, "") };
    },
    async poner(pathname, texto, etag) {
      try {
        const r = await put(pathname, texto, {
          access: 'private',
          contentType: 'application/json; charset=utf-8',
          addRandomSuffix: false,
          allowOverwrite: Boolean(etag),
          ...(etag ? { ifMatch: etag } : {})
        });
        return { ok: true, etag: r.etag };
      } catch (e) {
        if (e instanceof BlobPreconditionFailedError) return { conflicto: true };
        if (/already exists|precondition/i.test(e.message || '')) return { conflicto: true };
        throw e;
      }
    },
    async listar(prefijo, limite = 1000) {
      const salida = [];
      let cursor;
      do {
        const r = await list({ prefix: prefijo, limit: Math.min(limite, 1000), cursor });
        for (const b of r.blobs) salida.push({ pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt });
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor && salida.length < limite);
      return salida;
    }
  };
}

function almacenLocal(dir) {
  const fsPromises = async () => import('node:fs/promises');
  const rutaDe = (p) => dir + '/' + p.replace(/^\/+/, '');
  const hash = async (texto) => {
    const { createHash } = await import('node:crypto');
    return createHash('sha1').update(texto).digest('hex');
  };

  // Bloqueo cooperativo entre peticiones del mismo proceso/servidor local.
  // En Vercel Blob la garantía equivalente la da el ETag (ifMatch).
  async function conBloqueo(clave, fn) {
    const { mkdir, rm } = await fsPromises();
    const { dirname } = await import('node:path');
    const lock = dir + '/.locks/' + clave.replace(/[^a-zA-Z0-9.-]/g, '_') + '.lock';
    await mkdir(dirname(lock), { recursive: true });
    let tomado = false;
    for (let i = 0; i < 400; i++) {
      try { await mkdir(lock); tomado = true; break; }
      catch (e) {
        if (e.code !== 'EEXIST') throw e;
        await new Promise(r => setTimeout(r, 5 + Math.random() * 10));
      }
    }
    if (!tomado) throw new Error('No se pudo bloquear el archivo de prueba');
    try { return await fn(); } finally { await rm(lock, { recursive: true, force: true }); }
  }

  return {
    tipo: 'local-solo-pruebas',
    async leer(pathname) {
      const { readFile } = await fsPromises();
      try {
        const texto = await readFile(rutaDe(pathname), 'utf8');
        return { texto, etag: await hash(texto) };
      } catch (e) {
        if (e.code === 'ENOENT') return null;
        throw e;
      }
    },
    async poner(pathname, texto, etag) {
      const { mkdir, writeFile, rename, readFile, rm } = await fsPromises();
      const { dirname } = await import('node:path');
      return conBloqueo(pathname, async () => {
        const destino = rutaDe(pathname);
        await mkdir(dirname(destino), { recursive: true });
        if (etag) {
          let actual;
          try { actual = await hash(await readFile(destino, 'utf8')); } catch { return { conflicto: true }; }
          if (actual !== etag) return { conflicto: true };
        } else {
          try { await readFile(destino); return { conflicto: true }; } catch {}
        }
        const temporal = destino + '.tmp-' + Math.random().toString(36).slice(2);
        await writeFile(temporal, texto);
        await rename(temporal, destino);
        return { ok: true, etag: await hash(texto) };
      });
    },
    async listar(prefijo, limite = 1000) {
      const { readdir, stat } = await fsPromises();
      const prefijoLimpio = prefijo.replace(/^\/+/, '').replace(/\/$/, '');
      const base = dir + '/' + prefijoLimpio;
      const salida = [];
      const recorrer = async (carpeta, relativo) => {
        let entradas = [];
        try { entradas = await readdir(carpeta, { withFileTypes: true }); } catch { return; }
        for (const e of entradas) {
          if (e.name.startsWith('.') || e.name.includes('.tmp-')) continue;
          const p = carpeta + '/' + e.name;
          const rel = relativo + '/' + e.name;
          if (e.isDirectory()) await recorrer(p, rel);
          else salida.push({ pathname: prefijoLimpio + rel, size: (await stat(p)).size, uploadedAt: (await stat(p)).mtime });
        }
      };
      await recorrer(base, '');
      return salida.sort((a, b) => a.pathname.localeCompare(b.pathname)).slice(0, limite);
    }
  };
}

let guardado = globalThis.__diplomadoAlmacen || null;

export function almacen() {
  if (guardado) return guardado;
  if (process.env.MODO_LOCAL === '1' && process.env.ALMACEN_LOCAL_DIR) {
    guardado = almacenLocal(process.env.ALMACEN_LOCAL_DIR);
  } else {
    guardado = almacenBlob();
  }
  globalThis.__diplomadoAlmacen = guardado;
  return guardado;
}
