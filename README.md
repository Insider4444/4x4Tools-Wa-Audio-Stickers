<p align="center">
  <img src="icons/icon-128.png" width="88" height="88" alt="4x4Tools-Wa-Audio-Stickers">
</p>

<h1 align="center">4x4Tools-Wa-Audio-Stickers</h1>

<p align="center">
  Browser extension for creating and sending WhatsApp audio stickers directly inside WhatsApp Web. Everything encodes locally in the browser with WebCodecs, WebAudio, and OffscreenCanvas.
</p>

## What It Does

- **Video & Load from X:** Trim any local video clip with its original sound, or paste an X (Twitter) post link (`x.com`, `twitter.com`, `fxtwitter.com`, `fixupx.com`, `vxtwitter.com`, `fixvx.com`) via the **Load from X** box or `Ctrl+V` to import the video directly into the crop & trim stage.
- **Image + Audio:** Pair a static image (or `Ctrl+V` pasted screenshot) with any trimmed audio file or video soundtrack.
- **GIF / Mix:** Pair a GIF, animated WebP, APNG, or muted video with custom audio, with options to keep independent lengths, loop, freeze the last frame, or match visual speed to the audio.
- **Packs & Sharing:** Create local audio sticker packs (up to 30 stickers per pack), preview and send individual stickers or **Send All** directly to a WhatsApp chat so everyone receives playable audio stickers, and export/import portable `.4x4pack.zip` archives to share entire packs with other users.

## Controls & Workflow

- **Interactive crop & transform stage:** Drag 8 corner and edge handles to freely crop any video, image, or GIF, pan inside the crop box, lock aspect ratios (`Free`, `1:1`, `4:3`, `3:4`), rotate `90°`, mirror (`Flip H` / `Flip V`), and toggle a live pixel-accurate `Preview` canvas.
- **Timeline trimmer:** Waveform display on both audio and video tracks, dual trim handles, draggable selection window, quick duration presets (`Full`, `3s`, `5s`, `10s`, `15s`), Loop toggle, and keyboard shortcuts (`Space` play/pause, `I`/`O` set in/out, `←`/`→` step frames, `Esc` close).
- **Framing, studio effects & audio:**
  - **Layout & shape:** `Fit` (transparent), `Fill`, `Blur`, `Color` backdrop, or `Stretch`; `Square`, `Rounded`, `Squircle`, or `Circle` shapes; die-cut / frame `Outline` (`Thin`, `Medium`, `Bold` in any color) and canvas `Padding`.
  - **Effects:** Multi-line text `Caption` (`Outline`, `Yellow`, or `Dark Box` at `Top`/`Middle`/`Bottom`), `Remove BG` chroma/color key (with `Green`/`White`/`Black` presets or click-on-frame color sampling), `Filters` (brightness, contrast, color saturation), and `Motion` (`0.5×`–`2×` playback speed, `Boomerang`, and `Reverse`).
  - **Audio:** Live volume preview (`50%`–`250%`), peak normalization with soft limiting, `No Fade` / `Click-free` / `Smooth` edge fades, and selectable Opus bitrates.
- **Output quality:** Select `Auto`, `Max Res`, `Max FPS`, `Balanced`, `Compact`, or `Custom` (`512`–`192 px`, `30`–`8 fps`, and `1 MB` / `500 KB` / `300 KB` size ceilings), with optional on-demand size estimation (`Check Sizes` and `Size Table`). Audio-only edits reuse encoded WebP frames and update in milliseconds.
- **Preview & send:** Click the sticker preview to test synced animation and audio, tag optional Pack Name, Author, and Emoji metadata, add to a local pack, send to Active Chat or My Chat (You), open WhatsApp's Forward dialog, or download the `.webp` and `.ogg` files.

## Install

Requires a desktop Chromium browser with WebCodecs (`Chrome`, `Edge`, or `Brave`).

