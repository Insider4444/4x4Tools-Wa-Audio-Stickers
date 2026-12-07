// 4x4Tools-Wa-Audio-Stickers — Studio UI (Shadow DOM, Trusted Types safe)
(() => {
  const WAAS = (window.WAAS = window.WAAS || {});
  const log = (lvl, ev, data) => (WAAS.log ? WAAS.log(lvl, ev, data) : console.debug(ev, data));

  const FRAME = 1 / 30;
  const MIN_LEN = 0.3;
  const DEFAULT_LEN = 10;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const CSS = `
  :host { all: initial; }
  *, *::before, *::after { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }

  .overlay {
    position: fixed; inset: 0; z-index: 2147483001;
    background: rgba(8, 14, 18, 0.58);
    backdrop-filter: blur(3px);
    display: flex; align-items: center; justify-content: center;
    padding: 14px;
  }

  .panel {
    --bg: #ffffff;
    --surface: #f6f8fa;
    --surface-2: #eaeff2;
    --fg: #111b21;
    --muted: #667781;
    --line: #dfe5e9;
    --accent: #00a884;
    --accent-hover: #008f70;
    --accent-soft: rgba(0, 168, 132, 0.12);
    --accent-fg: #ffffff;
    --ok: #1ea855;
    --ok-bg: rgba(37, 211, 102, 0.14);
    --warn: #c47a00;
    --warn-bg: rgba(240, 180, 0, 0.16);
    --err: #d93025;
    --err-bg: rgba(217, 48, 37, 0.1);
    --bubble-bg: #efeae2;

    width: min(740px, 100%);
    max-height: 93vh;
    display: flex; flex-direction: column;
    background: var(--bg); color: var(--fg);
    border: 1px solid var(--line);
    border-radius: 13px;
    box-shadow: 0 20px 56px rgba(0, 0, 0, 0.34);
    font-size: 13px; line-height: 1.4;
    overflow: hidden;
    position: relative;
  }
  .panel.dark {
    --bg: #111b21;
    --surface: #17232a;
    --surface-2: #202c33;
    --fg: #e9edef;
    --muted: #8696a0;
    --line: #273640;
    --accent: #00a884;
    --accent-hover: #06cf9c;
    --accent-soft: rgba(0, 168, 132, 0.18);
    --ok: #25d366;
    --ok-bg: rgba(37, 211, 102, 0.18);
    --warn: #f0b429;
    --warn-bg: rgba(240, 180, 41, 0.16);
    --err: #f87171;
    --err-bg: rgba(248, 113, 113, 0.14);
    --bubble-bg: #0b141a;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.6);
  }
  .panel.drop-active { outline: 2px solid var(--accent); outline-offset: -2px; }

  /* Header */
  .hdr {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 11px 16px; border-bottom: 1px solid var(--line); flex: none;
  }
  .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .brand-logo {
    width: 30px; height: 30px; border-radius: 7px; flex: none;
    background: linear-gradient(135deg, #00c493, #007a62);
    display: flex; align-items: center; justify-content: center;
  }
  .brand-title { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
  .brand-tag {
    padding: 1px 6px; border-radius: 4px;
    background: var(--surface-2); border: 1px solid var(--line); color: var(--fg);
    font-size: 11px; font-weight: 750; letter-spacing: 0.02em;
  }
  h2 { margin: 0; font-size: 14.5px; font-weight: 700; letter-spacing: -0.01em; }

  .hdr-r { display: flex; align-items: center; gap: 6px; flex: none; }
  .icon-btn {
    width: 30px; height: 30px; border-radius: 7px;
    border: 1px solid var(--line); background: var(--surface); color: var(--fg);
    display: inline-flex; align-items: center; justify-content: center; padding: 0;
  }
  .icon-btn:hover { border-color: var(--accent); }
  .icon-btn.close-btn { border: none; background: transparent; color: var(--muted); font-size: 20px; }
  .icon-btn.close-btn:hover { color: var(--fg); background: var(--surface-2); }

  /* Tabs */
  .tabs-wrap { padding: 8px 16px; border-bottom: 1px solid var(--line); flex: none; }
  .tabs {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px;
    background: var(--surface); padding: 3px; border-radius: 8px; border: 1px solid var(--line);
  }
  .tabs button {
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    border: none; background: transparent; color: var(--muted);
    padding: 6px 6px; border-radius: 6px; font-size: 12px; font-weight: 650;
  }
  .tab-cnt {
    font-size: 10px; font-weight: 700; padding: 0 5px; border-radius: 999px;
    background: var(--surface-2); color: var(--fg);
  }
  .tabs button.on .tab-cnt { background: var(--accent-soft); color: var(--accent); }
  .tabs button:hover:not(:disabled) { color: var(--fg); }
  .tabs button.on { background: var(--bg); color: var(--fg); box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1); }
  .tabs button.on svg { color: var(--accent); }

  .toast {
    margin: 8px 16px 0; padding: 7px 11px; border-radius: 7px;
    background: var(--surface-2); border: 1px solid var(--accent);
    color: var(--fg); font-size: 12px; font-weight: 600; display: none;
  }
  .toast.show { display: block; }

  .content { flex: 1; overflow-y: auto; padding: 12px 16px 14px; scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
  .content::-webkit-scrollbar { width: 7px; }
  .content::-webkit-scrollbar-thumb { background: var(--line); border-radius: 99px; }

  /* Sections */
  section {
    background: var(--surface); border: 1px solid var(--line);
    border-radius: 10px; padding: 11px 13px; margin-bottom: 10px;
  }
  section.off { opacity: 0.45; pointer-events: none; }
  h3 { margin: 0 0 8px; font-size: 12.5px; font-weight: 700; display: flex; align-items: center; gap: 7px; letter-spacing: 0.01em; }
  h3 .n {
    display: inline-flex; width: 19px; height: 19px; border-radius: 5px;
    background: var(--surface-2); border: 1px solid var(--line); color: var(--muted);
    align-items: center; justify-content: center; font-size: 11px; font-weight: 700; flex: none;
  }
  section:not(.off) h3 .n { color: var(--fg); border-color: var(--muted); }

  .row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 7px 0; }
  .row.tight { margin: 4px 0; gap: 6px; }
  .divider { border-top: 1px solid var(--line); margin: 9px 0; }
  .grow { flex: 1; }
  .muted { color: var(--muted); font-size: 12px; }
  .tabular { font-variant-numeric: tabular-nums; }

  button { font: inherit; cursor: pointer; }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
  .act {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    padding: 7px 14px; border-radius: 7px; border: none;
    background: var(--accent); color: var(--accent-fg); font-weight: 650; font-size: 12.5px;
  }
  .act:hover:not(:disabled) { background: var(--accent-hover); }
  .sec {
    display: inline-flex; align-items: center; justify-content: center; gap: 5px;
    padding: 5px 10px; border-radius: 6px;
    border: 1px solid var(--line); background: var(--bg); color: var(--fg);
    font-size: 12px; font-weight: 600;
  }
  .sec:hover:not(:disabled) { border-color: var(--accent); }
  .sec.on { background: var(--accent); border-color: var(--accent); color: var(--accent-fg); }
  .sec.sm { padding: 3px 8px; font-size: 11.5px; }
  .sec.icon { width: 26px; height: 26px; padding: 0; }

  input[type=text], input[type=number], select {
    padding: 5px 8px; border-radius: 6px;
    border: 1px solid var(--line); background: var(--bg); color: var(--fg);
    font: inherit; font-size: 12.5px;
  }
  input[type=text]:focus, input[type=number]:focus, select:focus { outline: 2px solid var(--accent); outline-offset: -1px; }
  input[type=number] { width: 72px; font-variant-numeric: tabular-nums; }
  input[type=range] { accent-color: var(--accent); cursor: pointer; }
  input[type=color] {
    width: 26px; height: 26px; padding: 1px; border-radius: 6px;
    border: 1px solid var(--line); background: var(--bg); cursor: pointer; flex: none;
  }

  /* Dropzone & File card */
  .dropzone {
    border: 1.5px dashed var(--line); border-radius: 8px; background: var(--bg);
    padding: 13px 12px; display: flex; align-items: center; gap: 11px; cursor: pointer;
  }
  .dropzone:hover, .dropzone.dragover { border-color: var(--accent); background: var(--accent-soft); }
  .drop-ico {
    width: 34px; height: 34px; border-radius: 7px; flex: none;
    background: var(--surface-2); color: var(--accent);
    display: flex; align-items: center; justify-content: center;
  }
  .drop-title { font-weight: 650; font-size: 12.5px; }
  .drop-sub { font-size: 11.5px; color: var(--muted); margin-top: 1px; }

  .file-card {
    display: flex; align-items: center; gap: 9px; flex-wrap: wrap;
    background: var(--bg); border: 1px solid var(--line); border-radius: 8px; padding: 7px 10px;
  }
  .file-card.dragover { border-color: var(--accent); background: var(--accent-soft); }
  .file-name { font-weight: 650; font-size: 12.5px; word-break: break-all; }
  .file-meta { font-size: 11.5px; color: var(--muted); }

  .banner {
    display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    padding: 7px 10px; border-radius: 7px; margin-top: 8px;
    background: var(--warn-bg); border: 1px solid rgba(210, 154, 0, 0.4); font-size: 12px;
  }

  /* Interactive Crop & Live Preview Stage */
  .vstage {
    border: 1px solid var(--line); border-radius: 8px; overflow: hidden;
    background: #0b1116; margin-top: 8px;
  }
  .vstage-canvas-area {
    position: relative; min-height: 214px; padding: 14px;
    display: flex; align-items: center; justify-content: center;
    user-select: none; touch-action: none; overflow: hidden;
  }
  .vstage-canvas-area.preview-bg {
    background: repeating-conic-gradient(#1b262e 0 25%, #121a20 0 50%) 50% / 16px 16px;
  }
  .crop-viewport {
    position: relative; overflow: hidden; flex: none;
    background: #000; box-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
  }
  .crop-viewport.eyedrop { cursor: crosshair !important; }
  .crop-viewport video, .crop-viewport img {
    position: absolute; left: 50%; top: 50%; display: block;
    max-width: none; max-height: none; pointer-events: none; user-select: none;
  }
  .crop-box {
    position: absolute;
    border: 1.5px solid #ffffff;
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.55), 0 0 0 9999px rgba(6, 11, 15, 0.62);
    cursor: move; touch-action: none;
  }
  .crop-viewport.eyedrop .crop-box { pointer-events: none; }
  .crop-grid {
    position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.12s;
    background-image:
      linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px);
    background-size: 33.333% 33.333%;
  }
  .crop-box:hover .crop-grid, .crop-box.dragging .crop-grid { opacity: 1; }
  .crop-dim {
    position: absolute; left: 5px; top: 5px; pointer-events: none;
    padding: 1px 5px; border-radius: 4px; font-size: 10.5px; font-weight: 650;
    background: rgba(11, 17, 22, 0.78); color: #e9edef; font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  .ch {
    position: absolute; width: 20px; height: 20px; z-index: 3;
    display: flex; align-items: center; justify-content: center;
  }
  .ch::after {
    content: ""; display: block; background: #ffffff;
    border: 1.5px solid #0b1116; border-radius: 2px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.45);
  }
  .ch:hover::after { background: var(--accent); border-color: #fff; }
  .ch.nw { left: -10px; top: -10px; cursor: nwse-resize; }
  .ch.ne { right: -10px; top: -10px; cursor: nesw-resize; }
  .ch.sw { left: -10px; bottom: -10px; cursor: nesw-resize; }
  .ch.se { right: -10px; bottom: -10px; cursor: nwse-resize; }
  .ch.nw::after, .ch.ne::after, .ch.sw::after, .ch.se::after { width: 10px; height: 10px; }
  .ch.n { left: 50%; top: -10px; transform: translateX(-50%); cursor: ns-resize; width: 26px; }
  .ch.s { left: 50%; bottom: -10px; transform: translateX(-50%); cursor: ns-resize; width: 26px; }
  .ch.n::after, .ch.s::after { width: 18px; height: 5px; border-radius: 3px; }
  .ch.w { left: -10px; top: 50%; transform: translateY(-50%); cursor: ew-resize; height: 26px; }
  .ch.e { right: -10px; top: 50%; transform: translateY(-50%); cursor: ew-resize; height: 26px; }
  .ch.w::after, .ch.e::after { width: 5px; height: 18px; border-radius: 3px; }

  .pick-hint {
    position: absolute; top: 8px; left: 50%; transform: translateX(-50%); z-index: 6;
    padding: 4px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 650;
    background: var(--accent); color: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    pointer-events: none;
  }
  .preview-canvas {
    width: 216px; height: 216px; border-radius: 4px;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14);
    display: none;
  }
  .vstage-bar {
    display: flex; align-items: center; justify-content: space-between; gap: 6px; flex-wrap: wrap;
    padding: 6px 9px; background: var(--bg); border-top: 1px solid var(--line);
  }
  .vstage-grp { display: inline-flex; align-items: center; gap: 5px; flex-wrap: wrap; }

  /* Timeline Trimmer */
  .track {
    position: relative; height: 44px; margin: 10px 4px 4px;
    background: var(--surface-2); border: 1px solid var(--line);
    border-radius: 6px; cursor: pointer; touch-action: none; user-select: none;
  }
  .track canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; border-radius: 5px; }
  .track .dim-l, .track .dim-r { position: absolute; top: 0; bottom: 0; background: rgba(0, 0, 0, 0.28); pointer-events: none; }
  .track .dim-l { left: 0; border-radius: 5px 0 0 5px; }
  .track .dim-r { right: 0; border-radius: 0 5px 5px 0; }
  .track .sel {
    position: absolute; top: 0; bottom: 0;
    background: rgba(0, 168, 132, 0.2); border-top: 2px solid var(--accent); border-bottom: 2px solid var(--accent);
    cursor: grab;
  }
  .track .sel:active { cursor: grabbing; }
  .track .handle {
    position: absolute; top: -4px; bottom: -4px; width: 12px; margin-left: -6px;
    background: var(--accent); border-radius: 3px; cursor: ew-resize; z-index: 3;
  }
  .track .handle::after {
    content: ""; position: absolute; left: 3.5px; top: 13px; bottom: 13px; width: 3px;
    border-left: 1px solid rgba(255, 255, 255, 0.85); border-right: 1px solid rgba(255, 255, 255, 0.85);
  }
  .track .ph { position: absolute; top: -5px; bottom: -5px; width: 2px; margin-left: -1px; background: var(--fg); pointer-events: none; z-index: 4; }
  .track .tip {
    position: absolute; top: -24px; transform: translateX(-50%);
    padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 600;
    background: var(--fg); color: var(--bg); pointer-events: none; display: none; white-space: nowrap; z-index: 5;
    font-variant-numeric: tabular-nums;
  }
  .times { display: flex; justify-content: space-between; font-size: 11px; color: var(--muted); margin: 0 4px; font-variant-numeric: tabular-nums; }
  .trim-row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 6px; }
  .trim-grp { display: inline-flex; align-items: center; gap: 4px; }
  .trim-lbl { font-size: 11.5px; font-weight: 650; color: var(--muted); margin-right: 2px; }

  .chip {
    padding: 3px 9px; border-radius: 6px; font-size: 11.5px; font-weight: 600;
    border: 1px solid var(--line); background: var(--bg); color: var(--muted);
  }
  .chip:hover:not(:disabled) { border-color: var(--accent); color: var(--fg); }
  .chip.on { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
  .chip.open { border-color: var(--fg); color: var(--fg); }

  /* Segmented controls & options */
  .seg {
    display: inline-flex; width: fit-content; justify-self: start; flex-wrap: wrap;
    border: 1px solid var(--line); border-radius: 6px; overflow: hidden; background: var(--bg);
  }
  .seg button { border: none; padding: 4px 9px; background: transparent; color: var(--muted); font-size: 11.5px; font-weight: 600; }
  .seg button + button { border-left: 1px solid var(--line); }
  .seg button:hover:not(:disabled) { color: var(--fg); }
  .seg button.on { background: var(--accent); color: var(--accent-fg); }
  .seg.sm button { padding: 3px 7px; font-size: 11px; }

  .opt-grid { display: grid; grid-template-columns: 66px 1fr; gap: 7px 10px; align-items: center; }
  .opt-lbl { font-size: 12px; font-weight: 600; color: var(--muted); }
  .opt-row { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
  .summary-note { font-size: 12px; color: var(--muted); }

  .fx-drawer {
    grid-column: 1 / -1;
    background: var(--bg); border: 1px solid var(--line); border-radius: 7px;
    padding: 8px 10px; display: flex; flex-direction: column; gap: 6px;
  }
  .fx-line { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; font-size: 11.5px; }
  .fx-lbl { font-size: 11.5px; font-weight: 600; color: var(--muted); }

  /* Clean Output Quality Section */
  .q-sub {
    grid-column: 2;
    display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
    padding: 6px 9px; border-radius: 7px; background: var(--bg); border: 1px solid var(--line);
  }
  .q-est-row {
    grid-column: 2;
    display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
    font-size: 11.5px; color: var(--muted); font-variant-numeric: tabular-nums;
  }
  .q-est-row strong { color: var(--fg); font-weight: 650; }
  .q-table-wrap {
    grid-column: 1 / -1;
    background: var(--bg); border: 1px solid var(--line); border-radius: 7px;
    padding: 7px 9px; overflow-x: auto;
  }
  table.q-table { width: 100%; border-collapse: separate; border-spacing: 3px; font-size: 11px; font-variant-numeric: tabular-nums; }
  table.q-table th { color: var(--muted); font-weight: 600; padding: 2px 4px 4px; text-align: center; }
  table.q-table th.side { text-align: right; padding-right: 7px; white-space: nowrap; }
  table.q-table td button {
    width: 100%; min-width: 46px; padding: 4px 3px; border-radius: 5px;
    border: 1px solid var(--line); background: var(--surface); color: var(--fg);
    font-size: 11px; font-weight: 600;
  }
  table.q-table td button.low { color: var(--warn); border-style: dashed; }
  table.q-table td button.no, table.q-table td button.out {
    border-color: transparent; background: transparent; color: var(--muted); opacity: 0.35; cursor: default;
  }
  table.q-table td button:not(:disabled):hover { border-color: var(--accent); }
  table.q-table td button.sel { border-color: var(--accent); background: var(--accent); color: var(--accent-fg); border-style: solid; }

  .stale { color: var(--warn); font-size: 12px; font-weight: 600; margin-top: 4px; }

  /* Progress & Status */
  .bar { height: 4px; background: var(--surface-2); border-radius: 99px; overflow: hidden; margin-top: 7px; }
  .bar > div { height: 100%; width: 0; background: var(--accent); transition: width 0.16s; border-radius: 99px; }
  .status { font-size: 12px; margin-top: 5px; min-height: 17px; color: var(--muted); font-weight: 500; }
  .status.ok { color: var(--ok); font-weight: 650; }
  .status.err { color: var(--err); font-weight: 650; }

  /* Metadata */
  .meta-grid { display: grid; grid-template-columns: 1fr 1fr 76px; gap: 7px; margin-bottom: 8px; }
  .field label { display: block; font-size: 11px; font-weight: 650; color: var(--muted); margin-bottom: 2px; }
  .field input { width: 100%; }

  /* Preview & Send */
  .preview-card {
    display: flex; gap: 12px; align-items: stretch; flex-wrap: wrap;
    margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line);
  }
  .wa-stage {
    width: 152px; min-height: 152px; flex: none; border-radius: 9px; padding: 8px;
    background: var(--bubble-bg); border: 1px solid var(--line);
    display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer;
  }
  .wa-sticker { width: 132px; height: 132px; object-fit: contain; display: block; }
  .wa-sound-badge {
    position: absolute; right: 7px; bottom: 7px; width: 25px; height: 25px; border-radius: 50%;
    background: rgba(17, 27, 33, 0.78); color: #fff;
    display: flex; align-items: center; justify-content: center;
  }
  .wa-stage.playing .wa-sound-badge { background: var(--accent); }
  .preview-meta { flex: 1; min-width: 210px; display: flex; flex-direction: column; justify-content: space-between; gap: 7px; }
  .preview-meta audio { width: 100%; height: 34px; }
  .meters { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .meter-top { display: flex; justify-content: space-between; font-size: 11px; font-weight: 650; margin-bottom: 3px; font-variant-numeric: tabular-nums; }
  .meter-bar { height: 4px; background: var(--surface-2); border-radius: 99px; overflow: hidden; }
  .meter-fill { height: 100%; background: var(--accent); border-radius: 99px; }
  .meter-fill.warn { background: var(--warn); }

  .send-box { margin-top: 10px; padding-top: 10px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 8px; }
  .target-note { font-size: 11.5px; color: var(--muted); }
  .target-note strong { color: var(--fg); font-weight: 650; }

  details { margin-top: 7px; }
  summary { cursor: pointer; color: var(--muted); font-size: 12px; font-weight: 650; user-select: none; list-style: none; display: inline-flex; align-items: center; gap: 5px; }
  summary::-webkit-details-marker { display: none; }
  summary::before { content: "▸"; font-size: 10px; }
  details[open] > summary::before { transform: rotate(90deg); }
  label.chk { display: flex; gap: 7px; align-items: flex-start; margin: 6px 0; cursor: pointer; font-size: 12px; }
  .logbox {
    max-height: 140px; overflow: auto; font: 11px/1.38 ui-monospace, Consolas, monospace;
    background: var(--bg); border: 1px solid var(--line); padding: 6px 8px; border-radius: 6px; white-space: pre-wrap; margin-top: 6px;
  }
  .logbox .e { color: var(--err); }
  .logbox .w { color: var(--warn); }

  /* Packs */
  .pack-bar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; padding-top: 8px; border-top: 1px solid var(--line); margin-top: 2px; }
  .pack-bar select { flex: 1; min-width: 150px; }
  .pack-list { display: flex; gap: 7px; flex-wrap: wrap; margin-top: 8px; }
  .pack-pill {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 5px 10px 5px 6px; border-radius: 8px;
    border: 1px solid var(--line); background: var(--bg); color: var(--fg);
    font-size: 12px; font-weight: 650;
  }
  .pack-pill:hover { border-color: var(--accent); }
  .pack-pill.sel { border-color: var(--accent); background: var(--accent-soft); }
  .pack-pill img { width: 24px; height: 24px; border-radius: 5px; object-fit: contain; background: var(--bubble-bg); }
  .pack-pill .pcnt { font-size: 11px; color: var(--muted); font-weight: 600; font-variant-numeric: tabular-nums; }
  .pack-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; margin-bottom: 8px; }
  .pack-title { font-size: 14px; font-weight: 700; }
  .pack-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(144px, 1fr)); gap: 8px; margin-top: 10px; }
  .pk-card {
    background: var(--bg); border: 1px solid var(--line); border-radius: 9px;
    padding: 8px; display: flex; flex-direction: column; gap: 6px;
  }
  .pk-thumb {
    width: 100%; aspect-ratio: 1; border-radius: 7px;
    background: var(--bubble-bg); border: 1px solid var(--line);
    display: flex; align-items: center; justify-content: center; position: relative; cursor: pointer; overflow: hidden;
  }
  .pk-thumb img { width: 88%; height: 88%; object-fit: contain; display: block; }
  .pk-thumb .wa-sound-badge { right: 6px; bottom: 6px; width: 22px; height: 22px; }
  .pk-thumb.playing .wa-sound-badge { background: var(--accent); }
  .pk-name { font-size: 12px; font-weight: 650; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .pk-meta { font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .pk-acts { display: flex; gap: 4px; }
  .pk-acts button { flex: 1; padding: 3px 5px; font-size: 11px; }
  .pk-acts button.del { flex: none; width: 26px; color: var(--muted); }
  .pk-acts button.del:hover { color: var(--err); border-color: var(--err); }
  .danger { color: var(--err); }
  .danger:hover:not(:disabled) { border-color: var(--err); background: var(--err-bg); }
  .empty-box { text-align: center; padding: 22px 14px; color: var(--muted); font-size: 12.5px; }

  @media (max-width: 600px) {
    .meta-grid, .meters { grid-template-columns: 1fr; }
    .tabs { grid-template-columns: repeat(2, 1fr); }
    .opt-grid { grid-template-columns: 1fr; }
    .q-sub, .q-est-row { grid-column: 1; }
  }
  `;

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null) continue;
        if (k === "class") el.className = v;
        else if (k === "style") el.style.cssText = v;
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (k in el) el[k] = v;
        else el.setAttribute(k, v);
      }
    }
    for (const c of children.flat()) if (c != null) el.append(c.nodeType ? c : document.createTextNode(String(c)));
    return el;
  }

  function svgEl(tag, attrs, ...children) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    for (const c of children.flat()) if (c) el.append(c);
    return el;
  }

  const ICONS = {
    logo: () =>
      svgEl(
        "svg",
        { width: 23, height: 23, viewBox: "0 0 32 32", fill: "none" },
        svgEl("path", { d: "M5 3h18a4 4 0 0 1 4 4v14l-7 7H7a4 4 0 0 1-4-4V7a4 4 0 0 1 2-4Z", fill: "#fff" }),
        svgEl("path", { d: "M27 21l-7 7v-4.5A2.5 2.5 0 0 1 22.5 21H27Z", fill: "#9eeed8" }),
        svgEl("path", { d: "M9.5 7.5 6.2 13.5h5.6M10.4 7.5v8.2", stroke: "#006a56", "stroke-width": 2.1, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        svgEl("path", { d: "M14.3 10.6 17.7 14m0-3.4-3.4 3.4", stroke: "#00a884", "stroke-width": 1.9, "stroke-linecap": "round" }),
        svgEl("path", { d: "M23.5 7.5 20.2 13.5h5.6M24.4 7.5v8.2", stroke: "#006a56", "stroke-width": 2.1, "stroke-linecap": "round", "stroke-linejoin": "round" }),
        svgEl("rect", { x: 6.5, y: 20.5, width: 2.2, height: 3.5, rx: 1.1, fill: "#00c896" }),
        svgEl("rect", { x: 10, y: 18.5, width: 2.2, height: 6.5, rx: 1.1, fill: "#009c78" }),
        svgEl("rect", { x: 13.5, y: 19.5, width: 2.2, height: 5, rx: 1.1, fill: "#00c896" }),
        svgEl("rect", { x: 17, y: 17.8, width: 2.2, height: 7.5, rx: 1.1, fill: "#006a56" })
      ),
    video: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("rect", { x: 2, y: 5, width: 14, height: 14, rx: 2.5 }),
        svgEl("path", { d: "m16 10 6-3v10l-6-3" })
      ),
    image: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("rect", { x: 3, y: 3, width: 18, height: 18, rx: 2.5 }),
        svgEl("circle", { cx: 8.5, cy: 8.5, r: 1.5 }),
        svgEl("path", { d: "m21 15-5-5L5 21" })
      ),
    mix: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("path", { d: "M9 18V5l12-2v13" }),
        svgEl("circle", { cx: 6, cy: 18, r: 3 }),
        svgEl("circle", { cx: 18, cy: 16, r: 3 })
      ),
    volume: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("path", { d: "M11 5 6 9H2v6h4l5 4V5Z" }),
        svgEl("path", { d: "M15.5 8.5a5 5 0 0 1 0 7" }),
        svgEl("path", { d: "M19 5a9.5 9.5 0 0 1 0 14" })
      ),
    theme: (sz = 15) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("circle", { cx: 12, cy: 12, r: 4 }),
        svgEl("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" })
      ),
    send: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("path", { d: "m22 2-7 20-4-9-9-4Z" }),
        svgEl("path", { d: "M22 2 11 13" })
      ),
    download: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("path", { d: "M12 4v12m0 0-4-4m4 4 4-4" }),
        svgEl("path", { d: "M4 18h16" })
      ),
    pack: (sz = 14) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("rect", { x: 3, y: 3, width: 8, height: 8, rx: 1.5 }),
        svgEl("rect", { x: 13, y: 3, width: 8, height: 8, rx: 1.5 }),
        svgEl("rect", { x: 3, y: 13, width: 8, height: 8, rx: 1.5 }),
        svgEl("rect", { x: 13, y: 13, width: 8, height: 8, rx: 1.5 })
      ),
    rotate: (sz = 13) =>
      svgEl("svg", { width: sz, height: sz, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round" },
        svgEl("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }),
        svgEl("path", { d: "M21 3v5h-5" })
      ),
  };

  function attachStyles(root) {
    try {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      log("warn", "ui:style-fallback", e);
      root.append(h("style", { textContent: CSS }));
    }
  }

  function download(blob, name) {
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }

  async function saveLog() {
    const stored = await WAAS.getStoredLog();
    const entries = stored && stored.length ? stored : WAAS.entries;
    const content = JSON.stringify({ extension: WAAS.NAME, version: WAAS.VERSION, exportedAt: new Date().toISOString(), userAgent: navigator.userAgent, entries }, null, 2);
    const blob = new Blob([content], { type: "application/json" });
    const name = "4x4tools-wa-audio-stickers-log-" + new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19) + ".json";
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: "JSON Log", accept: { "application/json": [".json"] } }] });
        const w = await handle.createWritable();
        await w.write(blob);
        await w.close();
        log("info", "log:saved", { name: handle.name, entries: entries.length });
        return;
      } catch (e) {
        if (e && e.name === "AbortError") return;
      }
    }
    download(blob, name);
    log("info", "log:downloaded", { name, entries: entries.length });
  }
  WAAS.saveLog = saveLog;

  const fmtT = (t) => {
    t = Math.max(0, Number(t) || 0);
    return t >= 60 ? Math.floor(t / 60) + ":" + (t % 60).toFixed(2).padStart(5, "0") : t.toFixed(2) + " s";
  };
  const fmtB = (b) => (b >= 1e6 ? (b / 1e6).toFixed(2) + " MB" : Math.round(b / 1000) + " KB");
  const rgbToHex = (r, g, b) =>
    "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

  const store = {
    get(k, def) { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const detectDark = () => {
    try {
      return document.body.classList.contains("dark") || document.documentElement.classList.contains("dark") || matchMedia("(prefers-color-scheme: dark)").matches;
    } catch (e) { return false; }
  };
  const baseName = (f) => (f && f.name.replace(/\.[^.]+$/, "")) || "audio-sticker";

  let sharedAudioCtx = null;
  function getAudioCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") sharedAudioCtx = new Ctx();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume().catch(() => {});
    return sharedAudioCtx;
  }

  function mount() {
    if (document.getElementById("waas-root")) return;

    const host = h("div", { id: "waas-root" });
    document.body.append(host);
    const root = host.attachShadow({ mode: "open" });
    attachStyles(root);

    const G = {
      busy: false, abort: null, forms: [], active: 0, packsCache: [],
      refreshTabs: () => {}, refreshPacks: async () => {},
      toastTimer: null, showToast: () => {}, switchToTab: () => {}, importPackFile: async () => {},
    };
    const setBusy = (b) => { G.busy = b; G.forms.forEach((f) => f.refresh()); G.refreshTabs(); };
    const run = async (name, fn) => {
      const ac = new AbortController();
      G.abort = ac;
      setBusy(true);
      try { return await WAAS.run(name, () => fn(ac.signal)); } finally { G.abort = null; setBusy(false); }
    };

    // ------------------------------------------------------------ Dropzone Picker
    function makeDropPicker({ title, subtitle, accept, icon = "video", onFile, onClear }) {
      const input = h("input", { type: "file", accept, style: "display:none" });
      const dropSub = h("div", { class: "drop-sub" }, subtitle);
      const drop = h("div", { class: "dropzone", role: "button", tabIndex: 0 },
        h("div", { class: "drop-ico" }, ICONS[icon](18)),
        h("div", { class: "grow" }, h("div", { class: "drop-title" }, title), dropSub)
      );
      const fileName = h("div", { class: "file-name" });
      const fileMeta = h("div", { class: "file-meta" });
      const replaceBtn = h("button", { class: "sec sm", textContent: "Replace", onclick: () => input.click() });
      const clearBtn = h("button", { class: "sec sm", textContent: "Clear", onclick: () => { api.setEmpty(); if (onClear) onClear(); } });
      const card = h("div", { class: "file-card", style: "display:none" },
        h("div", { class: "drop-ico", style: "width:30px;height:30px" }, ICONS[icon](16)),
        h("div", { class: "grow", style: "min-width:120px" }, fileName, fileMeta),
        h("div", { class: "row tight", style: "margin:0" }, replaceBtn, clearBtn)
      );

      const triggerPick = (f) => {
        if (!f || G.busy) return;
        if (WAAS.packs && WAAS.packs.isPackFile(f)) { G.importPackFile(f); return; }
        onFile(f);
      };
      drop.addEventListener("click", () => { if (!G.busy) input.click(); });
      drop.addEventListener("keydown", (ev) => { if ((ev.key === "Enter" || ev.key === " ") && !G.busy) { ev.preventDefault(); input.click(); } });
      for (const target of [drop, card]) {
        target.addEventListener("dragover", (ev) => { ev.preventDefault(); if (!G.busy) target.classList.add("dragover"); });
        target.addEventListener("dragleave", () => target.classList.remove("dragover"));
        target.addEventListener("drop", (ev) => {
          ev.preventDefault(); ev.stopPropagation(); target.classList.remove("dragover");
          const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
          if (f) triggerPick(f);
        });
      }
      input.addEventListener("change", () => { const f = input.files && input.files[0]; input.value = ""; if (f) triggerPick(f); });

      const api = {
        el: h("div", null, drop, card, input),
        setLoading(name) { drop.style.display = "none"; card.style.display = ""; fileName.textContent = name; fileMeta.textContent = "Reading…"; },
        setLoaded(name, meta) { drop.style.display = "none"; card.style.display = ""; fileName.textContent = name; fileMeta.textContent = meta; },
        setError(msg) { drop.style.display = ""; card.style.display = "none"; dropSub.textContent = msg; },
        setEmpty() { drop.style.display = ""; card.style.display = "none"; dropSub.textContent = subtitle; },
      };
      return api;
    }

    // ------------------------------------------------------------ Interactive 8-Handle Crop & Live Preview Stage
    function makeVisualStage({ mediaEl, isAnimated = false, onChange }) {
      const MIN_C = 0.06;
      const PREV_SIDE = 320;
      const st = {
        rawW: 0, rawH: 0,
        crop: { x: 0, y: 0, w: 1, h: 1 },
        aspect: "free", // "free" | "1:1" | "4:3" | "3:4"
        rot: 0,
        flipH: false,
        flipV: false,
        view: "crop", // "crop" | "preview"
        styleGetter: null,
        pickCb: null,
      };

      const dimBadge = h("div", { class: "crop-dim" });
      const gridLines = h("div", { class: "crop-grid" });
      const handleDirs = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
      const handles = handleDirs.map((d) => h("div", { class: "ch " + d, "data-dir": d }));
      const cropBox = h("div", { class: "crop-box", title: "Drag inside to pan, drag handles to crop" }, gridLines, dimBadge, ...handles);
      const viewport = h("div", { class: "crop-viewport" }, mediaEl, cropBox);
      const pickHint = h("div", { class: "pick-hint", style: "display:none" }, "Click background color on frame");
      const prevCanvas = h("canvas", { class: "preview-canvas", width: PREV_SIDE, height: PREV_SIDE });
      const prevCtx = prevCanvas.getContext("2d");
      const prevScratch = WAAS.createFrameScratch ? WAAS.createFrameScratch(PREV_SIDE) : null;
      const area = h("div", { class: "vstage-canvas-area" }, pickHint, viewport, prevCanvas);

      const orientedDims = () => {
        const sw = st.rot === 90 || st.rot === 270;
        return { ow: (sw ? st.rawH : st.rawW) || 320, oh: (sw ? st.rawW : st.rawH) || 320, swapped: sw };
      };

      const aspectNum = () => (st.aspect === "1:1" ? 1 : st.aspect === "4:3" ? 4 / 3 : st.aspect === "3:4" ? 3 / 4 : null);
      const normRatio = () => {
        const r = aspectNum();
        if (!r) return null;
        const { ow, oh } = orientedDims();
        return r * (oh / ow);
      };

      const applyAspectLock = () => {
        const nr = normRatio();
        if (!nr) return;
        const cx = st.crop.x + st.crop.w / 2;
        const cy = st.crop.y + st.crop.h / 2;
        let w = st.crop.w;
        let h = w / nr;
        if (h > 1) { h = 1; w = h * nr; }
        if (w > 1) { w = 1; h = w / nr; }
        if (w < MIN_C) { w = MIN_C; h = Math.min(1, w / nr); }
        if (h < MIN_C) { h = MIN_C; w = Math.min(1, h * nr); }
        const x = Math.max(0, Math.min(1 - w, cx - w / 2));
        const y = Math.max(0, Math.min(1 - h, cy - h / 2));
        st.crop = { x, y, w, h };
      };

      const isModified = () =>
        st.rot !== 0 || st.flipH || st.flipV || st.crop.x > 0.002 || st.crop.y > 0.002 || st.crop.w < 0.998 || st.crop.h < 0.998;

      // Stage toolbar buttons
      const aspectItems = [["free", "Free"], ["1:1", "1:1"], ["4:3", "4:3"], ["3:4", "3:4"]];
      const aspectBtns = aspectItems.map(([val, lbl]) =>
        h("button", {
          textContent: lbl,
          onclick: () => {
            st.aspect = val;
            if (val !== "free") {
              if (st.crop.w > 0.99 && st.crop.h > 0.99) {
                const nr = normRatio() || 1;
                const w = nr >= 1 ? Math.min(1, nr >= 1 ? 1 : nr) : nr;
                const h = w / nr;
                st.crop = { x: (1 - Math.min(1, w)) / 2, y: (1 - Math.min(1, h)) / 2, w: Math.min(1, w), h: Math.min(1, h) };
              }
              applyAspectLock();
            }
            if (st.view !== "crop") st.view = "crop";
            syncUI();
            notify();
          },
        })
      );
      const aspectSeg = h("span", { class: "seg sm" }, ...aspectBtns);

      const rotBtn = h("button", {
        class: "sec sm", title: "Rotate 90° clockwise",
        onclick: () => {
          // Rotate crop box 90 deg clockwise: (x, y, w, h) -> (1 - (y + h), x, h, w)
          const c = st.crop;
          st.rot = (st.rot + 90) % 360;
          st.crop = { x: Math.max(0, 1 - (c.y + c.h)), y: c.x, w: c.h, h: c.w };
          if (st.aspect !== "free") applyAspectLock();
          syncUI();
          notify();
        },
      }, ICONS.rotate(12), h("span", null, "90°"));

      const flipHBtn = h("button", {
        class: "sec sm", textContent: "Flip H", title: "Mirror horizontally",
        onclick: () => {
          st.flipH = !st.flipH;
          st.crop.x = Math.max(0, 1 - (st.crop.x + st.crop.w));
          syncUI();
          notify();
        },
      });
      const flipVBtn = h("button", {
        class: "sec sm", textContent: "Flip V", title: "Flip vertically",
        onclick: () => {
          st.flipV = !st.flipV;
          st.crop.y = Math.max(0, 1 - (st.crop.y + st.crop.h));
          syncUI();
          notify();
        },
      });
      const resetBtn = h("button", {
        class: "sec sm", textContent: "Reset", title: "Reset crop and orientation",
        onclick: () => {
          st.crop = { x: 0, y: 0, w: 1, h: 1 };
          st.aspect = "free";
          st.rot = 0;
          st.flipH = false;
          st.flipV = false;
          syncUI();
          notify();
        },
      });

      const viewCropBtn = h("button", { textContent: "Crop", onclick: () => { st.view = "crop"; syncUI(); } });
      const viewPrevBtn = h("button", { textContent: "Preview", onclick: () => { st.view = "preview"; syncUI(); } });
      const viewSeg = h("span", { class: "seg sm" }, viewCropBtn, viewPrevBtn);

      const toolbar = h("div", { class: "vstage-bar" },
        h("div", { class: "vstage-grp" }, aspectSeg, rotBtn, flipHBtn, flipVBtn, resetBtn),
        viewSeg
      );
      const el = h("div", { class: "vstage" }, area, toolbar);

      let prevRaf = 0;
      const drawLivePreview = () => {
        cancelAnimationFrame(prevRaf);
        if (st.view !== "preview" || !st.rawW || !WAAS.drawStickerFrame) return;
        try {
          const curStyle = st.styleGetter ? st.styleGetter() : getTransform();
          WAAS.drawStickerFrame(prevCtx, mediaEl, PREV_SIDE, curStyle, prevScratch);
        } catch (e) {}
        const keepLooping = isAnimated || (mediaEl.tagName === "VIDEO" && !mediaEl.paused && !mediaEl.ended);
        if (keepLooping && el.offsetParent !== null) {
          prevRaf = requestAnimationFrame(drawLivePreview);
        }
      };

      const layoutViewport = () => {
        if (!st.rawW || !st.rawH) return;
        const { ow, oh, swapped } = orientedDims();
        const availW = Math.max(200, (area.clientWidth || 620) - 28);
        const maxH = 228;
        const k = Math.min(availW / ow, maxH / oh);
        const dispW = Math.max(44, Math.round(ow * k));
        const dispH = Math.max(44, Math.round(oh * k));
        viewport.style.width = dispW + "px";
        viewport.style.height = dispH + "px";
        mediaEl.style.width = (swapped ? dispH : dispW) + "px";
        mediaEl.style.height = (swapped ? dispW : dispH) + "px";
        mediaEl.style.transform = `translate(-50%, -50%) scale(${st.flipH ? -1 : 1}, ${st.flipV ? -1 : 1}) rotate(${st.rot}deg)`;

        cropBox.style.left = st.crop.x * 100 + "%";
        cropBox.style.top = st.crop.y * 100 + "%";
        cropBox.style.width = st.crop.w * 100 + "%";
        cropBox.style.height = st.crop.h * 100 + "%";
        const pxW = Math.max(1, Math.round(st.crop.w * ow));
        const pxH = Math.max(1, Math.round(st.crop.h * oh));
        dimBadge.textContent = `${pxW}×${pxH}`;
      };

      const syncUI = () => {
        const inPrev = st.view === "preview" && !st.pickCb;
        area.classList.toggle("preview-bg", inPrev);
        viewport.style.display = inPrev ? "none" : "";
        prevCanvas.style.display = inPrev ? "block" : "none";
        viewport.classList.toggle("eyedrop", !!st.pickCb);
        pickHint.style.display = st.pickCb ? "" : "none";

        aspectBtns.forEach((b, i) => b.classList.toggle("on", st.aspect === aspectItems[i][0]));
        flipHBtn.classList.toggle("on", st.flipH);
        flipVBtn.classList.toggle("on", st.flipV);
        resetBtn.disabled = G.busy || !isModified();
        viewCropBtn.classList.toggle("on", !inPrev);
        viewPrevBtn.classList.toggle("on", inPrev);

        if (inPrev) drawLivePreview();
        else { cancelAnimationFrame(prevRaf); layoutViewport(); }
      };

      if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => { if (st.view === "crop") layoutViewport(); }).observe(area);
      if (mediaEl.tagName === "VIDEO") {
        for (const evName of ["play", "seeked", "loadeddata", "timeupdate"]) {
          mediaEl.addEventListener(evName, () => { if (st.view === "preview") drawLivePreview(); });
        }
      }

      // Eyedropper click handler on viewport
      viewport.addEventListener("pointerdown", (ev) => {
        if (!st.pickCb || !st.rawW) return;
        ev.preventDefault();
        ev.stopPropagation();
        const r = viewport.getBoundingClientRect();
        const nx = Math.max(0, Math.min(0.999, (ev.clientX - r.left) / Math.max(1, r.width)));
        const ny = Math.max(0, Math.min(0.999, (ev.clientY - r.top) / Math.max(1, r.height)));
        const sampleC = document.createElement("canvas");
        sampleC.width = 160; sampleC.height = 160;
        const sctx = sampleC.getContext("2d", { willReadFrequently: true });
        WAAS.drawStickerFrame(sctx, mediaEl, 160, { mode: "stretch", crop: { x: 0, y: 0, w: 1, h: 1 }, rot: st.rot, flipH: st.flipH, flipV: st.flipV });
        const sx = Math.max(1, Math.min(158, Math.round(nx * 159)));
        const sy = Math.max(1, Math.min(158, Math.round(ny * 159)));
        const data = sctx.getImageData(sx - 1, sy - 1, 3, 3).data;
        let rr = 0, gg = 0, bb = 0;
        for (let i = 0; i < data.length; i += 4) { rr += data[i]; gg += data[i + 1]; bb += data[i + 2]; }
        const hex = rgbToHex(rr / 9, gg / 9, bb / 9);
        const cb = st.pickCb;
        st.pickCb = null;
        syncUI();
        cb(hex);
      }, true);

      // 8-handle & interior pan pointer dragging
      let drag = null;
      cropBox.addEventListener("pointerdown", (ev) => {
        if (G.busy || st.pickCb || !st.rawW) return;
        ev.preventDefault();
        ev.stopPropagation();
        const dir = (ev.target && ev.target.getAttribute && ev.target.getAttribute("data-dir")) || "move";
        const r = viewport.getBoundingClientRect();
        drag = {
          dir,
          rect: r,
          startX: (ev.clientX - r.left) / Math.max(1, r.width),
          startY: (ev.clientY - r.top) / Math.max(1, r.height),
          orig: { ...st.crop },
        };
        cropBox.classList.add("dragging");
        try { cropBox.setPointerCapture(ev.pointerId); } catch (e) {}
      });

      cropBox.addEventListener("pointermove", (ev) => {
        if (!drag) return;
        const r = drag.rect;
        const mx = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
        const my = Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)));
        const o = drag.orig;
        const nr = normRatio();

        if (drag.dir === "move") {
          const dx = mx - drag.startX;
          const dy = my - drag.startY;
          st.crop.x = Math.max(0, Math.min(1 - o.w, o.x + dx));
          st.crop.y = Math.max(0, Math.min(1 - o.h, o.y + dy));
        } else if (!nr) {
          let x0 = o.x, y0 = o.y, x1 = o.x + o.w, y1 = o.y + o.h;
          if (drag.dir.includes("w")) x0 = Math.max(0, Math.min(x1 - MIN_C, mx));
          if (drag.dir.includes("e")) x1 = Math.min(1, Math.max(x0 + MIN_C, mx));
          if (drag.dir.includes("n")) y0 = Math.max(0, Math.min(y1 - MIN_C, my));
          if (drag.dir.includes("s")) y1 = Math.min(1, Math.max(y0 + MIN_C, my));
          st.crop = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
        } else {
          // Locked aspect ratio (1:1, 4:3, 3:4 in pixel coordinates)
          const d = drag.dir;
          if (d.length === 2) {
            const signX = d.includes("e") ? 1 : -1;
            const signY = d.includes("s") ? 1 : -1;
            const ax = signX > 0 ? o.x : o.x + o.w;
            const ay = signY > 0 ? o.y : o.y + o.h;
            const maxW = signX > 0 ? 1 - ax : ax;
            const maxH = signY > 0 ? 1 - ay : ay;
            const rawW = Math.max(MIN_C, signX * (mx - ax));
            const rawH = Math.max(MIN_C, signY * (my - ay));
            let w = (rawW + rawH * nr) / 2;
            let h = w / nr;
            const cap = Math.min(maxW / w, maxH / h);
            if (cap < 1) { w *= cap; h *= cap; }
            if (w >= MIN_C * 0.8 && h >= MIN_C * 0.8) {
              st.crop = { x: signX > 0 ? ax : ax - w, y: signY > 0 ? ay : ay - h, w, h };
            }
          } else if (d === "e" || d === "w") {
            const signX = d === "e" ? 1 : -1;
            const ax = signX > 0 ? o.x : o.x + o.w;
            const cy = o.y + o.h / 2;
            const maxW = Math.min(signX > 0 ? 1 - ax : ax, nr);
            let w = Math.max(MIN_C, Math.min(maxW, signX * (mx - ax)));
            let h = w / nr;
            if (h > 1) { h = 1; w = h * nr; }
            const y = Math.max(0, Math.min(1 - h, cy - h / 2));
            st.crop = { x: signX > 0 ? ax : ax - w, y, w, h };
          } else {
            const signY = d === "s" ? 1 : -1;
            const ay = signY > 0 ? o.y : o.y + o.h;
            const cx = o.x + o.w / 2;
            const maxH = Math.min(signY > 0 ? 1 - ay : ay, 1 / nr);
            let h = Math.max(MIN_C, Math.min(maxH, signY * (my - ay)));
            let w = h * nr;
            if (w > 1) { w = 1; h = w / nr; }
            const x = Math.max(0, Math.min(1 - w, cx - w / 2));
            st.crop = { x, y: signY > 0 ? ay : ay - h, w, h };
          }
        }
        layoutViewport();
        notify();
      });

      const finishDrag = () => {
        if (!drag) return;
        drag = null;
        cropBox.classList.remove("dragging");
        syncUI();
      };
      cropBox.addEventListener("pointerup", finishDrag);
      cropBox.addEventListener("pointercancel", finishDrag);

      const getTransform = () => ({
        crop: { ...st.crop },
        rot: st.rot,
        flipH: st.flipH,
        flipV: st.flipV,
      });
      const notify = () => { if (onChange) onChange(getTransform()); };

      return {
        el,
        setSourceDims(w, h, resetCrop = false) {
          st.rawW = w || 0; st.rawH = h || 0;
          if (resetCrop) {
            st.crop = { x: 0, y: 0, w: 1, h: 1 };
            st.rot = 0; st.flipH = false; st.flipV = false;
            if (st.aspect !== "free") applyAspectLock();
          }
          syncUI();
        },
        clear() {
          cancelAnimationFrame(prevRaf);
          st.rawW = 0; st.rawH = 0; st.pickCb = null;
          st.crop = { x: 0, y: 0, w: 1, h: 1 }; st.rot = 0; st.flipH = false; st.flipV = false;
        },
        bindStyleGetter(fn) { st.styleGetter = fn; },
        redrawPreview() { if (st.view === "preview") drawLivePreview(); },
        startColorPick(cb) { st.view = "crop"; st.pickCb = cb; syncUI(); },
        getCroppedDims() {
          const { ow, oh } = orientedDims();
          return { w: Math.round(st.crop.w * ow), h: Math.round(st.crop.h * oh) };
        },
        getTransform,
        refresh() {
          [...aspectBtns, rotBtn, flipHBtn, flipVBtn, viewCropBtn, viewPrevBtn].forEach((b) => (b.disabled = G.busy));
          resetBtn.disabled = G.busy || !isModified();
          if (st.view === "preview") drawLivePreview();
          else layoutViewport();
        },
      };
    }

    // ------------------------------------------------------------ Media Trimmer
    function makeTrimmer(kind, { onTransformChange } = {}) {
      const isVideo = kind === "video";
      const media = isVideo ? h("video", { playsInline: true, preload: "auto" }) : h("audio", { preload: "auto" });
      const vStage = isVideo ? makeVisualStage({ mediaEl: media, isAnimated: false, onChange: onTransformChange }) : null;

      const wave = h("canvas");
      const dimL = h("div", { class: "dim-l" });
      const dimR = h("div", { class: "dim-r" });
      const selBar = h("div", { class: "sel", title: "Drag to slide selection" });
      const hS = h("div", { class: "handle", title: "Drag start handle" });
      const hE = h("div", { class: "handle", title: "Drag end handle" });
      const ph = h("div", { class: "ph" });
      const tip = h("div", { class: "tip" });
      const track = h("div", { class: "track", title: "Click to scrub, drag handles to trim, drag selection to slide" },
        wave, dimL, dimR, selBar, ph, hS, hE, tip
      );

      const tLeft = h("span"), tMid = h("span", { class: "tabular", style: "font-weight:650;color:var(--accent)" }), tRight = h("span");
      const playSegBtn = h("button", { class: "sec", textContent: "Play" });
      const playCurBtn = h("button", { class: "sec sm", textContent: "From Cursor" });
      const playEndBtn = h("button", { class: "sec sm", textContent: "Last 2s" });
      const loopBtn = h("button", { class: "sec sm", textContent: "Loop" });
      const curLbl = h("span", { class: "muted grow tabular", style: "text-align:right" });
      const startNum = h("input", { type: "number", min: 0, step: 0.01 });
      const endNum = h("input", { type: "number", min: 0, step: 0.01 });
      const startCur = h("button", { class: "sec sm", textContent: "In", title: "Set start to cursor (I)" });
      const endCur = h("button", { class: "sec sm", textContent: "Out", title: "Set end to cursor (O)" });

      const t = { start: 0, end: 0, playhead: 0, stopAt: null, dur: 0, offset: 0, url: null, peaks: null, peakMax: 1, muted: false, loop: false, playing: false, previewGain: 1, speed: 1 };
      const listeners = new Set();
      const emit = () => listeners.forEach((fn) => fn());

      const presetDefs = [{ label: "Full", len: Infinity }, { label: "3s", len: 3 }, { label: "5s", len: 5 }, { label: "10s", len: 10 }, { label: "15s", len: 15 }];
      const presetBtns = presetDefs.map((p) =>
        h("button", {
          class: "chip", textContent: p.label,
          onclick: () => {
            if (!t.dur) return;
            if (p.len === Infinity) { t.start = 0; t.end = t.dur; }
            else {
              const targetEnd = Math.min(t.dur, t.start + p.len);
              if (targetEnd - t.start < p.len && t.dur >= p.len) { t.end = t.dur; t.start = Math.max(0, t.dur - p.len); }
              else t.end = Math.max(t.start + MIN_LEN, targetEnd);
            }
            changed(); stop(); seekTo(t.start);
          },
        })
      );

      const mkStep = (txt, title, fn) => h("button", { class: "sec icon", textContent: txt, title, onclick: fn });
      const el = h("div", null,
        isVideo ? vStage.el : h("div", { style: "display:none" }, media),
        track,
        h("div", { class: "times" }, tLeft, tMid, tRight),
        h("div", { class: "row tight" }, playSegBtn, playCurBtn, playEndBtn, loopBtn, ...presetBtns, curLbl),
        h("div", { class: "trim-row" },
          h("div", { class: "trim-grp" }, h("span", { class: "trim-lbl" }, "Start"), mkStep("-", "1 frame earlier", () => setStart(t.start - FRAME)), startNum, mkStep("+", "1 frame later", () => setStart(t.start + FRAME)), startCur),
          h("div", { class: "trim-grp" }, h("span", { class: "trim-lbl" }, "End"), mkStep("-", "1 frame earlier", () => setEnd(t.end - FRAME)), endNum, mkStep("+", "1 frame later", () => setEnd(t.end + FRAME)), endCur)
        )
      );

      const layout = () => {
        const d = t.dur || 1;
        const pct = (x) => Math.max(0, Math.min(100, (x / d) * 100));
        const sPct = pct(t.start), ePct = pct(t.end);
        selBar.style.left = sPct + "%";
        selBar.style.width = Math.max(0, ePct - sPct) + "%";
        dimL.style.width = sPct + "%";
        dimR.style.width = Math.max(0, 100 - ePct) + "%";
        hS.style.left = sPct + "%";
        hE.style.left = ePct + "%";
        ph.style.left = pct(t.playhead) + "%";
        tLeft.textContent = "0.00 s";
        const selLen = t.end - t.start;
        tMid.textContent = t.dur ? (Math.abs(t.speed - 1) > 0.01 ? `${fmtT(selLen)} (${fmtT(selLen / t.speed)} @ ${t.speed}×)` : fmtT(selLen)) : "";
        tRight.textContent = fmtT(t.dur);
        curLbl.textContent = fmtT(t.playhead);
        playSegBtn.textContent = t.playing ? "Pause" : "Play";
        playSegBtn.classList.toggle("on", t.playing);
        loopBtn.classList.toggle("on", t.loop);
        if (root.activeElement !== startNum) startNum.value = t.start.toFixed(2);
        if (root.activeElement !== endNum) endNum.value = t.end.toFixed(2);
        presetBtns.forEach((btn, idx) => {
          const p = presetDefs[idx];
          btn.disabled = !t.dur || (p.len !== Infinity && t.dur < p.len - 0.05);
          const match = t.dur > 0 && (p.len === Infinity ? t.start < 0.02 && Math.abs(t.end - t.dur) < 0.05 : Math.abs(t.end - t.start - p.len) < 0.05);
          btn.classList.toggle("on", match);
        });
      };

      const drawWave = () => {
        const w = track.clientWidth, hh = track.clientHeight;
        if (!w || !hh) return;
        const dpr = window.devicePixelRatio || 1;
        wave.width = Math.round(w * dpr);
        wave.height = Math.round(hh * dpr);
        const ctx = wave.getContext("2d");
        ctx.clearRect(0, 0, wave.width, wave.height);
        if (!t.peaks) return;
        ctx.fillStyle = getComputedStyle(track).getPropertyValue("--muted").trim() || "#667781";
        ctx.globalAlpha = 0.5;
        const n = t.peaks.length, cols = wave.width, mid = wave.height / 2, norm = 1 / (t.peakMax || 1);
        const step = Math.max(1, Math.round(dpr * 2));
        for (let x = 0; x < cols; x += step) {
          const a = Math.floor((x / cols) * n), b = Math.max(a + 1, Math.floor(((x + step) / cols) * n));
          let p = 0;
          for (let i = a; i < b && i < n; i++) if (t.peaks[i] > p) p = t.peaks[i];
          const hgt = Math.max(2, p * norm * (wave.height - 8));
          ctx.fillRect(x, mid - hgt / 2, Math.max(1, step - 1), hgt);
        }
      };
      if (typeof ResizeObserver !== "undefined") new ResizeObserver(drawWave).observe(track);

      let seeking = false, pendingSeek = null;
      const seekTo = (x) => { pendingSeek = Math.max(0, Math.min(t.dur || 0, x)); if (!seeking) doSeek(); };
      const doSeek = () => {
        if (pendingSeek == null) return;
        const x = pendingSeek; pendingSeek = null; seeking = true;
        t.playhead = x;
        if (media.src) media.currentTime = t.offset + x;
        layout();
      };
      media.addEventListener("seeked", () => { seeking = false; if (pendingSeek != null) doSeek(); });

      const changed = () => { layout(); emit(); };
      const setStart = (x, doS = true) => { if (!t.dur) return; t.start = Math.max(0, Math.min(x, t.end - MIN_LEN)); changed(); if (doS) { stop(); seekTo(t.start); } };
      const setEnd = (x, doS = true) => { if (!t.dur) return; t.end = Math.min(t.dur, Math.max(x, t.start + MIN_LEN)); changed(); if (doS) { stop(); seekTo(Math.max(t.start, t.end - FRAME)); } };

      const tAt = (ev) => { const r = track.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * t.dur; };
      let drag = null, dragOff = 0, dragLen = 0;
      track.addEventListener("pointerdown", (ev) => {
        if (!t.dur || G.busy) return;
        if (ev.target === hS) drag = "s";
        else if (ev.target === hE) drag = "e";
        else if (ev.target === selBar) { drag = "win"; dragOff = tAt(ev) - t.start; dragLen = t.end - t.start; }
        else drag = "p";
        track.setPointerCapture(ev.pointerId);
        stop(); applyDrag(ev);
      });
      track.addEventListener("pointermove", (ev) => {
        if (t.dur) {
          const r = track.getBoundingClientRect();
          const frac = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
          tip.style.display = "block"; tip.style.left = frac * 100 + "%"; tip.textContent = fmtT(frac * t.dur);
        }
        if (drag) applyDrag(ev);
      });
      track.addEventListener("pointerleave", () => { if (!drag) tip.style.display = "none"; });
      const endDrag = () => { drag = null; tip.style.display = "none"; };
      track.addEventListener("pointerup", endDrag);
      track.addEventListener("pointercancel", endDrag);
      const applyDrag = (ev) => {
        const x = tAt(ev);
        if (drag === "s") setStart(x);
        else if (drag === "e") setEnd(x);
        else if (drag === "win") {
          const ns = Math.max(0, Math.min(t.dur - dragLen, x - dragOff));
          t.start = ns; t.end = Math.min(t.dur, ns + dragLen); changed(); seekTo(t.start);
        } else seekTo(x);
      };

      startNum.addEventListener("change", () => setStart(+startNum.value || 0));
      endNum.addEventListener("change", () => setEnd(+endNum.value || 0));
      startCur.addEventListener("click", () => setStart(t.playhead));
      endCur.addEventListener("click", () => setEnd(t.playhead));
      loopBtn.addEventListener("click", () => { t.loop = !t.loop; layout(); });

      // Playback (WebAudio with live GainNode for audio trimmers + seek-safe HTMLVideo for video)
      let raf = 0, playToken = 0, playStartedMs = 0;
      let waNode = null, waGain = null, waCtxStart = 0, waOffsetStart = 0, waStopAt = 0, audioBuf = null;
      let onStopCb = null;

      function stopWebAudio() {
        if (waNode) {
          try { waNode.onended = null; waNode.stop(); waNode.disconnect(); } catch (e) {}
          waNode = null;
        }
        if (waGain) {
          try { waGain.disconnect(); } catch (e) {}
          waGain = null;
        }
      }

      const tickWebAudio = () => {
        if (!t.playing || !waNode) return;
        const ctx = getAudioCtx();
        if (!ctx) return stop();
        t.playhead = Math.min(t.dur, waOffsetStart + Math.max(0, ctx.currentTime - waCtxStart) * t.speed);
        if (t.playhead >= waStopAt - 0.015) {
          if (t.loop) { playWebAudio(t.start, t.end); return; }
          t.playhead = waStopAt; stop(); return;
        }
        layout();
        raf = requestAnimationFrame(tickWebAudio);
      };

      const playWebAudio = (from, to) => {
        const ctx = getAudioCtx();
        if (!ctx || !audioBuf) return false;
        stopWebAudio();
        cancelAnimationFrame(raf);
        const startPos = Math.max(0, Math.min(audioBuf.duration - 0.02, from));
        const clipDur = Math.max(0.05, Math.min(audioBuf.duration - startPos, to - startPos));
        const src = ctx.createBufferSource();
        const gainNode = ctx.createGain();
        gainNode.gain.value = t.previewGain;
        src.buffer = audioBuf;
        src.playbackRate.value = t.speed;
        src.connect(gainNode);
        gainNode.connect(ctx.destination);
        waNode = src; waGain = gainNode;
        waOffsetStart = startPos; waStopAt = startPos + clipDur;
        t.stopAt = waStopAt; t.playing = true; t.playhead = startPos;
        const begin = () => {
          if (waNode !== src) return;
          waCtxStart = ctx.currentTime;
          src.onended = () => {
            if (waNode !== src) return;
            if (t.loop && t.playing) playWebAudio(t.start, t.end);
            else { waNode = null; t.playing = false; layout(); if (onStopCb) onStopCb(); }
          };
          src.start(0, startPos, clipDur);
          layout();
          raf = requestAnimationFrame(tickWebAudio);
        };
        if (ctx.state === "suspended") ctx.resume().then(begin).catch(() => stop());
        else begin();
        return true;
      };

      const tick = () => {
        if (!t.playing) return;
        if (media.seeking) { raf = requestAnimationFrame(tick); return; }
        t.playhead = Math.max(0, media.currentTime - t.offset);
        if (performance.now() - playStartedMs > 120 && t.stopAt != null && media.currentTime >= t.offset + t.stopAt - 0.015) {
          if (t.loop) { play(t.start, t.end, media.muted); return; }
          stop(); return;
        }
        layout();
        if (!media.paused) raf = requestAnimationFrame(tick);
      };

      function stop() {
        const wasPlaying = t.playing;
        playToken++;
        cancelAnimationFrame(raf);
        stopWebAudio();
        if (!media.paused) media.pause();
        t.stopAt = null;
        t.playing = false;
        layout();
        if (wasPlaying && onStopCb) onStopCb();
      }

      const waitSeek = (target) => new Promise((resolve) => {
        if (Math.abs(media.currentTime - target) < 0.04 && !media.seeking) return resolve();
        let done = false;
        const fin = () => { if (done) return; done = true; clearTimeout(to); media.removeEventListener("seeked", fin); resolve(); };
        const to = setTimeout(fin, 400);
        media.addEventListener("seeked", fin, { once: true });
        try { media.currentTime = target; } catch (e) { fin(); }
      });

      const play = async (from, to, muted = t.muted) => {
        stop();
        const myToken = ++playToken;
        if (!isVideo && !muted && audioBuf && playWebAudio(from, to)) return;
        t.stopAt = to; t.playing = true; t.playhead = from;
        media.muted = muted;
        media.volume = Math.max(0, Math.min(1, t.previewGain));
        media.playbackRate = t.speed;
        seeking = false; pendingSeek = null;
        layout();
        await waitSeek(t.offset + from);
        if (myToken !== playToken) return;
        playStartedMs = performance.now();
        try {
          await media.play();
          if (myToken !== playToken) { media.pause(); return; }
          raf = requestAnimationFrame(tick);
        } catch (e) {
          log("warn", "ui:play-error", e);
          if (!muted && audioBuf && playWebAudio(from, to)) return;
          if (myToken === playToken) { t.playing = false; layout(); }
        }
      };

      media.addEventListener("ended", () => {
        if (t.loop && t.playing) play(t.start, t.end, media.muted);
        else if (t.playing && !waNode) stop();
      });

      const toggleRange = (from, to) => { if (t.playing || !media.paused || waNode) stop(); else play(from, to); };
      playSegBtn.addEventListener("click", () => toggleRange(t.start, t.end));
      playCurBtn.addEventListener("click", () => toggleRange(t.playhead >= t.start && t.playhead < t.end - 0.1 ? t.playhead : t.start, t.end));
      playEndBtn.addEventListener("click", () => toggleRange(Math.max(t.start, t.end - 2), t.end));

      const load = (file, { duration, offset = 0, peaks = null, peakMax = 1, width = 0, height = 0 }) => {
        stop(); audioBuf = null;
        if (t.url) URL.revokeObjectURL(t.url);
        t.url = URL.createObjectURL(file);
        Object.assign(t, { dur: duration, offset, start: 0, end: Math.min(duration, DEFAULT_LEN), playhead: 0, peaks, peakMax });
        media.addEventListener("loadeddata", () => { seekTo(0); if (vStage) vStage.redrawPreview(); }, { once: true });
        media.src = t.url;
        media.load();
        if (vStage) vStage.setSourceDims(width, height, true);
        if (WAAS.decodeAudioFile) WAAS.decodeAudioFile(file).then((buf) => { if (t.url) audioBuf = buf; }).catch(() => {});
        changed();
        requestAnimationFrame(drawWave);
      };

      const clear = () => {
        stop(); audioBuf = null;
        if (t.url) URL.revokeObjectURL(t.url);
        t.url = null; media.removeAttribute("src");
        try { media.load(); } catch (e) {}
        if (vStage) vStage.clear();
        Object.assign(t, { dur: 0, start: 0, end: 0, playhead: 0, peaks: null });
        changed(); drawWave();
      };

      layout();
      return {
        el, media, stage: vStage, load, clear, stop, play, seekTo, setStart, setEnd, layout, drawWave,
        setWaveform: (peaks, peakMax = 1) => { t.peaks = peaks; t.peakMax = peakMax || 1; requestAnimationFrame(drawWave); },
        setPreviewGain: (g) => { t.previewGain = g; if (waGain) waGain.gain.value = g; if (!media.paused) media.volume = Math.max(0, Math.min(1, g)); },
        setPlaybackSpeed: (sp) => {
          t.speed = Math.max(0.5, Math.min(2, +sp || 1));
          if (!media.paused) media.playbackRate = t.speed;
          if (waNode) waNode.playbackRate.value = t.speed;
          layout();
        },
        onStop: (fn) => { onStopCb = fn; },
        onChange: (fn) => listeners.add(fn),
        toggleSelection: () => { if (t.dur) toggleRange(t.start, t.end); },
        nudgePlayhead: (delta) => { if (!t.dur) return; stop(); seekTo(t.playhead + delta); },
        setMuted: (m) => { t.muted = m; media.muted = m; },
        get playing() { return t.playing; },
        get loaded() { return t.dur > 0; },
        get start() { return t.start; },
        get end() { return t.end; },
        get playhead() { return t.playhead; },
        get len() { return t.end - t.start; },
      };
    }

    function makeSection(n, title, ...body) {
      const badge = h("span", { class: "n" }, String(n));
      const el = h("section", { class: "off" }, h("h3", null, badge, title), ...body);
      return {
        el,
        setState(enabled) {
          el.classList.toggle("off", !enabled);
        },
      };
    }

    function makeAudioSource(onChange) {
      const s = { file: null };
      const trimmer = makeTrimmer("audio");
      const wrap = h("div", { style: "display:none;margin-top:8px" }, trimmer.el);

      const loadFile = async (f) => {
        picker.setLoading(f.name);
        await run("audio", async () => {
          try {
            const a = await WAAS.probeAudio(f);
            s.file = f;
            trimmer.load(f, { duration: a.duration, peaks: a.peaks, peakMax: a.peakMax });
            wrap.style.display = "";
            picker.setLoaded(f.name, `${fmtT(a.duration)} · ${a.channels === 1 ? "Mono" : "Stereo"} · ${fmtB(f.size)}${a.hasAudio ? "" : " · Silent"}`);
            log("info", "ui:audio-loaded", { name: f.name, type: f.type, bytes: f.size, duration: a.duration, channels: a.channels });
          } catch (e) {
            log("error", "ui:audio-error", e);
            s.file = null; trimmer.clear(); wrap.style.display = "none";
            picker.setError("Could not decode audio: " + e.message);
          }
        });
        onChange();
      };

      const picker = makeDropPicker({
        title: "Drop audio or video file, or browse",
        subtitle: "MP3, M4A, OGG, Opus, WAV, FLAC, MP4, MOV, WebM",
        accept: "audio/*,video/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac,.mp4,.mov,.webm,.mkv",
        icon: "mix",
        onFile: loadFile,
        onClear: () => { s.file = null; trimmer.clear(); wrap.style.display = "none"; onChange(); },
      });

      trimmer.onChange(onChange);
      return {
        els: [picker.el, wrap], trimmer, picker, loadFile,
        get ready() { return !!s.file && trimmer.loaded; },
        get params() { return s.file ? { file: s.file, start: trimmer.start, dur: trimmer.len } : null; },
      };
    }

    // ------------------------------------------------------------ Style, Studio FX, Audio & Quality
    function makeFormat({
      getParams,
      getStage,
      grid = true,
      sync = true,
      still = false,
      motion = true,
      speedAffectsAudio = false,
      defaultFade = 8,
      onGainChange,
      onSpeedChange,
      extras = [],
    }) {
      const f = {
        mode: "fit",       // "fit" | "fill" | "blur" | "color" | "stretch"
        bgColor: "#111b21",
        corner: "square",  // "square" | "rounded" | "squircle" | "circle"
        cropPos: "center",
        borderWidth: 0,    // 0 | 0.016 | 0.03 | 0.045
        borderColor: "#ffffff",
        pad: 0,            // 0 .. 0.16
        chromaOn: false,
        chromaColor: "#00ff00",
        chromaSim: 0.22,
        chromaSmooth: 0.08,
        brightness: 100,
        contrast: 100,
        saturate: 100,
        capText: "",
        capPos: "bottom",
        capStyle: "outline",
        capSize: "m",
        speed: 1,
        loopMode: "normal", // "normal" | "pingpong" | "reverse"
        gain: 1,
        normalize: false,
        fadeMs: defaultFade, // 0 | 8 | 180
        preset: "auto",      // "auto" | "max-res" | "max-fps" | "balanced" | "compact" | "custom"
        customSide: 512,
        customFps: 20,
        maxBytes: 1_000_000,
        openDrawer: null,    // "caption" | "chroma" | "filters" | "motion" | null
        an: null,
        anKey: null,
        showTable: false,
      };

      const styleChanged = () => {
        const stg = getStage ? getStage() : null;
        if (stg) stg.redrawPreview();
        api.onUpdate();
      };

      const mkSeg = (items, getCur, onPick, cls = "seg") => {
        const btns = items.map(([val, label]) =>
          h("button", {
            textContent: label, class: getCur() === val ? "on" : "",
            onclick: () => { onPick(val); refreshSeg(); styleChanged(); },
          })
        );
        const refreshSeg = () => btns.forEach((b, i) => b.classList.toggle("on", getCur() === items[i][0]));
        return { el: h("span", { class: cls }, btns), btns, refreshSeg };
      };

      // 1. Layout & Shape
      const modeSeg = mkSeg([["fit", "Fit"], ["fill", "Fill"], ["blur", "Blur"], ["color", "Color"], ["stretch", "Stretch"]], () => f.mode, (v) => (f.mode = v));
      const bgColorInp = h("input", { type: "color", value: f.bgColor, title: "Background fill color", style: "display:none", oninput: () => { f.bgColor = bgColorInp.value; styleChanged(); } });
      const alignSeg = mkSeg([["start", "Top"], ["center", "Center"], ["end", "Bottom"]], () => f.cropPos, (v) => (f.cropPos = v), "seg sm");
      const cornerSeg = mkSeg([["square", "Square"], ["rounded", "Rounded"], ["squircle", "Squircle"], ["circle", "Circle"]], () => f.corner, (v) => (f.corner = v));

      // 2. Outline & Padding
      const borderSeg = mkSeg([[0, "None"], [0.016, "Thin"], [0.03, "Medium"], [0.046, "Bold"]], () => f.borderWidth, (v) => (f.borderWidth = v));
      const borderColorInp = h("input", { type: "color", value: f.borderColor, title: "Outline color", style: "display:none", oninput: () => { f.borderColor = borderColorInp.value; styleChanged(); } });
      const padVal = h("span", { class: "tabular muted", style: "min-width:28px" }, "0%");
      const padSlider = h("input", {
        type: "range", min: 0, max: 16, step: 1, value: 0, style: "width:74px", title: "Canvas margin / padding",
        oninput: () => { f.pad = +padSlider.value / 100; padVal.textContent = padSlider.value + "%"; styleChanged(); },
      });

      // 3. Expandable Studio FX Drawers (Caption, Remove BG, Filters, Motion)
      const toggleDrawer = (id) => { f.openDrawer = f.openDrawer === id ? null : id; styleChanged(); };
      const capChip = h("button", { class: "chip", textContent: "+ Caption", onclick: () => { toggleDrawer("caption"); if (f.openDrawer === "caption") capInp.focus(); } });
      const chromaChip = h("button", { class: "chip", textContent: "+ Remove BG", onclick: () => toggleDrawer("chroma") });
      const filterChip = h("button", { class: "chip", textContent: "+ Filters", onclick: () => toggleDrawer("filters") });
      const motionChip = h("button", { class: "chip", textContent: "+ Motion", style: motion ? "" : "display:none", onclick: () => toggleDrawer("motion") });

      // Drawer A: Caption
      const capInp = h("input", {
        type: "text", maxLength: 120, placeholder: "Sticker text overlay…", class: "grow",
        oninput: () => { f.capText = capInp.value; styleChanged(); },
      });
      const capClearBtn = h("button", { class: "sec sm", textContent: "Clear", onclick: () => { f.capText = ""; capInp.value = ""; styleChanged(); } });
      const capPosSeg = mkSeg([["top", "Top"], ["mid", "Middle"], ["bottom", "Bottom"]], () => f.capPos, (v) => (f.capPos = v), "seg sm");
      const capStyleSeg = mkSeg([["outline", "Outline"], ["yellow", "Yellow"], ["box", "Dark Box"]], () => f.capStyle, (v) => (f.capStyle = v), "seg sm");
      const capSizeSeg = mkSeg([["s", "S"], ["m", "M"], ["l", "L"]], () => f.capSize, (v) => (f.capSize = v), "seg sm");
      const capDrawer = h("div", { class: "fx-drawer", style: "display:none" },
        h("div", { class: "fx-line" }, capInp, capClearBtn),
        h("div", { class: "fx-line" }, h("span", { class: "fx-lbl" }, "Position"), capPosSeg.el, h("span", { class: "fx-lbl" }, "Style"), capStyleSeg.el, h("span", { class: "fx-lbl" }, "Size"), capSizeSeg.el)
      );

      // Drawer B: Remove BG (Chroma / Color Key)
      const setChromaPreset = (on, col) => {
        f.chromaOn = on;
        if (col) { f.chromaColor = col; chromaColorInp.value = col; }
        styleChanged();
      };
      const chOffBtn = h("button", { textContent: "Off", onclick: () => setChromaPreset(false) });
      const chGreenBtn = h("button", { textContent: "Green", onclick: () => setChromaPreset(true, "#00ff00") });
      const chWhiteBtn = h("button", { textContent: "White", onclick: () => setChromaPreset(true, "#ffffff") });
      const chBlackBtn = h("button", { textContent: "Black", onclick: () => setChromaPreset(true, "#000000") });
      const chSeg = h("span", { class: "seg sm" }, chOffBtn, chGreenBtn, chWhiteBtn, chBlackBtn);
      const chromaColorInp = h("input", {
        type: "color", value: f.chromaColor, title: "Key color to remove",
        oninput: () => { f.chromaOn = true; f.chromaColor = chromaColorInp.value; styleChanged(); },
      });
      const pickFrameBtn = h("button", {
        class: "sec sm", textContent: "Pick on Frame",
        onclick: () => {
          const stg = getStage ? getStage() : null;
          if (!stg) return;
          stg.startColorPick((hex) => { f.chromaOn = true; f.chromaColor = hex; chromaColorInp.value = hex; styleChanged(); });
        },
      });
      const simVal = h("span", { class: "tabular muted" }, "22%");
      const simSlider = h("input", {
        type: "range", min: 4, max: 55, step: 1, value: 22, style: "width:84px",
        oninput: () => { f.chromaOn = true; f.chromaSim = +simSlider.value / 100; simVal.textContent = simSlider.value + "%"; styleChanged(); },
      });
      const smVal = h("span", { class: "tabular muted" }, "8%");
      const smSlider = h("input", {
        type: "range", min: 1, max: 25, step: 1, value: 8, style: "width:70px",
        oninput: () => { f.chromaOn = true; f.chromaSmooth = +smSlider.value / 100; smVal.textContent = smSlider.value + "%"; styleChanged(); },
      });
      const chromaDrawer = h("div", { class: "fx-drawer", style: "display:none" },
        h("div", { class: "fx-line" }, h("span", { class: "fx-lbl" }, "Key"), chSeg, chromaColorInp, pickFrameBtn),
        h("div", { class: "fx-line" }, h("span", { class: "fx-lbl" }, "Tolerance"), simSlider, simVal, h("span", { class: "fx-lbl" }, "Softness"), smSlider, smVal)
      );

      // Drawer C: Filters
      const brVal = h("span", { class: "tabular muted" }, "100%");
      const brSlider = h("input", { type: "range", min: 50, max: 150, step: 5, value: 100, style: "width:74px", oninput: () => { f.brightness = +brSlider.value; brVal.textContent = f.brightness + "%"; styleChanged(); } });
      const ctVal = h("span", { class: "tabular muted" }, "100%");
      const ctSlider = h("input", { type: "range", min: 50, max: 150, step: 5, value: 100, style: "width:74px", oninput: () => { f.contrast = +ctSlider.value; ctVal.textContent = f.contrast + "%"; styleChanged(); } });
      const saVal = h("span", { class: "tabular muted" }, "100%");
      const saSlider = h("input", { type: "range", min: 0, max: 200, step: 10, value: 100, style: "width:74px", oninput: () => { f.saturate = +saSlider.value; saVal.textContent = f.saturate + "%"; styleChanged(); } });
      const fltResetBtn = h("button", {
        class: "sec sm", textContent: "Reset",
        onclick: () => {
          f.brightness = f.contrast = f.saturate = 100;
          brSlider.value = ctSlider.value = saSlider.value = 100;
          brVal.textContent = ctVal.textContent = saVal.textContent = "100%";
          styleChanged();
        },
      });
      const filterDrawer = h("div", { class: "fx-drawer", style: "display:none" },
        h("div", { class: "fx-line" },
          h("span", { class: "fx-lbl" }, "Bright"), brSlider, brVal,
          h("span", { class: "fx-lbl" }, "Contrast"), ctSlider, ctVal,
          h("span", { class: "fx-lbl" }, "Color"), saSlider, saVal,
          fltResetBtn
        )
      );

      // Drawer D: Motion (Speed & Loop)
      const speedSeg = mkSeg(
        [[0.5, "0.5×"], [0.75, "0.75×"], [1, "1×"], [1.25, "1.25×"], [1.5, "1.5×"], [2, "2×"]],
        () => f.speed,
        (v) => { f.speed = v; if (onSpeedChange) onSpeedChange(v); },
        "seg sm"
      );
      const loopSeg = mkSeg([["normal", "Normal"], ["pingpong", "Boomerang"], ["reverse", "Reverse"]], () => f.loopMode, (v) => (f.loopMode = v), "seg sm");
      const motionDrawer = h("div", { class: "fx-drawer", style: "display:none" },
        h("div", { class: "fx-line" }, h("span", { class: "fx-lbl" }, "Speed"), speedSeg.el, h("span", { class: "fx-lbl" }, "Motion"), loopSeg.el)
      );

      // 4. Audio Row
      const gainVal = h("span", { class: "tabular", style: "font-size:12px;font-weight:700;min-width:36px" }, "100%");
      const gainSlider = h("input", {
        type: "range", min: 50, max: 250, step: 5, value: 100, style: "width:96px", title: "Volume (double-click to reset)",
        oninput: () => { f.gain = +gainSlider.value / 100; gainVal.textContent = gainSlider.value + "%"; if (onGainChange) onGainChange(f.gain); api.onUpdate(); },
        ondblclick: () => { gainSlider.value = 100; f.gain = 1; gainVal.textContent = "100%"; if (onGainChange) onGainChange(1); api.onUpdate(); },
      });
      const normBtn = h("button", { class: "chip", textContent: "Normalize", title: "Boost quiet audio safely without clipping", onclick: () => { f.normalize = !f.normalize; normBtn.classList.toggle("on", f.normalize); api.onUpdate(); } });
      const fadeSeg = mkSeg([[0, "No Fade"], [8, "Click-free"], [180, "Smooth"]], () => f.fadeMs, (v) => (f.fadeMs = v), "seg sm");

      // 5. Clean Output Quality Selector (Zero bloated cards, always interactive)
      const presetSeg = mkSeg(
        [["auto", "Auto"], ["max-res", "Max Res"], ["max-fps", "Max FPS"], ["balanced", "Balanced"], ["compact", "Compact"], ["custom", "Custom"]],
        () => f.preset,
        (v) => { f.preset = v; renderEstimate(); },
        "seg"
      );
      const estBtn = h("button", { class: "sec sm", textContent: "Check Sizes", title: "Estimate file sizes across resolutions and frame rates" });

      const sideSeg = mkSeg([[512, "512"], [384, "384"], [320, "320"], [256, "256"], [192, "192"]], () => f.customSide, (v) => { f.customSide = v; renderEstimate(); }, "seg sm");
      const fpsSeg = mkSeg([[30, "30"], [25, "25"], [20, "20"], [15, "15"], [12, "12"], [8, "8"]], () => f.customFps, (v) => { f.customFps = v; renderEstimate(); }, "seg sm");
      const limitSeg = mkSeg([[1_000_000, "1 MB"], [500_000, "500 KB"], [300_000, "300 KB"]], () => f.maxBytes, (v) => { f.maxBytes = v; renderEstimate(); }, "seg sm");
      const customSub = h("div", { class: "q-sub", style: "display:none" },
        h("span", { class: "vstage-grp" }, h("span", { class: "fx-lbl" }, "Size"), sideSeg.el),
        h("span", { class: "vstage-grp" }, h("span", { class: "fx-lbl" }, "FPS"), fpsSeg.el),
        h("span", { class: "vstage-grp" }, h("span", { class: "fx-lbl" }, "Limit"), limitSeg.el)
      );

      const estText = h("span");
      const tableToggleBtn = h("button", {
        class: "sec sm", textContent: "Size Table ▾",
        onclick: () => { f.showTable = !f.showTable; tableWrap.style.display = f.showTable ? "" : "none"; tableToggleBtn.textContent = f.showTable ? "Hide Table ▴" : "Size Table ▾"; },
      });
      const estRow = h("div", { class: "q-est-row", style: "display:none" }, estText, tableToggleBtn);
      const calcBarIn = h("div");
      const calcBar = h("div", { class: "bar", style: "display:none;grid-column:2;margin-top:0" }, calcBarIn);
      const tableWrap = h("div", { class: "q-table-wrap", style: "display:none" });

      // Advanced
      const syncNum = h("input", { type: "number", min: 0, max: 1000, step: 10, value: store.get("waas-sync-ms", 0) });
      syncNum.addEventListener("change", () => { store.set("waas-sync-ms", +syncNum.value || 0); api.onUpdate(); });
      const bitrateSel = h("select", null,
        h("option", { value: "0", textContent: "Auto (up to 48 kbps)" }),
        h("option", { value: "32", textContent: "32 kbps" }),
        h("option", { value: "48", textContent: "48 kbps" }),
        h("option", { value: "64", textContent: "64 kbps" })
      );
      bitrateSel.value = String(store.get("waas-audio-kbps", 0));
      bitrateSel.addEventListener("change", () => { store.set("waas-audio-kbps", +bitrateSel.value || 0); api.onUpdate(); });
      const stillChk = h("input", { type: "checkbox", onchange: () => api.onUpdate() });
      const autoGateChk = h("input", {
        type: "checkbox", checked: store.get("waas-auto-gating", true) !== false,
        onchange: () => { store.set("waas-auto-gating", autoGateChk.checked); if (autoGateChk.checked && WAAS.wa && WAAS.wa.isReady()) WAAS.wa.forceSoundStickers(); },
      });

      const advRows = [];
      if (sync) advRows.push(h("div", { class: "row tight" }, h("span", { class: "opt-lbl" }, "Sync delay (ms)"), syncNum, h("span", { class: "muted" }, "Delays first frame if mobile audio lags")));
      advRows.push(h("div", { class: "row tight" }, h("span", { class: "opt-lbl" }, "Opus bitrate"), bitrateSel));
      if (still) advRows.push(h("label", { class: "chk" }, stillChk, h("span", null, "Send as static WebP (experimental)")));
      advRows.push(h("label", { class: "chk" }, autoGateChk, h("span", null, "Auto-enable sound sticker playback in WhatsApp Web")));
      const advanced = h("details", null, h("summary", null, "Advanced"), ...advRows);

      const getStyleObj = () => {
        const stg = getStage ? getStage() : null;
        const tr = stg ? stg.getTransform() : { crop: { x: 0, y: 0, w: 1, h: 1 }, rot: 0, flipH: false, flipV: false };
        return {
          mode: f.mode,
          bgColor: f.bgColor,
          corner: f.corner,
          cropPos: f.cropPos,
          crop: tr.crop,
          rot: tr.rot,
          flipH: tr.flipH,
          flipV: tr.flipV,
          pad: f.pad,
          borderWidth: f.borderWidth,
          borderColor: f.borderColor,
          chroma: f.chromaOn ? { enabled: true, color: f.chromaColor, similarity: f.chromaSim, smoothness: f.chromaSmooth } : null,
          filters: { brightness: f.brightness, contrast: f.contrast, saturate: f.saturate },
          caption: f.capText.trim() ? { text: f.capText.trim(), pos: f.capPos, style: f.capStyle, size: f.capSize } : null,
        };
      };

      const fileId = (x) => (x ? x.name + "|" + x.size + "|" + x.lastModified : "");
      const visualKey = () => {
        const p = getParams();
        if (!p) return null;
        const v = p.visual;
        const followsAudio = v.kind === "image" || p.fit !== "independent";
        const aEff = p.audio.dur / (speedAffectsAudio ? f.speed : 1);
        return JSON.stringify([
          v.kind, fileId(v.file), +(v.start || 0).toFixed(3), +(v.dur || 0).toFixed(3),
          followsAudio ? p.fit : "", followsAudio ? +aEff.toFixed(3) : "",
          motion ? f.speed : 1, motion ? f.loopMode : "normal",
          getStyleObj(),
        ]);
      };
      const qualitySelKey = () => JSON.stringify([f.preset, f.preset === "custom" ? f.customSide : 0, f.preset === "custom" ? f.customFps : 0, f.maxBytes]);
      const webpKey = () => {
        const vk = visualKey();
        if (!vk) return null;
        return JSON.stringify([vk, qualitySelKey(), sync ? +syncNum.value || 0 : 0, still && stillChk.checked]);
      };
      const fullKey = () => {
        const p = getParams();
        if (!p) return null;
        return JSON.stringify([webpKey(), fileId(p.audio.file), +p.audio.start.toFixed(3), +p.audio.dur.toFixed(3), speedAffectsAudio ? f.speed : 1, api.options().audioOpts]);
      };

      const fresh = () => !!f.an && f.anKey === visualKey();
      const reset = () => {
        if (f.an) WAAS.release(f.an);
        f.an = null; f.anKey = null; f.showTable = false;
        estRow.style.display = "none"; tableWrap.style.display = "none"; tableWrap.textContent = "";
        tableToggleBtn.textContent = "Size Table ▾";
      };

      const pickCurrentCell = (an) =>
        WAAS.pickQualityCell(an, { preset: f.preset, side: f.customSide, fps: f.customFps, maxBytes: f.maxBytes });

      function renderEstimate() {
        tableWrap.textContent = "";
        if (!f.an || !fresh()) {
          estRow.style.display = "none";
          tableWrap.style.display = "none";
          return;
        }
        const cur = pickCurrentCell(f.an);
        estRow.style.display = "";
        estText.textContent = "";
        if (cur) {
          const fallbackNote =
            f.preset === "custom" && (cur.side !== f.customSide || cur.fps !== f.customFps)
              ? ` (auto-fitted from ${f.customSide}px/${f.customFps}fps)`
              : "";
          estText.append(
            "Estimated output: ",
            h("strong", null, `${cur.side}×${cur.side} · ${cur.fps} fps · ~${fmtB(cur.est)}`),
            fallbackNote
          );
        } else {
          estText.textContent = "Clip exceeds size limit. Shorten duration or raise speed.";
        }

        const safeLimit = Math.round(f.maxBytes * 0.91);
        const visibleSides = [512, 384, 320, 256, 192, 128].filter((s) =>
          f.an.cells.some((c) => c.side === s && c.state !== "out" && c.estMin <= safeLimit)
        );
        const visibleFps = [30, 25, 20, 15, 12, 10, 8].filter((fp) =>
          visibleSides.some((s) => {
            const c = f.an.cells.find((x) => x.side === s && x.fps === fp);
            return c && c.state !== "out" && c.estMin <= safeLimit;
          })
        );
        tableToggleBtn.style.display = visibleSides.length && visibleFps.length ? "" : "none";
        if (!visibleSides.length || !visibleFps.length) { tableWrap.style.display = "none"; return; }

        const thead = h("tr", null, h("th", { class: "side" }, "px \\ fps"), visibleFps.map((x) => h("th", null, String(x))));
        const rows = visibleSides.map((side) =>
          h("tr", null,
            h("th", { class: "side" }, String(side)),
            visibleFps.map((fps) => {
              const c = f.an.cells.find((x) => x.side === side && x.fps === fps);
              const st = !c || c.state === "out" ? "out" : c.est <= safeLimit ? "ok" : c.estMin <= safeLimit ? "low" : "no";
              const can = st === "ok" || st === "low";
              const isSel = cur && cur.side === side && cur.fps === fps;
              return h("td", null, h("button", {
                class: st + (isSel ? " sel" : ""),
                textContent: can ? Math.round(c.est / 1000) + " KB" : "—",
                disabled: !can,
                title: can ? `${side}×${side} @ ${fps} fps (~${fmtB(c.est)})` : "Exceeds size limit",
                onclick: () => {
                  f.preset = "custom";
                  f.customSide = side;
                  f.customFps = fps;
                  presetSeg.refreshSeg();
                  sideSeg.refreshSeg();
                  fpsSeg.refreshSeg();
                  renderEstimate();
                  api.onUpdate();
                },
              }));
            })
          )
        );
        tableWrap.append(h("table", { class: "q-table" }, thead, rows));
        tableWrap.style.display = f.showTable ? "" : "none";
      }

      const runAnalyze = async (signal, extProgress, showOwnBar = true) => {
        const p = getParams();
        if (!p) throw new Error("Select media first.");
        if (f.an) WAAS.release(f.an);
        f.an = null; f.anKey = null;
        const k = visualKey();
        const vParam = { ...p.visual, speed: motion ? f.speed : 1 };
        const aParam = { ...p.audio, speed: speedAffectsAudio ? f.speed : 1 };
        const an = await WAAS.analyze({
          ...p,
          visual: vParam,
          audio: aParam,
          style: getStyleObj(),
          speed: motion ? f.speed : 1,
          loopMode: motion ? f.loopMode : "normal",
          signal,
          onProgress: (txt, frac) => {
            if (showOwnBar) { calcBar.style.display = frac > 0 && frac < 1 ? "" : "none"; calcBarIn.style.width = Math.round(frac * 100) + "%"; }
            if (extProgress) extProgress(txt, frac);
          },
        });
        f.an = an; f.anKey = k;
        calcBar.style.display = "none";
        renderEstimate();
        return an;
      };

      estBtn.addEventListener("click", async () => {
        if (!getParams()) return;
        try { await run("analyze", (signal) => runAnalyze(signal, null, true)); }
        catch (e) { if (e.name !== "AbortError") G.showToast("Estimate failed: " + e.message); }
        calcBar.style.display = "none";
        api.onUpdate();
      });

      const gridChildren = [
        h("span", { class: "opt-lbl" }, "Layout"), h("div", { class: "opt-row" }, modeSeg.el, bgColorInp, alignSeg.el),
        h("span", { class: "opt-lbl" }, "Shape"), cornerSeg.el,
        h("span", { class: "opt-lbl" }, "Outline"), h("div", { class: "opt-row" }, borderSeg.el, borderColorInp, h("span", { class: "fx-lbl", style: "margin-left:4px" }, "Pad"), padSlider, padVal),
        h("span", { class: "opt-lbl" }, "Effects"), h("div", { class: "opt-row" }, capChip, chromaChip, filterChip, motionChip),
        capDrawer, chromaDrawer, filterDrawer, motionDrawer,
        h("span", { class: "opt-lbl" }, "Audio"), h("div", { class: "opt-row" }, gainSlider, gainVal, normBtn, fadeSeg.el),
      ];
      if (grid) {
        gridChildren.push(
          h("span", { class: "opt-lbl" }, "Quality"), h("div", { class: "opt-row" }, presetSeg.el, estBtn),
          customSub,
          calcBar,
          estRow,
          tableWrap
        );
      }

      const body = [...extras, h("div", { class: "opt-grid" }, ...gridChildren), advanced];

      const api = {
        body,
        onUpdate: () => {},
        getStyleObj,
        refresh() {
          const has = !!getParams();
          const stg = getStage ? getStage() : null;
          if (stg) {
            stg.bindStyleGetter(getStyleObj);
            stg.refresh();
          }
          const cDims = stg ? stg.getCroppedDims() : null;
          const nonSq = !!(cDims && cDims.w && cDims.h && Math.abs(cDims.w - cDims.h) > 4);

          bgColorInp.style.display = f.mode === "color" ? "" : "none";
          alignSeg.el.style.display = f.mode === "fill" && nonSq ? "" : "none";
          if (nonSq) {
            const tall = cDims.h > cDims.w;
            alignSeg.btns[0].textContent = tall ? "Top" : "Left";
            alignSeg.btns[2].textContent = tall ? "Bottom" : "Right";
          }
          borderColorInp.style.display = f.borderWidth > 0 ? "" : "none";

          const hasCap = !!f.capText.trim();
          const hasFlt = f.brightness !== 100 || f.contrast !== 100 || f.saturate !== 100;
          const hasMot = f.speed !== 1 || f.loopMode !== "normal";
          capChip.textContent = hasCap ? "Caption •" : "+ Caption";
          chromaChip.textContent = f.chromaOn ? "Remove BG •" : "+ Remove BG";
          filterChip.textContent = hasFlt ? "Filters •" : "+ Filters";
          motionChip.textContent = hasMot ? `Motion (${f.speed}×)` : "+ Motion";
          capChip.classList.toggle("on", hasCap); capChip.classList.toggle("open", f.openDrawer === "caption");
          chromaChip.classList.toggle("on", f.chromaOn); chromaChip.classList.toggle("open", f.openDrawer === "chroma");
          filterChip.classList.toggle("on", hasFlt); filterChip.classList.toggle("open", f.openDrawer === "filters");
          motionChip.classList.toggle("on", hasMot); motionChip.classList.toggle("open", f.openDrawer === "motion");

          capDrawer.style.display = f.openDrawer === "caption" ? "" : "none";
          chromaDrawer.style.display = f.openDrawer === "chroma" ? "" : "none";
          filterDrawer.style.display = f.openDrawer === "filters" ? "" : "none";
          motionDrawer.style.display = motion && f.openDrawer === "motion" ? "" : "none";

          chOffBtn.classList.toggle("on", !f.chromaOn);
          chGreenBtn.classList.toggle("on", f.chromaOn && f.chromaColor.toLowerCase() === "#00ff00");
          chWhiteBtn.classList.toggle("on", f.chromaOn && f.chromaColor.toLowerCase() === "#ffffff");
          chBlackBtn.classList.toggle("on", f.chromaOn && f.chromaColor.toLowerCase() === "#000000");

          if (grid) {
            customSub.style.display = f.preset === "custom" ? "" : "none";
            estBtn.disabled = G.busy || !has;
            if (!fresh()) { estRow.style.display = "none"; tableWrap.style.display = "none"; }
          }

          const allBtns = [
            ...modeSeg.btns, ...alignSeg.btns, ...cornerSeg.btns, ...borderSeg.btns,
            ...capPosSeg.btns, ...capStyleSeg.btns, ...capSizeSeg.btns,
            chOffBtn, chGreenBtn, chWhiteBtn, chBlackBtn, pickFrameBtn, fltResetBtn,
            ...speedSeg.btns, ...loopSeg.btns, ...fadeSeg.btns,
            ...presetSeg.btns, ...sideSeg.btns, ...fpsSeg.btns, ...limitSeg.btns,
            capChip, chromaChip, filterChip, motionChip, normBtn,
          ];
          allBtns.forEach((b) => (b.disabled = G.busy));
          gainSlider.disabled = padSlider.disabled = simSlider.disabled = smSlider.disabled = brSlider.disabled = ctSlider.disabled = saSlider.disabled = G.busy;
        },
        get ready() { return !!getParams(); },
        get analyzed() { return fresh(); },
        get speed() { return f.speed; },
        getParams,
        reset, webpKey, fullKey,
        syncStored() {
          syncNum.value = store.get("waas-sync-ms", 0);
          bitrateSel.value = String(store.get("waas-audio-kbps", 0));
          autoGateChk.checked = store.get("waas-auto-gating", true) !== false;
        },
        options: () => ({
          maxBytes: f.maxBytes,
          syncMs: sync ? +syncNum.value || 0 : 0,
          still: still && stillChk.checked,
          audioOpts: {
            gain: f.gain,
            normalize: f.normalize,
            fadeMs: f.fadeMs,
            speed: speedAffectsAudio ? f.speed : 1,
            targetKbps: +bitrateSel.value || 0,
          },
        }),
        async prepare(signal, onProgress) {
          const p = getParams();
          const aParam = { ...p.audio, speed: speedAffectsAudio ? f.speed : 1 };
          if (grid) {
            if (!fresh()) await runAnalyze(signal, onProgress, false);
            const cell = pickCurrentCell(f.an);
            if (!cell) throw new Error("Exceeds size limit. Shorten clip duration or increase speed.");
            return { an: f.an, side: cell.side, fps: cell.fps, audio: aParam, temp: false };
          }
          const an = await WAAS.analyze({
            ...p,
            audio: aParam,
            style: getStyleObj(),
            signal,
            onProgress,
          });
          return { an, side: an.auto.side, fps: an.auto.fps, audio: aParam, temp: true };
        },
      };
      return api;
    }

    // ------------------------------------------------------------ Create, Preview & Send
    function makeCreate({ fmt, getBase }) {
      const META_KEY = "waas-meta";
      const packInput = h("input", { type: "text", maxLength: 128, placeholder: "Pack name" });
      const authorInput = h("input", { type: "text", maxLength: 128, placeholder: "Author" });
      const emojiInput = h("input", { type: "text", maxLength: 16, placeholder: "🔊", style: "text-align:center", title: "Up to 3 emoji tags" });

      const loadMeta = () => { const m = store.get(META_KEY, {}) || {}; packInput.value = m.packName || ""; authorInput.value = m.publisher || ""; emojiInput.value = m.emojis || "🔊"; };
      const saveMeta = () => store.set(META_KEY, { packName: packInput.value, publisher: authorInput.value, emojis: emojiInput.value || "🔊" });
      loadMeta();
      [packInput, authorInput, emojiInput].forEach((inp) => inp.addEventListener("change", saveMeta));

      const createBtn = h("button", { class: "act", textContent: "Create Sticker" });
      const cancelBtn = h("button", { class: "sec", textContent: "Cancel", style: "display:none" });
      const barIn = h("div");
      const status = h("div", { class: "status" });

      // Preview
      const resImg = h("img", { class: "wa-sticker", alt: "Sticker preview" });
      const waStage = h("div", { class: "wa-stage", title: "Click to play sticker and audio" }, resImg, h("div", { class: "wa-sound-badge" }, ICONS.volume(13)));
      const resAudio = h("audio", { controls: true });
      const togetherBtn = h("button", { class: "sec sm", textContent: "Play Synced" });
      const specLine = h("div", { class: "muted tabular", style: "font-size:11.5px" });
      const mStickerVal = h("span"), mStickerFill = h("div", { class: "meter-fill" });
      const mAudioVal = h("span"), mAudioFill = h("div", { class: "meter-fill" });
      const meters = h("div", { class: "meters" },
        h("div", null, h("div", { class: "meter-top" }, h("span", null, "Sticker"), mStickerVal), h("div", { class: "meter-bar" }, mStickerFill)),
        h("div", null, h("div", { class: "meter-top" }, h("span", null, "Audio"), mAudioVal), h("div", { class: "meter-bar" }, mAudioFill))
      );

      // Clean Send Target controls (Zero status dots)
      let sendTarget = store.get("waas-target", "active");
      let openFwd = store.get("waas-forward", false);
      const tgtActiveBtn = h("button", { textContent: "Active Chat", onclick: () => { sendTarget = "active"; store.set("waas-target", sendTarget); refreshSendBtns(); refreshChatTarget(); } });
      const tgtSelfBtn = h("button", { textContent: "My Chat (You)", onclick: () => { sendTarget = "self"; store.set("waas-target", sendTarget); refreshSendBtns(); refreshChatTarget(); } });
      const tgtSeg = h("span", { class: "seg" }, tgtActiveBtn, tgtSelfBtn);
      const fwdToggle = h("button", {
        class: "chip" + (openFwd ? " on" : ""), textContent: "Open Forward",
        onclick: () => { openFwd = !openFwd; store.set("waas-forward", openFwd); fwdToggle.classList.toggle("on", openFwd); },
      });
      const refreshSendBtns = () => {
        tgtActiveBtn.classList.toggle("on", sendTarget === "active");
        tgtSelfBtn.classList.toggle("on", sendTarget === "self");
      };
      refreshSendBtns();

      const chatText = h("span", { class: "target-note" });
      const sendBtn = h("button", { class: "act" }, ICONS.send(13), h("span", null, "Send Sticker"));
      const fwdLastBtn = h("button", { class: "sec", textContent: "Forward…", style: "display:none" });
      const dlBtn = h("button", { class: "sec" }, ICONS.download(13), h("span", null, "Download"));

      // Save to Pack bar
      const packSel = h("select");
      const addPackBtn = h("button", { class: "sec", textContent: "+ Add to Pack" });
      const syncPackOptions = () => {
        const prev = packSel.value || store.get("waas-last-pack", "");
        packSel.textContent = "";
        for (const p of G.packsCache) {
          packSel.append(h("option", { value: p.id, textContent: `${p.name} (${p.count}/${WAAS.packs ? WAAS.packs.MAX_PACK_STICKERS : 30})` }));
        }
        packSel.append(h("option", { value: "__new__", textContent: "+ New pack (from Pack Name above)" }));
        if (prev && G.packsCache.some((p) => p.id === prev)) packSel.value = prev;
        else if (G.packsCache.length) packSel.value = G.packsCache[0].id;
        else packSel.value = "__new__";
      };
      packSel.addEventListener("change", () => {
        if (packSel.value && packSel.value !== "__new__") {
          store.set("waas-last-pack", packSel.value);
          const found = G.packsCache.find((p) => p.id === packSel.value);
          if (found) {
            packInput.value = found.name;
            authorInput.value = found.author || "";
            saveMeta();
          }
        }
      });

      addPackBtn.addEventListener("click", async () => {
        if (!c.result || !WAAS.packs) return;
        try {
          let targetId = packSel.value;
          if (!targetId || targetId === "__new__") {
            const pName = packInput.value.trim();
            if (!pName) {
              setStatus("Enter a Pack Name above to create a new pack.", null, "err");
              packInput.focus();
              return;
            }
            const created = await WAAS.packs.create({ name: pName, author: authorInput.value.trim() });
            targetId = created.id;
            store.set("waas-last-pack", targetId);
          }
          const { sticker, count } = await WAAS.packs.addSticker(targetId, {
            webp: c.result.webp,
            ogg: c.result.ogg,
            info: { ...c.result.info, emojis: WAAS.parseEmojis(emojiInput.value) },
            name: getBase(),
          });
          await G.refreshPacks(targetId);
          setStatus(`Saved "${sticker.name}" to ${sticker.info.packName} (${count}).`, 1, "ok");
          G.showToast(`Added to ${sticker.info.packName} (${count})`);
        } catch (e) {
          setStatus("Could not save to pack: " + e.message, null, "err");
        }
      });

      const staleNote = h("div", { class: "stale", style: "display:none;margin-top:6px" }, "Settings changed. Click Update Sticker to apply.");
      const previewCard = h("div", { class: "preview-card" },
        waStage,
        h("div", { class: "preview-meta" }, h("div", { class: "row tight", style: "margin:0" }, togetherBtn, specLine), resAudio, meters)
      );
      const result = h("div", { style: "display:none" },
        staleNote, previewCard,
        h("div", { class: "send-box" },
          h("div", { class: "row tight", style: "margin:0" }, tgtSeg, fwdToggle, chatText),
          h("div", { class: "row tight", style: "margin:0" }, dlBtn, fwdLastBtn, h("span", { class: "grow" }), sendBtn),
          h("div", { class: "pack-bar" }, packSel, addPackBtn)
        )
      );

      const c = { result: null, key: null, webpKey: null, urls: [], lastMsg: null, previewNode: null, previewBuf: null, playing: false };
      const setPlayingUI = (on) => { c.playing = !!on; waStage.classList.toggle("playing", c.playing); togetherBtn.textContent = c.playing ? "Stop" : "Play Synced"; };
      const stopPreview = () => {
        if (c.previewNode) { try { c.previewNode.onended = null; c.previewNode.stop(); c.previewNode.disconnect(); } catch (e) {} c.previewNode = null; }
        try { if (!resAudio.paused) resAudio.pause(); } catch (e) {}
        setPlayingUI(false);
      };
      resAudio.addEventListener("play", () => setPlayingUI(true));
      resAudio.addEventListener("pause", () => { if (!c.previewNode) setPlayingUI(false); });
      resAudio.addEventListener("ended", () => { if (!c.previewNode) setPlayingUI(false); });

      const setStatus = (txt, frac, kind = "") => {
        status.textContent = txt || "";
        status.className = "status" + (kind ? " " + kind : "");
        if (frac != null) barIn.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + "%";
      };
      const revoke = () => { c.urls.forEach((u) => URL.revokeObjectURL(u)); c.urls = []; };
      const clear = () => { stopPreview(); c.result = null; c.key = null; c.webpKey = null; c.lastMsg = null; c.previewBuf = null; fwdLastBtn.style.display = "none"; result.style.display = "none"; revoke(); setStatus("", 0); };

      const refreshChatTarget = () => {
        chatText.textContent = "";
        const waOk = WAAS.wa && WAAS.wa.isReady();
        if (!waOk) {
          chatText.textContent = "WhatsApp offline — download & packs available";
          return;
        }
        if (sendTarget === "self") {
          chatText.textContent = "Sends to your personal chat";
          return;
        }
        const info = WAAS.wa.getActiveChatInfo();
        if (info) chatText.append("Target: ", h("strong", null, info.title));
        else chatText.textContent = "Open a chat in WhatsApp to send";
      };

      const playPreviewViaWebAudio = async () => {
        if (!c.result) return false;
        const ctx = getAudioCtx();
        if (!ctx) return false;
        if (ctx.state === "suspended") await ctx.resume();
        if (!c.previewBuf) c.previewBuf = await ctx.decodeAudioData((await c.result.ogg.arrayBuffer()).slice(0));
        const src = ctx.createBufferSource();
        src.buffer = c.previewBuf;
        src.connect(ctx.destination);
        c.previewNode = src;
        setPlayingUI(true);
        src.onended = () => { if (c.previewNode === src) { c.previewNode = null; setPlayingUI(false); } };
        src.start(0);
        return true;
      };

      const replaySynced = async () => {
        if (!c.result) return;
        if (c.playing) { stopPreview(); return; }
        stopPreview();
        const u = resImg.src; resImg.src = ""; resImg.src = u;
        resAudio.muted = false; resAudio.volume = 1;
        try { resAudio.currentTime = 0; await resAudio.play(); setPlayingUI(true); }
        catch (e) {
          try { await playPreviewViaWebAudio(); } catch (e2) { log("error", "ui:preview-audio-failed", e2); setPlayingUI(false); }
        }
      };
      waStage.addEventListener("click", replaySynced);
      togetherBtn.addEventListener("click", replaySynced);

      createBtn.addEventListener("click", async () => {
        if (!fmt.ready) return;
        c.lastMsg = null; fwdLastBtn.style.display = "none";
        try {
          const canAudioOnly = !!c.result && c.webpKey === fmt.webpKey();
          const wasAnalyzed = fmt.analyzed;
          const res = await run("create", async (signal) => {
            if (canAudioOnly) {
              const p = fmt.getParams();
              const opts = fmt.options();
              return await WAAS.replaceAudio(c.result, { ...p.audio, speed: opts.audioOpts.speed || 1 }, {
                separate: p.audio.file !== p.visual.file,
                audioOpts: opts.audioOpts,
                packName: packInput.value, publisher: authorInput.value, emojis: WAAS.parseEmojis(emojiInput.value),
                onProgress: (t, f) => setStatus(t, f), signal,
              });
            }
            result.style.display = "none";
            const p = await fmt.prepare(signal, (t, f) => setStatus(t, f * 0.45));
            const offset = wasAnalyzed ? 0 : 0.45;
            const scale = 1 - offset;
            try {
              return await WAAS.create(p.an, {
                side: p.side, fps: p.fps, audio: p.audio, ...fmt.options(),
                packName: packInput.value, publisher: authorInput.value, emojis: WAAS.parseEmojis(emojiInput.value),
                onProgress: (t, f) => setStatus(t, offset + f * scale), signal,
              });
            } finally { if (p.temp) WAAS.release(p.an); }
          });

          stopPreview();
          c.result = res; c.key = fmt.fullKey(); c.webpKey = fmt.webpKey(); c.previewBuf = null;
          revoke();
          const u1 = URL.createObjectURL(res.webp), u2 = URL.createObjectURL(res.ogg);
          c.urls.push(u1, u2);
          resImg.src = u1; resAudio.muted = false; resAudio.volume = 1; resAudio.src = u2; resAudio.load();

          const i = res.info;
          const durTxt = Math.abs(i.duration - i.audioDuration) > 0.05 ? `${fmtT(i.duration)} / ${fmtT(i.audioDuration)}` : fmtT(i.duration);
          specLine.textContent = `${i.side}px${i.fps ? " · " + i.fps + "fps" : ""}${i.isAnimated ? "" : " · static"} · Q${Math.round(i.quality * 100)} · ${durTxt}`;
          const sPct = Math.min(100, (i.webpBytes / WAAS.limits.MAX_STICKER_BYTES) * 100);
          mStickerVal.textContent = `${fmtB(i.webpBytes)} / 1 MB`; mStickerFill.style.width = sPct + "%"; mStickerFill.className = "meter-fill" + (sPct > 85 ? " warn" : "");
          const aPct = Math.min(100, (i.oggBytes / WAAS.limits.MAX_AUDIO_BYTES) * 100);
          mAudioVal.textContent = `${fmtB(i.oggBytes)} · ${i.audioKbps}k`; mAudioFill.style.width = aPct + "%"; mAudioFill.className = "meter-fill" + (aPct > 85 ? " warn" : "");

          refreshChatTarget();
          result.style.display = "";
          setStatus(canAudioOnly ? `Audio updated (${i.totalMs} ms)` : `Built in ${(i.totalMs / 1000).toFixed(1)} s`, 1, "ok");
        } catch (e) {
          setStatus(e.name === "AbortError" ? "Canceled." : "Error: " + e.message, 0, e.name === "AbortError" ? "" : "err");
        }
        api.onUpdate();
      });

      cancelBtn.addEventListener("click", () => { if (G.abort) G.abort.abort(); });

      sendBtn.addEventListener("click", async () => {
        if (!c.result) return;
        try {
          const sent = await run("send", async (signal) => {
            const i = c.result.info;
            const curPack = packInput.value.trim(), curAuthor = authorInput.value.trim(), curEmojis = WAAS.parseEmojis(emojiInput.value);
            if (curPack !== (i.packName || "") || curAuthor !== (i.publisher || "") || curEmojis.join(",") !== (i.emojis || ["🔊"]).join(",")) {
              c.result.webp = await WAAS.retagWebp(c.result.webp, { packName: curPack, publisher: curAuthor, emojis: curEmojis, soundSha: i.soundSha256 });
              i.packName = curPack; i.publisher = curAuthor; i.emojis = curEmojis;
            }
            saveMeta();
            return await WAAS.wa.publish(c.result, { target: sendTarget, openForward: openFwd, onProgress: (t) => setStatus(t), signal });
          });
          c.lastMsg = sent.msg;
          if (openFwd) { setStatus("Sent. Select chats to forward.", 1, "ok"); api.onSentAndForward(); }
          else { fwdLastBtn.style.display = ""; setStatus(`Sent to ${sent.chatTitle}`, 1, "ok"); G.showToast(`Sent to ${sent.chatTitle}`); }
        } catch (e) {
          setStatus(e.name === "AbortError" ? "Canceled." : "Send failed: " + e.message, 0, e.name === "AbortError" ? "" : "err");
        }
      });

      fwdLastBtn.addEventListener("click", async () => {
        if (!c.lastMsg) return;
        try { await WAAS.wa.openForward(c.lastMsg); api.onSentAndForward(); }
        catch (e) { setStatus("Forward failed: " + e.message, 0, "err"); }
      });

      dlBtn.addEventListener("click", () => {
        if (!c.result) return;
        const base = getBase();
        download(c.result.webp, base + ".webp");
        download(c.result.ogg, base + ".ogg");
        G.showToast(`Saved ${base}.webp & ${base}.ogg`);
      });

      const api = {
        body: [
          h("div", { class: "meta-grid" },
            h("div", { class: "field" }, h("label", null, "Pack Name"), packInput),
            h("div", { class: "field" }, h("label", null, "Author"), authorInput),
            h("div", { class: "field" }, h("label", null, "Emoji"), emojiInput)
          ),
          h("div", { class: "row tight" }, createBtn, cancelBtn),
          h("div", { class: "bar" }, barIn),
          status,
          result,
        ],
        onSentAndForward: () => {},
        onUpdate: () => {},
        setStatus, clear, stopPreview, loadMeta, refreshChatTarget, syncPackOptions,
        get hasResult() { return !!c.result; },
        refresh() {
          const stale = !!c.result && c.key !== fmt.fullKey();
          const done = !!c.result && !stale;
          const audioOnly = stale && c.webpKey === fmt.webpKey();
          createBtn.textContent = audioOnly ? "Update Audio" : c.result && stale ? "Update Sticker" : "Create Sticker";
          createBtn.disabled = G.busy || !fmt.ready || done;
          staleNote.style.display = stale ? "" : "none";
          staleNote.textContent = audioOnly ? "Audio changed. Click Update Audio (instant)." : "Settings changed. Click Update Sticker.";
          previewCard.style.opacity = stale ? "0.55" : "";
          sendBtn.disabled = G.busy || !c.result;
          fwdLastBtn.disabled = G.busy || !c.lastMsg;
          dlBtn.disabled = G.busy || !c.result;
          addPackBtn.disabled = G.busy || !c.result;
          packSel.disabled = G.busy;
          cancelBtn.style.display = G.busy && api.isActive() ? "" : "none";
          refreshChatTarget();
        },
        isActive: () => true,
      };
      return api;
    }

    function makeForm({ id, title, icon, sources, fmt, getBase, onShow, stop, getTrimmer }) {
      const create = makeCreate({ fmt, getBase });
      let n = 0;
      const secs = sources.map((s) => makeSection(++n, s.title, ...s.body));
      const secFmt = makeSection(++n, "Style, Audio & Output", ...fmt.body);
      const secCreate = makeSection(++n, "Create & Send", ...create.body);
      const el = h("div", { style: "display:none" }, ...secs.map((s) => s.el), secFmt.el, secCreate.el);
      const stopAll = () => { stop(); create.stopPreview(); };
      const form = {
        id, title, icon, el, create, stop: stopAll,
        getTrimmer: getTrimmer || (() => null),
        refresh() {
          const allReady = sources.every((s) => s.ready());
          sources.forEach((s, i) => secs[i].setState(!G.busy && (s.enabled ? s.enabled() : true)));
          secFmt.setState(allReady);
          secCreate.setState(allReady && (fmt.ready || create.hasResult));
          fmt.refresh(); create.refresh();
        },
        show(on) {
          el.style.display = on ? "" : "none";
          if (on) { fmt.syncStored(); create.loadMeta(); create.refreshChatTarget(); if (onShow) onShow(); }
          else stopAll();
        },
      };
      fmt.onUpdate = () => form.refresh();
      create.onUpdate = () => form.refresh();
      create.isActive = () => el.style.display !== "none";
      create.onSentAndForward = () => close(true);
      return form;
    }

    // ------------------------------------------------------------ Tab 1: Video
    function videoForm() {
      const s = { file: null, w: 0, h: 0 };
      const trimmer = makeTrimmer("video", { onTransformChange: () => form.refresh() });
      const trimEmpty = h("div", { class: "muted" }, "Load a video in Step 1 to crop and trim.");
      const trimWrap = h("div", { style: "display:none" }, trimmer.el);
      const silentMsg = h("span");
      const silentBanner = h("div", { class: "banner", style: "display:none" },
        silentMsg,
        h("button", {
          class: "act", style: "padding:4px 10px;font-size:11.5px", textContent: "Use in GIF / Mix",
          onclick: () => { if (!s.file) return; const f = s.file; G.switchToTab("mix"); G.forms[2].loadVisualFile(f); },
        })
      );

      const changed = () => {
        const has = trimmer.loaded;
        trimWrap.style.display = has ? "" : "none";
        trimEmpty.style.display = has ? "none" : "";
        form.refresh();
      };

      const fmt = makeFormat({
        getStage: () => trimmer.stage,
        speedAffectsAudio: true,
        onGainChange: (g) => trimmer.setPreviewGain(g),
        onSpeedChange: (sp) => trimmer.setPlaybackSpeed(sp),
        getParams: () => (s.file && trimmer.loaded ? { visual: { kind: "video", file: s.file, start: trimmer.start, dur: trimmer.len }, audio: { file: s.file, start: trimmer.start, dur: trimmer.len }, fit: "loop" } : null),
      });

      const loadFile = async (f) => {
        setXMsg("");
        if (WAAS.isAudioFile(f)) { G.switchToTab("image"); G.forms[1].loadAudioFile(f); G.showToast("Switched to Image + Audio"); return; }
        if (WAAS.isImageFile(f)) {
          if (WAAS.isAnimationFile(f)) {
            try { if ((await WAAS.probeAnimation(f)).animated) { G.switchToTab("mix"); G.forms[2].loadVisualFile(f); G.showToast("Switched to GIF / Mix"); return; } } catch (e) {}
          }
          G.switchToTab("image"); G.forms[1].loadImageFile(f); G.showToast("Switched to Image + Audio"); return;
        }
        trimmer.stop(); fmt.reset(); form.create.clear(); silentBanner.style.display = "none";
        picker.setLoading(f.name);
        await run("video", async () => {
          try {
            const meta = await WAAS.probeVideo(f);
            s.file = f; s.w = meta.width; s.h = meta.height;
            trimmer.load(f, meta);
            picker.setLoaded(f.name, `${fmtT(meta.duration)} · ${meta.width}×${meta.height} · ${fmtB(f.size)}`);
            WAAS.probeAudio(f).then((a) => {
              if (s.file !== f) return;
              trimmer.setWaveform(a.peaks, a.peakMax);
              if (!a.hasAudio) { silentMsg.textContent = "No audio detected in this video."; silentBanner.style.display = ""; }
            }).catch(() => {
              if (s.file !== f) return;
              silentMsg.textContent = "Waveform unavailable (silent video or fallback audio codec).";
              silentBanner.style.display = "";
            });
          } catch (e) {
            log("error", "ui:video-error", e);
            s.file = null; s.w = 0; s.h = 0; trimmer.clear();
            picker.setError("Could not read video: " + e.message);
          }
        });
        changed();
      };

      const picker = makeDropPicker({
        title: "Drop a video, or click to browse",
        subtitle: "MP4, MOV, WebM, MKV (or drop any image / GIF)",
        accept: "video/*,.mp4,.mov,.webm,.mkv,image/*,audio/*",
        icon: "video",
        onFile: loadFile,
        onClear: () => { setXMsg(""); s.file = null; s.w = 0; s.h = 0; silentBanner.style.display = "none"; trimmer.clear(); fmt.reset(); form.create.clear(); changed(); },
      });

      // Load a video straight from an X (Twitter) post link (downloaded by the service worker, see src/xlink.js).
      const xInput = h("input", {
        type: "text",
        class: "grow",
        placeholder: "…or paste an X (Twitter) post link",
        "aria-label": "X (Twitter) post link",
        spellcheck: false,
        autocomplete: "off",
        style: "min-width:0",
      });
      const xBtn = h("button", { class: "sec", textContent: "Load from X" });
      const xRow = h("div", { class: "row tight", style: "margin-top:8px" }, xInput, xBtn);
      const xMsg = h("div", { class: "status", style: "margin-top:2px;display:none" });
      const setXMsg = (text, isErr) => {
        xMsg.textContent = text || "";
        xMsg.style.display = text ? "" : "none";
        xMsg.className = isErr ? "status err" : "status";
      };
      let xLoading = false;
      const setXLoading = (on) => {
        xLoading = on;
        xInput.disabled = on;
        xBtn.textContent = on ? "Cancel" : "Load from X";
        xBtn.style.pointerEvents = on ? "auto" : "";
      };
      const loadXLink = async (raw) => {
        const url = String(raw != null ? raw : xInput.value).trim();
        if (!url || xLoading || G.busy || !WAAS.importXLink) return;
        xInput.value = url;
        if (!WAAS.isXLink(url)) {
          setXMsg("That doesn't look like an X post link. It should look like x.com/name/status/123…", true);
          return;
        }
        setXLoading(true);
        setXMsg("Finding the video on X and downloading it…");
        let res;
        try {
          res = await run("x-import", (signal) => WAAS.importXLink(url, { signal }));
        } catch (e) {
          setXMsg(e && e.name === "AbortError" ? "Canceled." : String((e && e.message) || e), true);
          return;
        } finally {
          setXLoading(false);
        }
        await loadFile(res.file);
        if (s.file === res.file) {
          const who = res.author ? "@" + res.author : "X";
          const gif = res.video && res.video.kind === "gif";
          setXMsg(`Loaded from ${who} on X${gif ? " (a GIF, so it has no sound of its own)" : ""}.`);
        }
      };
      xBtn.addEventListener("click", () => {
        if (xLoading) { if (G.abort) G.abort.abort(); }
        else loadXLink();
      });
      xInput.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter") { ev.preventDefault(); loadXLink(); }
      });
      xInput.addEventListener("paste", () =>
        setTimeout(() => { if (WAAS.isXLink && WAAS.isXLink(xInput.value)) loadXLink(); }, 0)
      );

      trimmer.onChange(changed);
      const form = makeForm({
        id: "video", title: "Video", icon: "video",
        sources: [
          { title: "Video", body: [picker.el, xRow, xMsg, silentBanner], ready: () => !!s.file },
          { title: "Crop & Trim", body: [trimEmpty, trimWrap], ready: () => trimmer.loaded, enabled: () => trimmer.loaded },
        ],
        fmt, getBase: () => baseName(s.file), stop: () => trimmer.stop(), getTrimmer: () => trimmer,
      });
      form.loadVideoFile = loadFile;
      form.loadXLink = loadXLink;
      return form;
    }

    // ------------------------------------------------------------ Tab 2: Image + Audio
    function imageForm() {
      const s = { file: null, url: null, w: 0, h: 0 };
      const imgEl = h("img", { alt: "Image source" });
      const imgStage = makeVisualStage({ mediaEl: imgEl, isAnimated: false, onChange: () => form.refresh() });
      const stageHost = h("div", { style: "display:none" }, imgStage.el);
      const animBanner = h("div", { class: "banner", style: "display:none" },
        h("span", null, "Animated image uses only frame 1 here."),
        h("button", {
          class: "act", style: "padding:4px 10px;font-size:11.5px", textContent: "Keep Animated",
          onclick: () => { if (!s.file) return; const f = s.file; G.switchToTab("mix"); G.forms[2].loadVisualFile(f); },
        })
      );

      const changed = () => form.refresh();
      const audio = makeAudioSource(changed);
      const fmt = makeFormat({
        grid: false, sync: false, still: true, motion: false, defaultFade: 8,
        getStage: () => imgStage,
        onGainChange: (g) => audio.trimmer.setPreviewGain(g),
        getParams: () => (s.file && audio.ready ? { visual: { kind: "image", file: s.file }, audio: audio.params, fit: "loop" } : null),
      });

      const loadImageFile = async (f) => {
        if (WAAS.isVideoFile(f)) { G.switchToTab("video"); G.forms[0].loadVideoFile(f); G.showToast("Switched to Video"); return; }
        if (WAAS.isAudioFile(f)) { audio.loadFile(f); return; }
        form.create.clear(); animBanner.style.display = "none";
        picker.setLoading(f.name);
        await run("image", async () => {
          try {
            const meta = await WAAS.probeImage(f);
            s.file = f; s.w = meta.width; s.h = meta.height;
            if (s.url) URL.revokeObjectURL(s.url);
            s.url = URL.createObjectURL(f);
            imgEl.onload = () => imgStage.redrawPreview();
            imgEl.src = s.url;
            stageHost.style.display = "";
            imgStage.setSourceDims(meta.width, meta.height, true);
            animBanner.style.display = meta.animated ? "" : "none";
            picker.setLoaded(f.name, `${meta.width}×${meta.height} · ${fmtB(f.size)}`);
          } catch (e) {
            log("error", "ui:image-error", e);
            s.file = null; s.w = 0; s.h = 0; stageHost.style.display = "none"; animBanner.style.display = "none"; imgStage.clear();
            picker.setError("Could not read image: " + e.message);
          }
        });
        changed();
      };

      const picker = makeDropPicker({
        title: "Drop an image, browse, or paste (Ctrl+V)",
        subtitle: "JPG, PNG, WebP, AVIF",
        accept: "image/*,.jpg,.jpeg,.png,.webp,.avif,.bmp",
        icon: "image",
        onFile: loadImageFile,
        onClear: () => { s.file = null; s.w = 0; s.h = 0; if (s.url) { URL.revokeObjectURL(s.url); s.url = null; } imgStage.clear(); stageHost.style.display = "none"; animBanner.style.display = "none"; form.create.clear(); changed(); },
      });

      const form = makeForm({
        id: "image", title: "Image + Audio", icon: "image",
        sources: [
          { title: "Image & Crop", body: [picker.el, stageHost, animBanner], ready: () => !!s.file },
          { title: "Audio", body: audio.els, ready: () => audio.ready },
        ],
        fmt, getBase: () => baseName(s.file), stop: () => audio.trimmer.stop(), getTrimmer: () => audio.trimmer,
      });
      form.loadImageFile = loadImageFile;
      form.loadAudioFile = (f) => audio.loadFile(f);
      return form;
    }

    // ------------------------------------------------------------ Tab 3: GIF / Mix
    function mixForm() {
      const s = { file: null, kind: null, gif: null, url: null, w: 0, h: 0 };
      const vTrim = makeTrimmer("video", { onTransformChange: () => changed() });
      vTrim.setMuted(true);
      const vWrap = h("div", { style: "display:none;margin-top:8px" }, vTrim.el);

      const gifImg = h("img", { alt: "Animation preview" });
      const gifStage = makeVisualStage({ mediaEl: gifImg, isAnimated: true, onChange: () => changed() });
      const gifHost = h("div", { style: "display:none" }, gifStage.el);

      const changed = () => { updateSummary(); form.refresh(); };
      const audio = makeAudioSource(changed);

      const FIT_KEY = "waas-fit-mode";
      const fitSel = h("select", null,
        h("option", { value: "independent", textContent: "Independent lengths" }),
        h("option", { value: "loop", textContent: "Loop visual to audio" }),
        h("option", { value: "freeze", textContent: "Freeze last frame" }),
        h("option", { value: "stretch", textContent: "Match speed to audio" })
      );
      fitSel.value = store.get(FIT_KEY, "independent");
      fitSel.addEventListener("change", () => { store.set(FIT_KEY, fitSel.value); changed(); });

      const summary = h("div", { class: "summary-note" });
      const fitRow = h("div", { class: "row tight", style: "margin-bottom:6px" }, h("span", { class: "opt-lbl" }, "Timing"), fitSel);
      let mixPlaying = false;
      const testBtn = h("button", { class: "sec sm", textContent: "Preview Together" });
      const stopMixPreview = () => { mixPlaying = false; testBtn.textContent = "Preview Together"; testBtn.classList.remove("on"); };
      audio.trimmer.onStop(() => { if (mixPlaying) { vTrim.stop(); stopMixPreview(); } });

      testBtn.addEventListener("click", () => {
        if (!s.file || !audio.ready) return;
        if (mixPlaying) { vTrim.stop(); audio.trimmer.stop(); stopMixPreview(); return; }
        const a = audio.params;
        mixPlaying = true; testBtn.textContent = "Stop"; testBtn.classList.add("on");
        if (s.kind === "gif") { const u = gifImg.src; gifImg.src = ""; gifImg.src = u; }
        else vTrim.play(vTrim.start, vTrim.end, true);
        audio.trimmer.play(a.start, a.start + a.dur, false);
      });

      const fmt = makeFormat({
        defaultFade: 8,
        getStage: () => (s.kind === "gif" ? gifStage : vTrim.stage),
        onGainChange: (g) => audio.trimmer.setPreviewGain(g),
        onSpeedChange: (sp) => { vTrim.setPlaybackSpeed(sp); updateSummary(); },
        extras: [fitRow, h("div", { class: "row tight", style: "margin-bottom:8px" }, testBtn, summary)],
        getParams: () => {
          if (!s.file || !audio.ready) return null;
          const visual = s.kind === "gif" ? { kind: "gif", file: s.file, start: 0, dur: s.gif.duration } : { kind: "video", file: s.file, start: vTrim.start, dur: vTrim.len };
          return { visual, audio: audio.params, fit: fitSel.value };
        },
      });

      const vDur = () => ((s.kind === "gif" ? s.gif.duration : vTrim.len) / (fmt.speed || 1));
      function updateSummary() {
        summary.textContent = "";
        if (!s.file || !audio.ready) { fitRow.style.display = "none"; return; }
        const v = vDur(), a = audio.params.dur, same = Math.abs(v - a) < 0.05;
        fitRow.style.display = same ? "none" : "";
        if (same) { summary.textContent = `Visual and audio match (${fmtT(a)}).`; return; }
        const fit = fitSel.value;
        summary.textContent = fit === "independent" ? `Visual ${fmtT(v)} · Audio ${fmtT(a)} (play independently)`
          : fit === "stretch" ? `Visual speed ${(v / a).toFixed(2)}× to match ${fmtT(a)}`
          : v > a ? `Visual trimmed to ${fmtT(a)}`
          : fit === "loop" ? `Visual loops ${(a / v).toFixed(1)}× to fill ${fmtT(a)}`
          : `Visual holds last frame from ${fmtT(v)} to ${fmtT(a)}`;
      }

      const loadVisualFile = async (f) => {
        if (WAAS.isAudioFile(f)) { audio.loadFile(f); return; }
        vTrim.stop(); fmt.reset(); form.create.clear();
        picker.setLoading(f.name);
        await run("animation", async () => {
          try {
            if (s.url) { URL.revokeObjectURL(s.url); s.url = null; }
            if (WAAS.isAnimationFile(f) || (f.type || "").startsWith("image/")) {
              const g = await WAAS.probeAnimation(f);
              if (!g.animated) { G.switchToTab("image"); G.forms[1].loadImageFile(f); G.showToast("Switched to Image + Audio"); return; }
              s.file = f; s.kind = "gif"; s.gif = g; s.w = g.width; s.h = g.height;
              s.url = URL.createObjectURL(f);
              gifImg.onload = () => gifStage.redrawPreview();
              gifImg.src = s.url;
              gifHost.style.display = ""; vWrap.style.display = "none"; vTrim.clear();
              gifStage.setSourceDims(g.width, g.height, true);
              picker.setLoaded(f.name, `${fmtT(g.duration)} · ${g.frames} frames · ${g.width}×${g.height}`);
            } else {
              const meta = await WAAS.probeVideo(f);
              s.file = f; s.kind = "video"; s.gif = null; s.w = meta.width; s.h = meta.height;
              vTrim.load(f, meta); vWrap.style.display = ""; gifHost.style.display = "none"; gifStage.clear();
              picker.setLoaded(f.name, `${fmtT(meta.duration)} · ${meta.width}×${meta.height} · ${fmtB(f.size)}`);
            }
          } catch (e) {
            log("error", "ui:animation-error", e);
            s.file = null; s.kind = null; s.gif = null; s.w = 0; s.h = 0;
            vTrim.clear(); gifStage.clear(); vWrap.style.display = "none"; gifHost.style.display = "none";
            picker.setError("Could not read file: " + e.message);
          }
        });
        changed();
      };

      const picker = makeDropPicker({
        title: "Drop a video, GIF, animated WebP, or APNG",
        subtitle: "Muted visual paired with custom audio below",
        accept: "video/*,image/gif,image/webp,image/apng,.gif,.webp,.apng,.mp4,.mov,.webm,.mkv",
        icon: "video",
        onFile: loadVisualFile,
        onClear: () => { s.file = null; s.kind = null; s.gif = null; s.w = 0; s.h = 0; if (s.url) { URL.revokeObjectURL(s.url); s.url = null; } vTrim.clear(); gifStage.clear(); vWrap.style.display = "none"; gifHost.style.display = "none"; fmt.reset(); form.create.clear(); changed(); },
      });

      let activeTrimmer = null;
      vTrim.onChange(() => { activeTrimmer = vTrim; changed(); });
      audio.trimmer.onChange(() => { activeTrimmer = audio.trimmer; });
      updateSummary();

      const form = makeForm({
        id: "mix", title: "GIF / Mix", icon: "mix",
        sources: [
          { title: "Animation & Crop", body: [picker.el, vWrap, gifHost], ready: () => !!s.file },
          { title: "Audio", body: audio.els, ready: () => audio.ready },
        ],
        fmt, getBase: () => baseName(s.file),
        stop: () => { vTrim.stop(); audio.trimmer.stop(); stopMixPreview(); },
        getTrimmer: () => (activeTrimmer && activeTrimmer.loaded ? activeTrimmer : audio.ready ? audio.trimmer : s.kind === "video" ? vTrim : null),
      });
      form.loadVisualFile = loadVisualFile;
      form.loadAudioFile = (f) => audio.loadFile(f);
      return form;
    }

    // ------------------------------------------------------------ Tab 4: Packs
    function packsView() {
      let selectedId = store.get("waas-last-pack", null);
      let currentPack = null;
      let currentStickers = [];
      let urls = [];
      let sendTarget = store.get("waas-target", "active");
      let confirmDel = false;

      // Synced audio playback inside grid (one sticker plays at a time)
      let activeNode = null, activeAudioEl = null, activeThumb = null;
      const stopGridAudio = () => {
        if (activeNode) { try { activeNode.onended = null; activeNode.stop(); activeNode.disconnect(); } catch (e) {} activeNode = null; }
        if (activeAudioEl) {
          try { activeAudioEl.pause(); } catch (e) {}
          if (activeAudioEl.src && activeAudioEl.src.startsWith("blob:")) URL.revokeObjectURL(activeAudioEl.src);
          activeAudioEl = null;
        }
        if (activeThumb) { activeThumb.classList.remove("playing"); activeThumb = null; }
      };
      const playGridSticker = async (st, thumbEl, imgEl) => {
        const same = activeThumb === thumbEl;
        stopGridAudio();
        if (same) return;
        const u = imgEl.src; imgEl.src = ""; imgEl.src = u;
        activeThumb = thumbEl;
        thumbEl.classList.add("playing");
        try {
          const ctx = getAudioCtx();
          if (ctx) {
            if (ctx.state === "suspended") await ctx.resume();
            const buf = await ctx.decodeAudioData((await st.ogg.arrayBuffer()).slice(0));
            if (activeThumb !== thumbEl) return;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(ctx.destination);
            activeNode = src;
            src.onended = () => { if (activeNode === src) stopGridAudio(); };
            src.start(0);
            return;
          }
        } catch (e) {}
        if (activeThumb !== thumbEl) return;
        const a = new Audio(URL.createObjectURL(st.ogg));
        activeAudioEl = a;
        a.onended = stopGridAudio;
        a.play().catch(stopGridAudio);
      };

      const revokeUrls = () => { urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; };

      // Pack Manager top controls
      const importInput = h("input", { type: "file", accept: ".zip,.4x4pack,.4x4pack.zip,application/zip", style: "display:none" });
      const newBtn = h("button", { class: "sec", textContent: "+ New Pack" });
      const importBtn = h("button", { class: "sec", textContent: "Import .zip", onclick: () => importInput.click() });
      const newNameInp = h("input", { type: "text", maxLength: 80, placeholder: "Pack name", class: "grow" });
      const newAuthorInp = h("input", { type: "text", maxLength: 80, placeholder: "Author (optional)", style: "width:160px" });
      const newSaveBtn = h("button", { class: "act", textContent: "Create" });
      const newCancelBtn = h("button", { class: "sec", textContent: "Cancel" });
      const newRow = h("div", { class: "row tight", style: "display:none;margin-top:8px" }, newNameInp, newAuthorInp, newSaveBtn, newCancelBtn);
      const packListEl = h("div", { class: "pack-list" });
      const emptyPacks = h("div", { class: "empty-box", style: "display:none" }, "No packs yet. Create a pack, import a .4x4pack.zip, or click + Add to Pack after making a sticker.");

      newBtn.addEventListener("click", () => { newRow.style.display = newRow.style.display === "none" ? "" : "none"; if (newRow.style.display === "") newNameInp.focus(); });
      newCancelBtn.addEventListener("click", () => { newRow.style.display = "none"; newNameInp.value = ""; newAuthorInp.value = ""; });
      newSaveBtn.addEventListener("click", async () => {
        const name = newNameInp.value.trim();
        if (!name) { newNameInp.focus(); return; }
        try {
          const p = await WAAS.packs.create({ name, author: newAuthorInp.value.trim() });
          newRow.style.display = "none"; newNameInp.value = ""; newAuthorInp.value = "";
          selectedId = p.id; store.set("waas-last-pack", p.id);
          await G.refreshPacks(p.id);
          G.showToast(`Created pack "${p.name}"`);
        } catch (e) { setStatus(e.message, 0, "err"); }
      });
      importInput.addEventListener("change", () => {
        const f = importInput.files && importInput.files[0];
        importInput.value = "";
        if (f) G.importPackFile(f);
      });

      // Selected Pack detail section
      const titleEl = h("span", { class: "pack-title" });
      const authorEl = h("span", { class: "muted" });
      const editBtn = h("button", { class: "sec sm", textContent: "Edit" });
      const delBtn = h("button", { class: "sec sm danger", textContent: "Delete" });
      const editNameInp = h("input", { type: "text", maxLength: 80, class: "grow" });
      const editAuthorInp = h("input", { type: "text", maxLength: 80, style: "width:160px", placeholder: "Author" });
      const editSaveBtn = h("button", { class: "act", style: "padding:4px 10px", textContent: "Save" });
      const editCancelBtn = h("button", { class: "sec sm", textContent: "Cancel" });
      const editRow = h("div", { class: "row tight", style: "display:none;margin-bottom:8px" }, editNameInp, editAuthorInp, editSaveBtn, editCancelBtn);

      editBtn.addEventListener("click", () => {
        if (!currentPack) return;
        editNameInp.value = currentPack.name;
        editAuthorInp.value = currentPack.author || "";
        editRow.style.display = editRow.style.display === "none" ? "" : "none";
      });
      editCancelBtn.addEventListener("click", () => { editRow.style.display = "none"; });
      editSaveBtn.addEventListener("click", async () => {
        if (!currentPack) return;
        try {
          await WAAS.packs.update(currentPack.id, { name: editNameInp.value.trim(), author: editAuthorInp.value.trim() });
          editRow.style.display = "none";
          await G.refreshPacks(currentPack.id);
          G.showToast("Pack updated");
        } catch (e) { setStatus(e.message, 0, "err"); }
      });
      delBtn.addEventListener("click", async () => {
        if (!currentPack) return;
        if (!confirmDel) {
          confirmDel = true; delBtn.textContent = "Confirm Delete";
          setTimeout(() => { if (confirmDel) { confirmDel = false; delBtn.textContent = "Delete"; } }, 3500);
          return;
        }
        confirmDel = false; delBtn.textContent = "Delete";
        const name = currentPack.name;
        await WAAS.packs.delete(currentPack.id);
        selectedId = null;
        await G.refreshPacks();
        G.showToast(`Deleted "${name}"`);
      });

      // Share & Send Bar (Zero status dots)
      const chatText = h("span", { class: "target-note" });
      const tgtActive = h("button", { textContent: "Active Chat", onclick: () => { sendTarget = "active"; store.set("waas-target", sendTarget); refreshTargetUI(); } });
      const tgtSelf = h("button", { textContent: "My Chat (You)", onclick: () => { sendTarget = "self"; store.set("waas-target", sendTarget); refreshTargetUI(); } });
      const tgtSeg = h("span", { class: "seg" }, tgtActive, tgtSelf);
      const sendAllBtn = h("button", { class: "act" }, ICONS.send(13), h("span", null, "Send All"));
      const exportBtn = h("button", { class: "sec" }, ICONS.download(13), h("span", null, "Export .zip"));
      const cancelBtn = h("button", { class: "sec", textContent: "Cancel", style: "display:none", onclick: () => { if (G.abort) G.abort.abort(); } });
      const barIn = h("div");
      const bar = h("div", { class: "bar", style: "display:none" }, barIn);
      const status = h("div", { class: "status" });
      const gridEl = h("div", { class: "pack-grid" });
      const emptyStickers = h("div", { class: "empty-box", style: "display:none" }, "This pack is empty. Create a sticker on Video, Image + Audio, or GIF / Mix and click + Add to Pack.");

      const setStatus = (txt, frac, kind = "") => {
        status.textContent = txt || "";
        status.className = "status" + (kind ? " " + kind : "");
        bar.style.display = frac != null && frac > 0 && frac < 1 ? "" : "none";
        if (frac != null) barIn.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + "%";
      };

      const refreshTargetUI = () => {
        tgtActive.classList.toggle("on", sendTarget === "active");
        tgtSelf.classList.toggle("on", sendTarget === "self");
        chatText.textContent = "";
        const waOk = WAAS.wa && WAAS.wa.isReady();
        if (!waOk) { chatText.textContent = "WhatsApp offline — export .zip available"; return; }
        if (sendTarget === "self") { chatText.textContent = "Sends to your personal chat"; return; }
        const info = WAAS.wa.getActiveChatInfo();
        if (info) chatText.append("Target: ", h("strong", null, info.title));
        else chatText.textContent = "Open a chat in WhatsApp to send";
      };

      sendAllBtn.addEventListener("click", async () => {
        if (!currentPack || !currentStickers.length) return;
        stopGridAudio();
        try {
          const res = await run("send-pack", (signal) =>
            WAAS.wa.publishPack(currentPack, currentStickers, { target: sendTarget, onProgress: (t, f) => setStatus(t, f), signal })
          );
          setStatus(`Sent all ${res.sent} stickers to ${res.chatTitle}`, 1, "ok");
          G.showToast(`Sent "${currentPack.name}" (${res.sent}) to ${res.chatTitle}`);
        } catch (e) {
          setStatus(e.name === "AbortError" ? "Canceled." : "Send failed: " + e.message, 0, e.name === "AbortError" ? "" : "err");
        }
      });

      exportBtn.addEventListener("click", async () => {
        if (!currentPack || !currentStickers.length) return;
        try {
          setStatus("Packaging .4x4pack.zip…", 0.5);
          const { blob, filename, count } = await WAAS.packs.exportZip(currentPack.id);
          download(blob, filename);
          setStatus(`Exported ${filename} (${count} stickers, ${fmtB(blob.size)})`, 1, "ok");
          G.showToast(`Exported ${filename}`);
        } catch (e) {
          setStatus("Export failed: " + e.message, 0, "err");
        }
      });

      const sendOne = async (st, openForward) => {
        if (!currentPack) return;
        stopGridAudio();
        try {
          const res = await run("send", async (signal) => {
            const prepared = await WAAS.packs.prepareStickerForSend(currentPack, st);
            return await WAAS.wa.publish(prepared, { target: sendTarget, openForward, onProgress: (t) => setStatus(t), signal });
          });
          if (openForward) { setStatus("Sent. Select chats to forward.", 1, "ok"); close(true); }
          else { setStatus(`Sent "${st.name}" to ${res.chatTitle}`, 1, "ok"); G.showToast(`Sent to ${res.chatTitle}`); }
        } catch (e) {
          setStatus(e.name === "AbortError" ? "Canceled." : "Send failed: " + e.message, 0, e.name === "AbortError" ? "" : "err");
        }
      };

      const detailSec = h("section", { style: "display:none" },
        h("div", { class: "pack-head" },
          h("div", { class: "row tight", style: "margin:0" }, titleEl, authorEl),
          h("div", { class: "row tight", style: "margin:0" }, editBtn, delBtn)
        ),
        editRow,
        h("div", { class: "row tight", style: "margin:0" }, tgtSeg, chatText, h("span", { class: "grow" }), exportBtn, sendAllBtn, cancelBtn),
        h("div", { class: "muted", style: "font-size:11.5px;margin-top:4px" }, "Send All delivers every audio sticker directly to the chat. Export .zip to share the pack file."),
        bar, status, emptyStickers, gridEl
      );

      const topSec = h("section", null,
        h("div", { class: "row tight", style: "margin:0;justify-content:space-between" },
          h("h3", { style: "margin:0" }, "Sticker Packs"),
          h("div", { class: "row tight", style: "margin:0" }, newBtn, importBtn, importInput)
        ),
        newRow, packListEl, emptyPacks
      );

      const el = h("div", { style: "display:none" }, topSec, detailSec);

      const render = async (preferId) => {
        stopGridAudio();
        revokeUrls();
        if (preferId) selectedId = preferId;
        const packs = G.packsCache;
        packListEl.textContent = "";
        emptyPacks.style.display = packs.length ? "none" : "";
        if (!packs.length) {
          currentPack = null; currentStickers = [];
          detailSec.style.display = "none";
          return;
        }
        if (!selectedId || !packs.some((p) => p.id === selectedId)) selectedId = packs[0].id;
        store.set("waas-last-pack", selectedId);

        for (const p of packs) {
          let img = null;
          if (p.coverWebp) {
            const u = URL.createObjectURL(p.coverWebp);
            urls.push(u);
            img = h("img", { src: u, alt: "" });
          }
          packListEl.append(h("button", {
            class: "pack-pill" + (p.id === selectedId ? " sel" : ""),
            onclick: () => render(p.id),
          }, img, h("span", null, p.name), h("span", { class: "pcnt" }, `${p.count}/${WAAS.packs.MAX_PACK_STICKERS}`)));
        }

        const got = await WAAS.packs.get(selectedId);
        if (!got) { detailSec.style.display = "none"; return; }
        currentPack = got.pack;
        currentStickers = got.stickers;
        detailSec.style.display = "";
        confirmDel = false; delBtn.textContent = "Delete"; editRow.style.display = "none";
        titleEl.textContent = currentPack.name;
        authorEl.textContent = (currentPack.author ? `by ${currentPack.author} · ` : "") + `${currentStickers.length} sticker${currentStickers.length === 1 ? "" : "s"}`;
        sendAllBtn.querySelector("span").textContent = `Send All (${currentStickers.length})`;
        emptyStickers.style.display = currentStickers.length ? "none" : "";
        gridEl.textContent = "";

        for (const st of currentStickers) {
          const u = URL.createObjectURL(st.webp);
          urls.push(u);
          const img = h("img", { src: u, alt: st.name });
          const thumb = h("div", { class: "pk-thumb", title: "Click to play audio sticker" }, img, h("div", { class: "wa-sound-badge" }, ICONS.volume(11)));
          thumb.addEventListener("click", () => playGridSticker(st, thumb, img));
          const dur = st.info && (st.info.audioDuration || st.info.duration);
          gridEl.append(h("div", { class: "pk-card" },
            thumb,
            h("div", null,
              h("div", { class: "pk-name", title: st.name }, st.name),
              h("div", { class: "pk-meta" }, `${dur ? fmtT(dur) + " · " : ""}${fmtB(st.webp.size)}`)
            ),
            h("div", { class: "pk-acts" },
              h("button", { class: "sec", textContent: "Send", onclick: () => sendOne(st, false) }),
              h("button", { class: "sec", textContent: "Fwd", title: "Send and open Forward", onclick: () => sendOne(st, true) }),
              h("button", {
                class: "sec del", textContent: "×", title: "Remove from pack",
                onclick: async () => { await WAAS.packs.removeSticker(st.id); await G.refreshPacks(currentPack.id); },
              })
            )
          ));
        }
        refresh();
      };

      const refresh = () => {
        refreshTargetUI();
        const empty = !currentStickers.length;
        sendAllBtn.disabled = G.busy || empty;
        exportBtn.disabled = G.busy || empty;
        newBtn.disabled = importBtn.disabled = editBtn.disabled = delBtn.disabled = G.busy;
        gridEl.querySelectorAll(".pk-acts button").forEach((b) => (b.disabled = G.busy));
        cancelBtn.style.display = G.busy && el.style.display !== "none" ? "" : "none";
      };

      return {
        id: "packs", title: "Packs", icon: "pack", el,
        create: { refreshChatTarget: refreshTargetUI, syncPackOptions: () => {} },
        stop: stopGridAudio,
        getTrimmer: () => null,
        refresh,
        render,
        show(on) {
          el.style.display = on ? "" : "none";
          if (on) {
            sendTarget = store.get("waas-target", "active");
            G.refreshPacks(selectedId).catch(() => {});
          } else {
            stopGridAudio();
          }
        },
      };
    }

    // ------------------------------------------------------------ Panel Shell
    const packsForm = packsView();
    G.forms = [videoForm(), imageForm(), mixForm(), packsForm];
    const TAB_KEY = "waas-active-tab";
    G.active = Math.max(0, G.forms.findIndex((f) => f.id === store.get(TAB_KEY, "video")));
    const packsBadge = h("span", { class: "tab-cnt", style: "display:none" });
    const tabBtns = G.forms.map((f, i) =>
      h("button", { onclick: () => selectTab(i) }, ICONS[f.icon](14), h("span", null, f.title), f.id === "packs" ? packsBadge : null)
    );

    G.refreshPacks = async (preferId) => {
      if (!WAAS.packs) return;
      G.packsCache = await WAAS.packs.list();
      const total = G.packsCache.reduce((sum, p) => sum + p.count, 0);
      packsBadge.textContent = String(total);
      packsBadge.style.display = total > 0 ? "" : "none";
      G.forms.forEach((f) => { if (f.create && f.create.syncPackOptions) f.create.syncPackOptions(); });
      if (packsForm.el.style.display !== "none" || preferId) await packsForm.render(preferId);
    };

    G.importPackFile = async (f) => {
      if (!WAAS.packs || G.busy) return;
      try {
        const res = await run("import-pack", () => WAAS.packs.importZip(f));
        await G.refreshPacks(res.pack.id);
        G.switchToTab("packs");
        G.showToast(`Imported "${res.pack.name}" (${res.count} stickers)`);
      } catch (e) {
        G.showToast("Import failed: " + e.message);
      }
    };

    function selectTab(i) {
      if (G.busy || i < 0 || i >= G.forms.length) return;
      G.active = i; store.set(TAB_KEY, G.forms[i].id);
      G.forms.forEach((f, j) => f.show(j === i));
      G.refreshTabs(); G.forms[i].refresh();
    }
    G.switchToTab = (id) => { const idx = G.forms.findIndex((f) => f.id === id); if (idx >= 0) selectTab(idx); };
    G.refreshTabs = () => tabBtns.forEach((b, i) => { b.classList.toggle("on", i === G.active); b.disabled = G.busy && i !== G.active; });

    // Clean header: NO "Ready" status dot/pill; only show Reconnect button if WA bridge reports error
    const retryBtn = h("button", {
      class: "sec sm danger", style: "display:none", textContent: "Reconnect",
      onclick: () => { if (WAAS.retryConnect) WAAS.retryConnect(); },
    });
    const updateWAStatus = (state) => {
      retryBtn.style.display = state === "error" ? "" : "none";
      G.forms.forEach((f) => f.create.refreshChatTarget());
    };
    updateWAStatus(WAAS.waState || "loading");
    if (WAAS.onState) WAAS.onState(updateWAStatus);

    const THEME_KEY = "waas-theme";
    let themeMode = store.get(THEME_KEY, "auto");
    const themeBtn = h("button", { class: "icon-btn", title: "Switch theme" }, ICONS.theme(15));
    const applyTheme = () => {
      panel.classList.toggle("dark", themeMode === "dark" ? true : themeMode === "light" ? false : detectDark());
      themeBtn.title = `Theme: ${themeMode}`;
    };
    themeBtn.addEventListener("click", () => {
      themeMode = themeMode === "auto" ? "dark" : themeMode === "dark" ? "light" : "auto";
      store.set(THEME_KEY, themeMode); applyTheme(); G.showToast(`Theme: ${themeMode}`);
    });

    const toast = h("div", { class: "toast" });
    G.showToast = (msg) => { toast.textContent = msg; toast.classList.add("show"); clearTimeout(G.toastTimer); G.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600); };

    const logBox = h("div", { class: "logbox" });
    const tools = h("details", { style: "margin-top:4px" },
      h("summary", null, "Diagnostics & Logs"),
      h("div", { class: "row tight" },
        h("button", { class: "sec sm", textContent: "Enable WA Playback", onclick: () => G.showToast(WAAS.wa && WAAS.wa.forceSoundStickers() ? "Playback flags active" : "WhatsApp not connected") }),
        h("button", { class: "sec sm", textContent: "Diagnostics", onclick: () => WAAS.wa.diagnose().then(() => G.showToast("Diagnostics logged")).catch(() => {}) }),
        h("button", { class: "sec sm", textContent: "Save JSON", onclick: () => saveLog().catch(() => {}) }),
        h("button", { class: "sec sm", textContent: "Open Viewer", onclick: () => window.postMessage({ __waas: "openLog" }, location.origin) }),
        h("button", { class: "sec sm", textContent: "Clear", onclick: () => { if (WAAS.clearStoredLog) WAAS.clearStoredLog(); logBox.textContent = ""; } })
      ),
      logBox
    );

    const closeBtn = h("button", { class: "icon-btn close-btn", title: "Close (Esc)", textContent: "×" });
    const panel = h("div", { class: "panel", role: "dialog", "aria-label": "4x4Tools-Wa-Audio-Stickers" },
      h("div", { class: "hdr" },
        h("div", { class: "brand" },
          h("div", { class: "brand-logo" }, ICONS.logo()),
          h("div", { class: "brand-title" }, h("span", { class: "brand-tag" }, "4x4Tools"), h("h2", null, "Wa-Audio-Stickers"))
        ),
        h("div", { class: "hdr-r" }, retryBtn, themeBtn, closeBtn)
      ),
      h("div", { class: "tabs-wrap" }, h("nav", { class: "tabs", role: "tablist" }, tabBtns)),
      toast,
      h("div", { class: "content" }, ...G.forms.map((f) => f.el), tools)
    );

    // Panel-wide drag & drop fallback
    let dragDepth = 0;
    panel.addEventListener("dragenter", (ev) => { ev.preventDefault(); dragDepth++; if (!G.busy) panel.classList.add("drop-active"); });
    panel.addEventListener("dragover", (ev) => ev.preventDefault());
    panel.addEventListener("dragleave", () => { if (--dragDepth <= 0) { dragDepth = 0; panel.classList.remove("drop-active"); } });
    panel.addEventListener("drop", (ev) => {
      ev.preventDefault(); dragDepth = 0; panel.classList.remove("drop-active");
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (!f || G.busy) return;
      if (WAAS.packs && WAAS.packs.isPackFile(f)) { G.importPackFile(f); return; }
      const cur = G.forms[G.active];
      if (cur.id === "packs") { G.switchToTab("video"); G.forms[0].loadVideoFile(f); }
      else if (cur.id === "video") cur.loadVideoFile(f);
      else if (cur.id === "image") (WAAS.isAudioFile(f) ? cur.loadAudioFile(f) : cur.loadImageFile(f));
      else (WAAS.isAudioFile(f) ? cur.loadAudioFile(f) : cur.loadVisualFile(f));
    });

    const overlay = h("div", { class: "overlay", style: "display:none" }, panel);
    root.append(overlay);

    const showEntry = (e) => {
      logBox.append(h("div", { class: e.level === "error" ? "e" : e.level === "warn" ? "w" : "" },
        e.ts.slice(11, 19) + " " + e.event + (e.data != null ? " " + JSON.stringify(e.data).slice(0, 220) : "")
      ));
      while (logBox.childNodes.length > 200) logBox.firstChild.remove();
      logBox.scrollTop = logBox.scrollHeight;
    };
    (WAAS.entries || []).slice(-30).forEach(showEntry);
    if (WAAS.onLog) WAAS.onLog(showEntry);

    const isOpen = () => overlay.style.display !== "none";
    const open = () => { applyTheme(); overlay.style.display = ""; G.refreshPacks().catch(() => {}); G.forms[G.active].show(true); G.forms[G.active].refresh(); log("info", "ui:open", null); };
    function close(force) { if (G.busy && force !== true) return; G.forms.forEach((f) => f.stop()); overlay.style.display = "none"; }
    const toggle = () => (isOpen() ? close() : open());

    window.addEventListener("message", (ev) => { if (ev.source === window && ev.data && ev.data.__waas === "togglePanel") toggle(); });
    window.addEventListener("keydown", (ev) => {
      if (!isOpen()) return;
      const el = root.activeElement || document.activeElement;
      const inField = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
      if (ev.key === "Escape") { if (!G.busy) { ev.preventDefault(); close(); } return; }
      if (inField || G.busy) return;
      const tr = G.forms[G.active].getTrimmer();
      if (!tr || !tr.loaded) return;
      if (ev.code === "Space") { ev.preventDefault(); tr.toggleSelection(); }
      else if (ev.key === "i" || ev.key === "I") { ev.preventDefault(); tr.setStart(tr.playhead); }
      else if (ev.key === "o" || ev.key === "O") { ev.preventDefault(); tr.setEnd(tr.playhead); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); tr.nudgePlayhead(ev.shiftKey ? -0.5 : -FRAME); }
      else if (ev.key === "ArrowRight") { ev.preventDefault(); tr.nudgePlayhead(ev.shiftKey ? 0.5 : FRAME); }
    });
    window.addEventListener("paste", (ev) => {
      if (!isOpen() || G.busy) return;
      const el = root.activeElement || document.activeElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      const text = ev.clipboardData && ev.clipboardData.getData ? ev.clipboardData.getData("text/plain") : "";
      if (text && WAAS.isXLink && WAAS.isXLink(text)) {
        ev.preventDefault();
        G.switchToTab("video");
        G.forms[0].loadXLink(text.trim());
        return;
      }
      const items = ev.clipboardData && ev.clipboardData.items;
      if (!items) return;
      for (const it of items) {
        if (it.kind === "file") {
          const f = it.getAsFile();
          if (f && WAAS.isImageFile(f)) { ev.preventDefault(); G.switchToTab("image"); G.forms[1].loadImageFile(f); G.showToast("Image pasted"); return; }
        }
      }
    });

    WAAS.togglePanel = toggle; WAAS.openPanel = open; WAAS.closePanel = close;
    closeBtn.addEventListener("click", () => close());
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

    applyTheme();
    selectTab(G.active);
    G.refreshPacks().catch(() => {});
    log("info", "ui:mounted", null);
    window.postMessage({ __waas: "uiReady" }, location.origin);
  }

  WAAS.mountUI = mount;
})();
