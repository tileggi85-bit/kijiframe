(() => {
  "use strict";

  // 公開時にここだけ自分のBOOTHまたはnoteのURLに差し替える
  const CONFIG = {
    proPurchaseUrl: "https://booth.pm/",
    proPriceLabel: "¥980",
    storageKey: "kijiframe_preset_v1",
  };

  const SIZES = [
    { id: "note", label: "note見出し", width: 1280, height: 670, free: true, filePrefix: "note" },
    { id: "ogp", label: "X / Zenn OGP", width: 1200, height: 630, free: false, filePrefix: "ogp" },
    { id: "booth", label: "BOOTH商品", width: 1000, height: 1000, free: false, filePrefix: "booth" },
    { id: "vertical", label: "縦長告知", width: 1080, height: 1350, free: false, filePrefix: "vertical" },
  ];

  const THEMES = [
    { id: "editorial", name: "編集ミニマル", free: true, swatch: "linear-gradient(135deg,#faf8f4 60%,#0f766e 100%)", font: "sans" },
    { id: "clean-ink", name: "インク＆ホワイト", free: true, swatch: "linear-gradient(135deg,#ffffff 55%,#18181b 100%)", font: "sans" },
    { id: "soft-tint", name: "ソフトティント", free: true, swatch: "linear-gradient(135deg,#eef6f5 50%,#0f766e 100%)", font: "sans" },
    { id: "washi", name: "和紙・明朝", free: false, swatch: "linear-gradient(135deg,#f5efe2 65%,#7c2d12 100%)", font: "serif" },
    { id: "dark-tech", name: "ダークテック", free: false, swatch: "linear-gradient(135deg,#111827 65%,#14b8a6 100%)", font: "sans" },
    { id: "band-bold", name: "雑誌タイトル帯", free: false, swatch: "linear-gradient(135deg,#18181b 45%,#f59e0b 100%)", font: "sans" },
    { id: "split-panel", name: "スプリット構成", free: false, swatch: "linear-gradient(90deg,#0f766e 38%,#ffffff 38%)", font: "sans" },
    { id: "booth-price", name: "販売バッジ風", free: false, swatch: "linear-gradient(135deg,#fffaf0 55%,#b45309 100%)", font: "sans" },
  ];

  const ACCENTS = ["#0f766e", "#1d4ed8", "#b45309", "#be123c", "#18181b", "#3f6212"];

  const state = {
    title: "Canva連携終了後でも30秒で作れる\nnote見出し画像の型",
    subtitle: "ログイン不要・ブラウザ完結・文字化けゼロで連載の統一感を保つ方法",
    tag: "実践ガイド",
    author: "@kijiframe",
    badge: "",
    sizeId: "note",
    themeId: "editorial",
    accent: "#0f766e",
    isProDemo: false,
    bgImage: null,
  };

  // DOM refs
  const el = {
    titleInput: document.getElementById("titleInput"),
    subtitleInput: document.getElementById("subtitleInput"),
    tagInput: document.getElementById("tagInput"),
    authorInput: document.getElementById("authorInput"),
    badgeInput: document.getElementById("badgeInput"),
    sizeGrid: document.getElementById("sizeGrid"),
    themeGrid: document.getElementById("themeGrid"),
    colorRow: document.getElementById("colorRow"),
    customColor: document.getElementById("customColor"),
    bgImageInput: document.getElementById("bgImageInput"),
    clearBgBtn: document.getElementById("clearBgBtn"),
    previewCanvas: document.getElementById("previewCanvas"),
    stageLabel: document.getElementById("stageLabel"),
    stageDim: document.getElementById("stageDim"),
    exportSingleBtn: document.getElementById("exportSingleBtn"),
    exportAllBtn: document.getElementById("exportAllBtn"),
    savePresetBtn: document.getElementById("savePresetBtn"),
    loadPresetBtn: document.getElementById("loadPresetBtn"),
    batchTitles: document.getElementById("batchTitles"),
    batchExportBtn: document.getElementById("batchExportBtn"),
    proDemoToggle: document.getElementById("proDemoToggle"),
    upgradeModal: document.getElementById("upgradeModal"),
    upgradeFeatureName: document.getElementById("upgradeFeatureName"),
    closeModalBtn: document.getElementById("closeModalBtn"),
    buyProLink: document.getElementById("buyProLink"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 2600);
  }

  function openUpgradeModal(featureName) {
    el.upgradeFeatureName.textContent = featureName;
    el.buyProLink.href = CONFIG.proPurchaseUrl;
    el.upgradeModal.classList.add("open");
  }

  function closeUpgradeModal() {
    el.upgradeModal.classList.remove("open");
  }

  function getSize(id) {
    return SIZES.find((s) => s.id === id) || SIZES[0];
  }

  function getTheme(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  function isUnlocked(item) {
    return item.free || state.isProDemo;
  }

  // Color utilities
  function hexToRgb(hex) {
    const clean = hex.replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 15, g: 118, b: 110 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getFontFamily(type) {
    if (type === "serif") {
      return '"Noto Serif JP", "Hiragino Mincho ProN", "Yu Mincho", Georgia, serif';
    }
    return '"Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", system-ui, sans-serif';
  }

  // Japanese-friendly line wrapping (handles manual \n and character wrapping)
  function wrapText(ctx, text, maxWidth, maxLines = 4) {
    const paragraphs = String(text || "").split(/\r?\n/);
    const lines = [];
    for (const para of paragraphs) {
      if (!para.trim()) {
        lines.push("");
        continue;
      }
      let current = "";
      for (const ch of para) {
        const next = current + ch;
        if (ctx.measureText(next).width > maxWidth && current) {
          lines.push(current);
          current = ch;
          if (lines.length >= maxLines) return lines;
        } else {
          current = next;
        }
      }
      if (current) lines.push(current);
      if (lines.length >= maxLines) return lines.slice(0, maxLines);
    }
    return lines.slice(0, maxLines);
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawCoverImage(ctx, img, w, h, overlayColor) {
    const imgRatio = img.width / img.height;
    const canvasRatio = w / h;
    let drawW = w;
    let drawH = h;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > canvasRatio) {
      drawH = h;
      drawW = h * imgRatio;
      offsetX = (w - drawW) / 2;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      offsetY = (h - drawH) / 2;
    }
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    ctx.fillStyle = overlayColor;
    ctx.fillRect(0, 0, w, h);
  }

  function drawCard(canvas, opts) {
    const { width: w, height: h } = opts.size;
    const theme = opts.theme;
    const accent = opts.accent;
    const title = opts.title || "タイトルを入力してください";
    const subtitle = opts.subtitle || "";
    const tag = opts.tag || "";
    const author = opts.author || "";
    const badge = opts.badge || "";

    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    const minDim = Math.min(w, h);
    const pad = Math.round(minDim * 0.09);
    const isSquareOrTall = h / w >= 0.9;
    const fontFamily = getFontFamily(theme.font);

    // Base Theme Colors
    const styles = {
      editorial: { bg: "#faf8f4", card: "#ffffff", text: "#18181b", sub: "#52525b", dark: false },
      "clean-ink": { bg: "#ffffff", card: "#f5f5f4", text: "#111827", sub: "#4b5563", dark: false },
      "soft-tint": { bg: rgba(accent, 0.09), card: "#ffffff", text: "#18181b", sub: "#3f3f46", dark: false },
      washi: { bg: "#f4eee1", card: "#faf6ec", text: "#27211a", sub: "#5c4f41", dark: false },
      "dark-tech": { bg: "#111827", card: "#1f2937", text: "#f9fafb", sub: "#cbd5e1", dark: true },
      "band-bold": { bg: "#18181b", card: "#27272a", text: "#ffffff", sub: "#d4d4d8", dark: true },
      "split-panel": { bg: "#ffffff", card: accent, text: "#18181b", sub: "#52525b", dark: false },
      "booth-price": { bg: "#fffaf0", card: "#ffffff", text: "#1c1917", sub: "#57534e", dark: false },
    };
    const palette = styles[theme.id] || styles.editorial;

    // 1. Background fill
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    if (opts.bgImage) {
      drawCoverImage(
        ctx,
        opts.bgImage,
        w,
        h,
        palette.dark ? "rgba(17,24,39,0.76)" : "rgba(255,255,255,0.82)"
      );
    }

    // 2. Theme-specific framing / decorative structure
    if (theme.id === "editorial") {
      drawRoundedRect(ctx, pad * 0.55, pad * 0.55, w - pad * 1.1, h - pad * 1.1, 20);
      ctx.fillStyle = palette.card;
      ctx.fill();
      ctx.strokeStyle = "#e5e0d6";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = accent;
      ctx.fillRect(pad * 0.55, pad * 0.55, w - pad * 1.1, 10);
    } else if (theme.id === "clean-ink") {
      ctx.strokeStyle = palette.text;
      ctx.lineWidth = 4;
      ctx.strokeRect(pad * 0.5, pad * 0.5, w - pad, h - pad);
      ctx.fillStyle = accent;
      ctx.fillRect(pad * 0.5, pad * 0.5, 14, h - pad);
    } else if (theme.id === "soft-tint") {
      ctx.beginPath();
      ctx.arc(w * 0.92, h * 0.14, minDim * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = rgba(accent, 0.14);
      ctx.fill();

      drawRoundedRect(ctx, pad * 0.6, pad * 0.6, w - pad * 1.2, h - pad * 1.2, 24);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fill();
    } else if (theme.id === "washi") {
      ctx.strokeStyle = rgba(accent, 0.45);
      ctx.lineWidth = 2;
      ctx.strokeRect(pad * 0.55, pad * 0.55, w - pad * 1.1, h - pad * 1.1);
      ctx.strokeStyle = rgba(accent, 0.2);
      ctx.lineWidth = 1;
      ctx.strokeRect(pad * 0.72, pad * 0.72, w - pad * 1.44, h - pad * 1.44);
    } else if (theme.id === "dark-tech") {
      // Subtle radial glow
      const grad = ctx.createRadialGradient(w * 0.82, h * 0.22, 10, w * 0.82, h * 0.22, w * 0.65);
      grad.addColorStop(0, rgba(accent, 0.28));
      grad.addColorStop(1, "rgba(17,24,39,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      drawRoundedRect(ctx, pad * 0.55, pad * 0.55, w - pad * 1.1, h - pad * 1.1, 20);
      ctx.strokeStyle = "rgba(255,255,255,0.14)";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (theme.id === "band-bold") {
      ctx.fillStyle = accent;
      ctx.fillRect(0, h - Math.round(h * 0.16), w, Math.round(h * 0.16));
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.fillRect(pad, pad, w - pad * 2, 2);
    } else if (theme.id === "split-panel") {
      const panelW = isSquareOrTall ? w : Math.round(w * 0.30);
      const panelH = isSquareOrTall ? Math.round(h * 0.22) : h;
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, panelW, panelH);

      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = `700 ${Math.round(minDim * 0.045)}px ${fontFamily}`;
      ctx.textBaseline = "middle";
      if (isSquareOrTall) {
        ctx.fillText(tag || "GUIDE", pad, panelH / 2);
      } else {
        ctx.fillText(tag || "FEATURE", Math.round(pad * 0.7), Math.round(h * 0.45));
        ctx.font = `500 ${Math.round(minDim * 0.028)}px ${fontFamily}`;
        ctx.fillStyle = "rgba(255,255,255,0.8)";
        ctx.fillText(author || "", Math.round(pad * 0.7), Math.round(h * 0.54));
      }
    } else if (theme.id === "booth-price") {
      drawRoundedRect(ctx, pad * 0.5, pad * 0.5, w - pad, h - pad, 22);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = rgba(accent, 0.45);
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Content bounds
    const contentX = theme.id === "split-panel" && !isSquareOrTall ? Math.round(w * 0.35) : pad * 1.1;
    const contentW =
      theme.id === "split-panel" && !isSquareOrTall ? w - contentX - pad * 0.9 : w - contentX * 2;
    const contentTop = theme.id === "split-panel" && isSquareOrTall ? Math.round(h * 0.29) : pad * 1.05;

    // 3. Tag Pill
    let cursorY = contentTop;
    if (tag && theme.id !== "split-panel") {
      const tagFont = Math.round(minDim * 0.033);
      ctx.font = `700 ${tagFont}px ${fontFamily}`;
      const tagTextW = ctx.measureText(tag).width;
      const pillPadX = Math.round(tagFont * 0.9);
      const pillH = Math.round(tagFont * 1.9);
      drawRoundedRect(ctx, contentX, cursorY, tagTextW + pillPadX * 2, pillH, 999);
      ctx.fillStyle = palette.dark ? rgba(accent, 0.28) : rgba(accent, 0.13);
      ctx.fill();
      ctx.fillStyle = palette.dark ? "#ffffff" : accent;
      ctx.textBaseline = "middle";
      ctx.fillText(tag, contentX + pillPadX, cursorY + pillH / 2 + 1);
      cursorY += pillH + Math.round(minDim * 0.05);
    } else if (theme.id === "split-panel") {
      cursorY += Math.round(minDim * 0.04);
    }

    // 4. Optional Price / Release Badge (top-right)
    if (badge) {
      const bFont = Math.round(minDim * 0.034);
      ctx.font = `800 ${bFont}px ${fontFamily}`;
      const bw = ctx.measureText(badge).width + bFont * 1.6;
      const bh = Math.round(bFont * 1.9);
      const bx = w - pad * 1.05 - bw;
      const by = contentTop;
      drawRoundedRect(ctx, bx, by, bw, bh, 10);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.textBaseline = "middle";
      ctx.fillText(badge, bx + bFont * 0.8, by + bh / 2 + 1);
    }

    // 5. Title Typography (auto-fit)
    const maxTitleHeight = h * (isSquareOrTall ? 0.38 : 0.42);
    let titleSize = Math.round(minDim * (isSquareOrTall ? 0.082 : 0.095));
    let titleLines = [];
    while (titleSize >= 28) {
      ctx.font = `${theme.font === "serif" ? "700" : "800"} ${titleSize}px ${fontFamily}`;
      titleLines = wrapText(ctx, title, contentW, 4);
      const totalH = titleLines.length * titleSize * 1.32;
      if (totalH <= maxTitleHeight) break;
      titleSize -= 4;
    }

    ctx.fillStyle = palette.text;
    ctx.textBaseline = "top";
    for (const line of titleLines) {
      ctx.fillText(line, contentX, cursorY);
      cursorY += Math.round(titleSize * 1.32);
    }

    // 6. Subtitle
    if (subtitle) {
      cursorY += Math.round(minDim * 0.028);
      const subSize = Math.round(minDim * 0.038);
      ctx.font = `500 ${subSize}px ${fontFamily}`;
      ctx.fillStyle = palette.sub;
      const subLines = wrapText(ctx, subtitle, contentW, 2);
      for (const line of subLines) {
        ctx.fillText(line, contentX, cursorY);
        cursorY += Math.round(subSize * 1.5);
      }
    }

    // 7. Footer Author / Brand mark
    const footerY =
      theme.id === "band-bold" ? h - Math.round(h * 0.08) : h - pad * 0.95;
    if (author && !(theme.id === "split-panel" && !isSquareOrTall)) {
      const aSize = Math.round(minDim * 0.032);
      ctx.font = `700 ${aSize}px ${fontFamily}`;
      ctx.fillStyle = theme.id === "band-bold" ? "#ffffff" : palette.sub;
      ctx.textBaseline = "middle";
      ctx.fillText(author, contentX, footerY);
    }

    // Subtle dot divider on right for non-dark editorial cards
    if (!palette.dark && theme.id !== "booth-price") {
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(w - pad * 1.1, footerY, Math.round(minDim * 0.012), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function render() {
    const size = getSize(state.sizeId);
    const theme = getTheme(state.themeId);
    drawCard(el.previewCanvas, {
      ...state,
      size,
      theme,
    });
    el.stageLabel.textContent = `${size.label} / ${theme.name}`;
    el.stageDim.textContent = `${size.width} × ${size.height} px`;

    const canExportSingle = isUnlocked(size) && isUnlocked(theme);
    el.exportSingleBtn.textContent = canExportSingle
      ? "PNGを保存（無料）"
      : "Pro機能で書き出し（¥980）";
  }

  function buildControls() {
    // Sizes
    el.sizeGrid.innerHTML = "";
    SIZES.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `size-btn ${state.sizeId === s.id ? "active" : ""}`;
      btn.innerHTML = `
        <span class="size-btn-title">
          <span>${s.label}</span>
          ${s.free ? '<span class="badge-free">FREE</span>' : '<span class="badge-pro">PRO</span>'}
        </span>
        <span class="size-btn-dim">${s.width} × ${s.height}</span>
      `;
      btn.addEventListener("click", () => {
        state.sizeId = s.id;
        buildControls();
        render();
      });
      el.sizeGrid.appendChild(btn);
    });

    // Themes
    el.themeGrid.innerHTML = "";
    THEMES.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `theme-card ${state.themeId === t.id ? "active" : ""}`;
      btn.innerHTML = `
        <span class="theme-swatch" style="background:${t.swatch}"></span>
        <span class="theme-meta">
          <span class="theme-name">${t.name}</span>
          ${t.free ? "" : '<span class="theme-tag">PRO</span>'}
        </span>
      `;
      btn.addEventListener("click", () => {
        state.themeId = t.id;
        buildControls();
        render();
      });
      el.themeGrid.appendChild(btn);
    });

    // Accent dots
    el.colorRow.innerHTML = "";
    ACCENTS.forEach((hex) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `color-dot ${state.accent.toLowerCase() === hex ? "active" : ""}`;
      dot.style.background = hex;
      dot.setAttribute("aria-label", `アクセントカラー ${hex}`);
      dot.addEventListener("click", () => {
        state.accent = hex;
        el.customColor.value = hex;
        buildControls();
        render();
      });
      el.colorRow.appendChild(dot);
    });
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Pure-JS STORE ZIP builder (zero dependencies, 100% offline)
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      table[i] = c >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
      crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function createZipBlob(files) {
    const encoder = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const file of files) {
      const nameBytes = encoder.encode(file.name);
      const data = file.bytes;
      const crc = crc32(data);

      const localHeader = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(localHeader.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8
      lv.setUint16(8, 0, true); // STORE
      lv.setUint32(14, crc, true);
      lv.setUint32(18, data.length, true);
      lv.setUint32(22, data.length, true);
      lv.setUint16(26, nameBytes.length, true);
      localHeader.set(nameBytes, 30);

      localParts.push(localHeader, data);

      const centralHeader = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(centralHeader.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, data.length, true);
      cv.setUint32(24, data.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint32(42, offset, true);
      centralHeader.set(nameBytes, 46);
      centralParts.push(centralHeader);

      offset += localHeader.length + data.length;
    }

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);

    return new Blob([...localParts, ...centralParts, eocd], { type: "application/zip" });
  }

  function sanitizeFilename(text) {
    return (
      String(text || "kijiframe")
        .replace(/[\r\n]+/g, "_")
        .replace(/[\\/:*?"<>|]/g, "")
        .trim()
        .slice(0, 32) || "kijiframe"
    );
  }

  // Event listeners
  el.titleInput.value = state.title;
  el.subtitleInput.value = state.subtitle;
  el.tagInput.value = state.tag;
  el.authorInput.value = state.author;
  el.badgeInput.value = state.badge;
  el.customColor.value = state.accent;

  el.titleInput.addEventListener("input", (e) => {
    state.title = e.target.value;
    render();
  });
  el.subtitleInput.addEventListener("input", (e) => {
    state.subtitle = e.target.value;
    render();
  });
  el.tagInput.addEventListener("input", (e) => {
    state.tag = e.target.value;
    render();
  });
  el.authorInput.addEventListener("input", (e) => {
    state.author = e.target.value;
    render();
  });
  el.badgeInput.addEventListener("input", (e) => {
    state.badge = e.target.value;
    render();
  });
  el.customColor.addEventListener("input", (e) => {
    state.accent = e.target.value;
    buildControls();
    render();
  });

  el.bgImageInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        state.bgImage = img;
        el.clearBgBtn.style.display = "inline-flex";
        render();
        showToast("背景画像を読み込みました（端末内処理のみ）");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  el.clearBgBtn.addEventListener("click", () => {
    state.bgImage = null;
    el.bgImageInput.value = "";
    el.clearBgBtn.style.display = "none";
    render();
  });

  el.proDemoToggle.addEventListener("change", (e) => {
    state.isProDemo = e.target.checked;
    render();
    showToast(state.isProDemo ? "Pro検証モードをONにしました" : "無料版モードに戻しました");
  });

  el.exportSingleBtn.addEventListener("click", async () => {
    const size = getSize(state.sizeId);
    const theme = getTheme(state.themeId);
    if (!isUnlocked(size) || !isUnlocked(theme)) {
      openUpgradeModal(`${size.label} / ${theme.name} の書き出し`);
      return;
    }
    const blob = await canvasToBlob(el.previewCanvas);
    downloadBlob(blob, `${size.filePrefix}_${sanitizeFilename(state.title)}.png`);
    showToast(`${size.label} PNGを保存しました`);
  });

  el.exportAllBtn.addEventListener("click", async () => {
    if (!state.isProDemo) {
      openUpgradeModal("4サイズ一括ZIP書き出し（note / X / BOOTH / 縦長）");
      return;
    }
    const theme = getTheme(state.themeId);
    const offscreen = document.createElement("canvas");
    const files = [];
    for (const s of SIZES) {
      drawCard(offscreen, { ...state, size: s, theme });
      const blob = await canvasToBlob(offscreen);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      files.push({
        name: `${s.filePrefix}_${s.width}x${s.height}_${sanitizeFilename(state.title)}.png`,
        bytes,
      });
    }
    const zipBlob = createZipBlob(files);
    downloadBlob(zipBlob, `kijiframe_4sizes_${sanitizeFilename(state.title)}.zip`);
    showToast("4サイズをZIPで一括保存しました");
  });

  el.batchExportBtn.addEventListener("click", async () => {
    if (!state.isProDemo) {
      openUpgradeModal("連載タイトルのバッチ一括生成（ZIP）");
      return;
    }
    const lines = el.batchTitles.value
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (!lines.length) {
      showToast("タイトルを1行ずつ入力してください");
      return;
    }
    const size = getSize(state.sizeId);
    const theme = getTheme(state.themeId);
    const offscreen = document.createElement("canvas");
    const files = [];
    for (let i = 0; i < lines.length; i++) {
      drawCard(offscreen, { ...state, title: lines[i], size, theme });
      const blob = await canvasToBlob(offscreen);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const num = String(i + 1).padStart(2, "0");
      files.push({ name: `${num}_${size.filePrefix}_${sanitizeFilename(lines[i])}.png`, bytes });
    }
    downloadBlob(createZipBlob(files), `kijiframe_batch_${files.length}items.zip`);
    showToast(`${files.length}枚のサムネをZIPで保存しました`);
  });

  el.savePresetBtn.addEventListener("click", () => {
    if (!state.isProDemo) {
      openUpgradeModal("ブランドプリセットの保存");
      return;
    }
    const preset = {
      tag: state.tag,
      author: state.author,
      badge: state.badge,
      themeId: state.themeId,
      accent: state.accent,
    };
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(preset));
    showToast("ブランドプリセットを端末に保存しました");
  });

  el.loadPresetBtn.addEventListener("click", () => {
    if (!state.isProDemo) {
      openUpgradeModal("ブランドプリセットの呼び出し");
      return;
    }
    const raw = localStorage.getItem(CONFIG.storageKey);
    if (!raw) {
      showToast("保存されたプリセットがありません");
      return;
    }
    const preset = JSON.parse(raw);
    Object.assign(state, preset);
    el.tagInput.value = state.tag || "";
    el.authorInput.value = state.author || "";
    el.badgeInput.value = state.badge || "";
    el.customColor.value = state.accent || "#0f766e";
    buildControls();
    render();
    showToast("プリセットを読み込みました");
  });

  el.closeModalBtn.addEventListener("click", closeUpgradeModal);
  el.upgradeModal.addEventListener("click", (e) => {
    if (e.target === el.upgradeModal) closeUpgradeModal();
  });

  // Init
  buildControls();
  render();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(render);
  }
})();