1. Download the latest ZIP from [Releases](https://github.com/Insider4444/4x4Tools-Wa-Audio-Stickers/releases/latest) and extract it, or clone this repository:
   ```bash
   git clone https://github.com/Insider4444/4x4Tools-Wa-Audio-Stickers.git
   ```
2. Open `chrome://extensions` (or `edge://extensions` / `brave://extensions`).
3. Turn on **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`.
4. Open [web.whatsapp.com](https://web.whatsapp.com) (refresh the tab if it was already open) and click the **4×4** toolbar icon.

## How It Works

A WhatsApp audio sticker message links two separate media payloads:

1. **WebP sticker (`≤ 1 MB`):** Animated or static WebP with a big-endian TIFF EXIF chunk containing tag `0x5741` (`"WA"`). Its UTF-8 JSON payload stores `sticker-pack-id`, `sticker-pack-name`, `sticker-pack-publisher`, `emojis`, and `sound-sha256` (the base64 SHA-256 digest of the unencrypted audio).
2. **Ogg/Opus audio (`≤ 1 MB`):** Mono 48 kHz Opus audio encrypted and uploaded as WhatsApp audio media and attached to the sticker via `stickerAudio`.

### Architecture

- **`src/convert.js`:** Probes video (including `Infinity`-duration WebM streams and non-zero start timestamps), decodes animations with `ImageDecoder`, renders frames on `OffscreenCanvas`, merges perceptually identical adjacent frames, estimates WebP sizes from 16 golden-ratio samples, builds compliant `VP8X`/`ANIM`/`ANMF` (`≥ 10 ms` per frame) + `EXIF` WebP files, extracts mono 48 kHz PCM via `OfflineAudioContext` (with a silent `MediaElementSource` + `MediaRecorder` fallback for unsupported video containers), encodes Opus via WebCodecs `AudioEncoder`, and writes RFC 3533 / RFC 7845 Ogg pages verified with `decodeAudioData`.
- **`src/packs.js`:** Persists audio sticker packs (`.webp` + `.ogg` blobs and metadata) in IndexedDB, keeps `sticker-pack-id` EXIF metadata consistent across pack members, and includes a zero-dependency PKZIP writer/reader (`STORE` & `DEFLATE`) for exporting and importing `.4x4pack.zip` bundles (with `pack.json`, `tray.png`, and `stickers/*.webp` + `*.ogg`).
- **`src/wa.js` & `src/main.js`:** Runs in the `MAIN` world on `web.whatsapp.com`, activates local sound sticker creation/consumption/playback flags, uploads encrypted audio via WhatsApp's internal upload manager (with `AbortSignal` cancellation and retry), sends single stickers or entire packs sequentially via `MediaPrep`, and invokes `ForwardMessageFlowLoadable`.
- **`src/ui.js`:** Mounts a self-contained Shadow DOM modal using `createElement` / `createElementNS` only (zero `innerHTML`, fully compatible with WhatsApp Web's strict Trusted Types policy).
- **`src/xlink.js` & `background.js`:** Handles optional X (Twitter) link imports via the MV3 service worker (since WhatsApp Web's CSP blocks direct page fetches), looking up post metadata on `cdn.syndication.twimg.com` (falling back to `api.fxtwitter.com`) and streaming MP4s from `video.twimg.com` with `credentials: "omit"`, `referrerPolicy: "no-referrer"`, redirect host checks, a 40 MB cap, and active cancellation.
- **`src/bridge.js`, `background.js`, `logs.html`, `logs.js`:** Manifest V3 service worker with session-persisted tab open state, isolated-world storage/import bridge, and a local log viewer that masks phone numbers and group IDs (`…XXX`).

### Limits

| Payload | WhatsApp Limit | Behavior |
| --- | --- | --- |
| Sticker WebP | `1,000,000 B` (1 MB) | Adaptive WebP quality stepping + frame deduplication |
| Audio Ogg/Opus | `1,000,000 B` (1 MB) | Auto bitrate scaling (`48 kbps` → `12 kbps`, up to ~10 min) |
| Canvas | `64 – 512 px` | Square canvas, `512 px` max |
| Frame duration | `≥ 8 ms` | Enforced `≥ 10 ms` per frame, up to `30 fps` |

> Unofficial independent project, not affiliated with WhatsApp, Meta, or X. All media encoding runs locally in your browser. When you explicitly load an X link, only the post ID is sent to X's embed service (falling back to FxTwitter) and the video is downloaded from `video.twimg.com` with no cookies and no WhatsApp data.
