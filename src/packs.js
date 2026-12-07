// 4x4Tools-Wa-Audio-Stickers — Local Sticker Pack Library & Portable .4x4pack.zip Sharing
(() => {
  const WAAS = (window.WAAS = window.WAAS || {});
  const log = (lvl, ev, data) => (WAAS.log ? WAAS.log(lvl, ev, data) : console.debug(ev, data));
  const te = new TextEncoder();
  const td = new TextDecoder();

  const DB_NAME = "4x4tools-waas-packs";
  const DB_VER = 1;
  const MAX_PACK_STICKERS = 30; // WhatsApp standard pack cap

  // ---------------------------------------------------------------- IndexedDB (with memory fallback)
  let dbPromise = null;
  let memFallback = null;

  function openDB() {
    if (memFallback) return Promise.resolve(null);
    if (!dbPromise) {
      dbPromise = new Promise((resolve) => {
        if (typeof indexedDB === "undefined") {
          memFallback = { packs: new Map(), stickers: new Map() };
          return resolve(null);
        }
        try {
          const req = indexedDB.open(DB_NAME, DB_VER);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains("packs")) {
              db.createObjectStore("packs", { keyPath: "id" });
            }
            if (!db.objectStoreNames.contains("stickers")) {
              const st = db.createObjectStore("stickers", { keyPath: "id" });
              st.createIndex("packId", "packId", { unique: false });
            }
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => {
            log("warn", "packs:idb-fallback", req.error);
            memFallback = { packs: new Map(), stickers: new Map() };
            resolve(null);
          };
        } catch (e) {
          log("warn", "packs:idb-error", e);
          memFallback = { packs: new Map(), stickers: new Map() };
          resolve(null);
        }
      });
    }
    return dbPromise;
  }

  function idbReq(req) {
    return new Promise((resolve, reject) => {
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbTx(db, stores, mode, fn) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(stores, mode);
      let out;
      tx.oncomplete = () => resolve(out);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error || new Error("Transaction aborted"));
      Promise.resolve(fn(tx))
        .then((v) => {
          out = v;
        })
        .catch((e) => {
          try {
            tx.abort();
          } catch (e2) {}
          reject(e);
        });
    });
  }

  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10));
  const cleanStr = (s, max = 128) => String(s || "").trim().slice(0, max);

  // ---------------------------------------------------------------- Pack CRUD
  async function listPacks() {
    const db = await openDB();
    let packs, stickers;
    if (!db) {
      packs = [...memFallback.packs.values()];
      stickers = [...memFallback.stickers.values()];
    } else {
      const tx = db.transaction(["packs", "stickers"], "readonly");
      [packs, stickers] = await Promise.all([
        idbReq(tx.objectStore("packs").getAll()),
        idbReq(tx.objectStore("stickers").getAll()),
      ]);
    }
    const byPack = new Map();
    for (const s of stickers) {
      if (!byPack.has(s.packId)) byPack.set(s.packId, []);
      byPack.get(s.packId).push(s);
    }
    for (const list of byPack.values()) list.sort((a, b) => (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0));
    packs.sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
    return packs.map((p) => {
      const items = byPack.get(p.id) || [];
      return { ...p, count: items.length, coverWebp: items[0] ? items[0].webp : null };
    });
  }

  async function getPack(packId) {
    const db = await openDB();
    if (!db) {
      const pack = memFallback.packs.get(packId) || null;
      if (!pack) return null;
      const stickers = [...memFallback.stickers.values()]
        .filter((s) => s.packId === packId)
        .sort((a, b) => (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0));
      return { pack, stickers };
    }
    const tx = db.transaction(["packs", "stickers"], "readonly");
    const [pack, stickers] = await Promise.all([
      idbReq(tx.objectStore("packs").get(packId)),
      idbReq(tx.objectStore("stickers").index("packId").getAll(packId)),
    ]);
    if (!pack) return null;
    stickers.sort((a, b) => (a.order || 0) - (b.order || 0) || (a.createdAt || 0) - (b.createdAt || 0));
    return { pack, stickers };
  }

  async function createPack({ name, author = "" }) {
    name = cleanStr(name, 80);
    author = cleanStr(author, 80);
    if (!name) throw new Error("Pack name is required.");
    const now = Date.now();
    const pack = { id: uid(), name, author, createdAt: now, updatedAt: now };
    const db = await openDB();
    if (!db) {
      memFallback.packs.set(pack.id, pack);
    } else {
      await idbTx(db, ["packs"], "readwrite", (tx) => idbReq(tx.objectStore("packs").put(pack)));
    }
    log("info", "packs:created", { name: pack.name, author: pack.author });
    return pack;
  }

  async function updatePack(packId, { name, author }) {
    const got = await getPack(packId);
    if (!got) throw new Error("Pack not found.");
    const nextName = name != null ? cleanStr(name, 80) : got.pack.name;
    const nextAuthor = author != null ? cleanStr(author, 80) : got.pack.author;
    if (!nextName) throw new Error("Pack name cannot be empty.");
    const updated = { ...got.pack, name: nextName, author: nextAuthor, updatedAt: Date.now() };
    const db = await openDB();
    if (!db) {
      memFallback.packs.set(packId, updated);
    } else {
      await idbTx(db, ["packs"], "readwrite", (tx) => idbReq(tx.objectStore("packs").put(updated)));
    }
    log("info", "packs:updated", { name: updated.name, author: updated.author });
    return updated;
  }

  async function deletePack(packId) {
    const db = await openDB();
    if (!db) {
      memFallback.packs.delete(packId);
      for (const [k, v] of memFallback.stickers.entries()) if (v.packId === packId) memFallback.stickers.delete(k);
      return;
    }
    await idbTx(db, ["packs", "stickers"], "readwrite", async (tx) => {
      tx.objectStore("packs").delete(packId);
      const st = tx.objectStore("stickers");
      const items = await idbReq(st.index("packId").getAll(packId));
      for (const item of items) st.delete(item.id);
    });
    log("info", "packs:deleted", { packId });
  }

  async function addSticker(packId, { webp, ogg, info, name = "" }) {
    const got = await getPack(packId);
    if (!got) throw new Error("Pack not found.");
    if (got.stickers.length >= MAX_PACK_STICKERS) {
      throw new Error(`A pack can hold up to ${MAX_PACK_STICKERS} stickers (WhatsApp limit). Create another pack.`);
    }
    const { pack } = got;
    const emojis = WAAS.parseEmojis(info && info.emojis);
    const soundSha = (info && info.soundSha256) || (await WAAS._internals.sha256b64(new Uint8Array(await ogg.arrayBuffer())));
    // Ensure the stored WebP carries this pack's consistent sticker-pack-id, name, and author.
    const taggedWebp = await WAAS.retagWebp(webp, {
      packName: pack.name,
      publisher: pack.author,
      emojis,
      soundSha,
    });
    const now = Date.now();
    const maxOrder = got.stickers.reduce((m, s) => Math.max(m, s.order || 0), 0);
    const sticker = {
      id: uid(),
      packId,
      order: maxOrder + 1,
      name: cleanStr(name || `Sticker ${got.stickers.length + 1}`, 64),
      emojis,
      webp: taggedWebp,
      ogg,
      info: {
        ...(info || {}),
        webpBytes: taggedWebp.size,
        oggBytes: ogg.size,
        soundSha256: soundSha,
        packName: pack.name,
        publisher: pack.author,
        emojis,
      },
      createdAt: now,
    };
    const updatedPack = { ...pack, updatedAt: now };
    const db = await openDB();
    if (!db) {
      memFallback.stickers.set(sticker.id, sticker);
      memFallback.packs.set(packId, updatedPack);
    } else {
      await idbTx(db, ["packs", "stickers"], "readwrite", (tx) => {
        tx.objectStore("stickers").put(sticker);
        tx.objectStore("packs").put(updatedPack);
      });
    }
    log("info", "packs:sticker-added", { pack: pack.name, count: got.stickers.length + 1, name: sticker.name });
    return { sticker, count: got.stickers.length + 1 };
  }

  async function removeSticker(stickerId) {
    const db = await openDB();
    if (!db) {
      const s = memFallback.stickers.get(stickerId);
      memFallback.stickers.delete(stickerId);
      if (s && memFallback.packs.has(s.packId)) {
        memFallback.packs.get(s.packId).updatedAt = Date.now();
      }
      return;
    }
    await idbTx(db, ["packs", "stickers"], "readwrite", async (tx) => {
      const st = tx.objectStore("stickers");
      const item = await idbReq(st.get(stickerId));
      if (!item) return;
      st.delete(stickerId);
      const ps = tx.objectStore("packs");
      const p = await idbReq(ps.get(item.packId));
      if (p) ps.put({ ...p, updatedAt: Date.now() });
    });
    log("info", "packs:sticker-removed", { stickerId });
  }

  // Prepare a stored sticker with current pack metadata (in case the pack was renamed).
  async function prepareStickerForSend(pack, sticker) {
    const emojis = WAAS.parseEmojis(sticker.emojis || (sticker.info && sticker.info.emojis));
    const info = { ...(sticker.info || {}), emojis };
    let webp = sticker.webp;
    if ((info.packName || "") !== (pack.name || "") || (info.publisher || "") !== (pack.author || "")) {
      const soundSha = info.soundSha256 || (await WAAS._internals.sha256b64(new Uint8Array(await sticker.ogg.arrayBuffer())));
      webp = await WAAS.retagWebp(webp, { packName: pack.name, publisher: pack.author, emojis, soundSha });
      info.packName = pack.name;
      info.publisher = pack.author;
      info.soundSha256 = soundSha;
      info.webpBytes = webp.size;
    }
    info.audioSeconds = info.audioSeconds || Math.max(1, Math.round(info.audioDuration || info.duration || 1));
    info.side = info.side || 512;
    info.isAnimated = info.isAnimated !== false;
    return { webp, ogg: sticker.ogg, info };
  }

  // ---------------------------------------------------------------- Minimal ZIP Writer & Reader
  const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[i] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC32_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function concatBytes(parts) {
    const total = parts.reduce((a, p) => a + p.length, 0);
    const out = new Uint8Array(total);
    let o = 0;
    for (const p of parts) {
      out.set(p, o);
      o += p.length;
    }
    return out;
  }

  // Build standard PKZIP (STORE method 0, UTF-8 names) — fast & zero-overhead for WebP/Opus.
  function buildZip(files) {
    const locals = [];
    const centrals = [];
    let offset = 0;

    for (const f of files) {
      const nameBytes = te.encode(f.name);
      const data = f.data instanceof Uint8Array ? f.data : new Uint8Array(f.data);
      const crc = crc32(data);
      const len = data.length;

      const lfh = new Uint8Array(30 + nameBytes.length);
      const ldv = new DataView(lfh.buffer);
      ldv.setUint32(0, 0x04034b50, true);
      ldv.setUint16(4, 20, true);      // version needed
      ldv.setUint16(6, 0x0800, true);  // UTF-8 filename flag
      ldv.setUint16(8, 0, true);       // method 0 (STORE)
      ldv.setUint32(14, crc, true);
      ldv.setUint32(18, len, true);
      ldv.setUint32(22, len, true);
      ldv.setUint16(26, nameBytes.length, true);
      lfh.set(nameBytes, 30);

      locals.push(lfh, data);

      const cfh = new Uint8Array(46 + nameBytes.length);
      const cdv = new DataView(cfh.buffer);
      cdv.setUint32(0, 0x02014b50, true);
      cdv.setUint16(4, 20, true);
      cdv.setUint16(6, 20, true);
      cdv.setUint16(8, 0x0800, true);
      cdv.setUint16(10, 0, true);
      cdv.setUint32(16, crc, true);
      cdv.setUint32(20, len, true);
      cdv.setUint32(24, len, true);
      cdv.setUint16(28, nameBytes.length, true);
      cdv.setUint32(42, offset, true);
      cfh.set(nameBytes, 46);

      centrals.push(cfh);
      offset += lfh.length + data.length;
    }

    const cd = concatBytes(centrals);
    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(8, files.length, true);
    edv.setUint16(10, files.length, true);
    edv.setUint32(12, cd.length, true);
    edv.setUint32(16, offset, true);

    return new Blob([concatBytes([...locals, cd, eocd])], { type: "application/zip" });
  }

  async function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Browser does not support DecompressionStream for compressed ZIP entries.");
    }
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    return new Uint8Array(await new Response(ds.readable).arrayBuffer());
  }

  async function readZip(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

    // Locate End of Central Directory (0x06054b50) scanning backward from end of file.
    let eocdOff = -1;
    const minOff = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocdOff = i;
        break;
      }
    }
    if (eocdOff < 0) throw new Error("Not a valid pack ZIP file.");

    const count = dv.getUint16(eocdOff + 10, true);
    let ptr = dv.getUint32(eocdOff + 16, true);
    const entries = new Map();

    for (let i = 0; i < count; i++) {
      if (ptr + 46 > bytes.length || dv.getUint32(ptr, true) !== 0x02014b50) {
        throw new Error("Corrupted ZIP central directory.");
      }
      const method = dv.getUint16(ptr + 10, true);
      const compSize = dv.getUint32(ptr + 20, true);
      const nameLen = dv.getUint16(ptr + 28, true);
      const extraLen = dv.getUint16(ptr + 30, true);
      const commentLen = dv.getUint16(ptr + 32, true);
      const localOff = dv.getUint32(ptr + 42, true);
      const name = td.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen)).replace(/^\/+/, "");
      ptr += 46 + nameLen + extraLen + commentLen;

      if (localOff + 30 > bytes.length || dv.getUint32(localOff, true) !== 0x04034b50) continue;
      const lNameLen = dv.getUint16(localOff + 26, true);
      const lExtraLen = dv.getUint16(localOff + 28, true);
      const dataStart = localOff + 30 + lNameLen + lExtraLen;
      const raw = bytes.subarray(dataStart, dataStart + compSize);

      let data;
      if (method === 0) data = raw.slice();
      else if (method === 8) data = await inflateRaw(raw);
      else throw new Error(`Unsupported ZIP compression method (${method}) for ${name}.`);

      entries.set(name, data);
    }
    return entries;
  }

  // ---------------------------------------------------------------- Export & Import Pack (.4x4pack.zip)
  function safeFileSlug(s, fallback = "sticker") {
    return (
      String(s || "")
        .normalize("NFKD")
        .replace(/[^a-zA-Z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || fallback
    );
  }

  async function makeTrayPng(webpBlob) {
    try {
      const bmp = await createImageBitmap(webpBlob);
      const c = new OffscreenCanvas(96, 96);
      const ctx = c.getContext("2d");
      const s = Math.min(96 / bmp.width, 96 / bmp.height);
      const w = bmp.width * s;
      const h = bmp.height * s;
      ctx.drawImage(bmp, (96 - w) / 2, (96 - h) / 2, w, h);
      bmp.close();
      return new Uint8Array(await (await c.convertToBlob({ type: "image/png" })).arrayBuffer());
    } catch (e) {
      return null;
    }
  }

  async function exportPackZip(packId) {
    const got = await getPack(packId);
    if (!got) throw new Error("Pack not found.");
    if (!got.stickers.length) throw new Error("Add at least one sticker before exporting.");

    const { pack, stickers } = got;
    const files = [];
    const manifestItems = [];

    for (let i = 0; i < stickers.length; i++) {
      const st = stickers[i];
      const prep = await prepareStickerForSend(pack, st);
      const slug = String(i + 1).padStart(2, "0") + "_" + safeFileSlug(st.name, "sticker");
      const webpPath = `stickers/${slug}.webp`;
      const oggPath = `stickers/${slug}.ogg`;
      const webpBytes = new Uint8Array(await prep.webp.arrayBuffer());
      const oggBytes = new Uint8Array(await prep.ogg.arrayBuffer());

      files.push({ name: webpPath, data: webpBytes });
      files.push({ name: oggPath, data: oggBytes });
      manifestItems.push({
        name: st.name,
        webp: webpPath,
        ogg: oggPath,
        emojis: prep.info.emojis || ["🔊"],
        side: prep.info.side || 512,
        fps: prep.info.fps || null,
        isAnimated: prep.info.isAnimated !== false,
        duration: prep.info.duration || prep.info.audioDuration || 1,
        audioDuration: prep.info.audioDuration || prep.info.duration || 1,
        audioSeconds: prep.info.audioSeconds || 1,
        audioKbps: prep.info.audioKbps || 48,
        soundSha256: prep.info.soundSha256 || "",
      });
    }

    const tray = await makeTrayPng(stickers[0].webp);
    if (tray) files.push({ name: "tray.png", data: tray });

    const manifest = {
      format: "4x4tools-audio-sticker-pack",
      version: 1,
      name: pack.name,
      author: pack.author,
      exportedAt: new Date().toISOString(),
      stickers: manifestItems,
    };
    files.unshift({ name: "pack.json", data: te.encode(JSON.stringify(manifest, null, 2)) });

    const blob = buildZip(files);
    const filename = safeFileSlug(pack.name, "audio-pack") + ".4x4pack.zip";
    log("info", "packs:exported", { name: pack.name, stickers: stickers.length, bytes: blob.size });
    return { blob, filename, count: stickers.length };
  }

  function isPackFile(file) {
    if (!file) return false;
    return /\.4x4pack(\.zip)?$/i.test(file.name || "") || (/\.zip$/i.test(file.name || "") && /pack/i.test(file.name || ""));
  }

  async function importPackZip(file) {
    const entries = await readZip(await file.arrayBuffer());
    // Allow pack.json at root or inside a single top-level folder
    let prefix = "";
    let manifestBytes = entries.get("pack.json");
    if (!manifestBytes) {
      for (const [k, v] of entries.entries()) {
        if (k.endsWith("/pack.json")) {
          prefix = k.slice(0, -"pack.json".length);
          manifestBytes = v;
          break;
        }
      }
    }
    if (!manifestBytes) {
      throw new Error("Invalid pack file: missing pack.json.");
    }
    const manifest = JSON.parse(td.decode(manifestBytes));
    if (!manifest || !Array.isArray(manifest.stickers) || !manifest.stickers.length) {
      throw new Error("This pack archive contains no stickers.");
    }

    const packName = cleanStr(manifest.name || file.name.replace(/\.4x4pack(\.zip)?$|\.zip$/i, ""), 80) || "Imported Pack";
    const packAuthor = cleanStr(manifest.author || "", 80);
    const pack = await createPack({ name: packName, author: packAuthor });

    let imported = 0;
    for (const item of manifest.stickers.slice(0, MAX_PACK_STICKERS)) {
      const wBytes = entries.get(prefix + item.webp) || entries.get(item.webp);
      const oBytes = entries.get(prefix + item.ogg) || entries.get(item.ogg);
      if (!wBytes || !oBytes) continue;
      const webp = new Blob([wBytes], { type: "image/webp" });
      const ogg = new Blob([oBytes], { type: "audio/ogg; codecs=opus" });
      await addSticker(pack.id, {
        webp,
        ogg,
        name: item.name || `Sticker ${imported + 1}`,
        info: {
          emojis: item.emojis || ["🔊"],
          side: item.side || 512,
          fps: item.fps || null,
          isAnimated: item.isAnimated !== false,
          duration: item.duration || item.audioDuration || 1,
          audioDuration: item.audioDuration || item.duration || 1,
          audioSeconds: item.audioSeconds || Math.max(1, Math.round(item.audioDuration || 1)),
          audioKbps: item.audioKbps || 48,
          soundSha256: item.soundSha256 || "",
        },
      });
      imported++;
    }
    if (!imported) {
      await deletePack(pack.id);
      throw new Error("Could not find valid .webp/.ogg sticker files inside this pack.");
    }
    log("info", "packs:imported", { name: pack.name, count: imported });
    return { pack, count: imported };
  }

  WAAS.packs = {
    MAX_PACK_STICKERS,
    list: listPacks,
    get: getPack,
    create: createPack,
    update: updatePack,
    delete: deletePack,
    addSticker,
    removeSticker,
    prepareStickerForSend,
    exportZip: exportPackZip,
    importZip: importPackZip,
    isPackFile,
    _zip: { buildZip, readZip, crc32 },
  };
})();
