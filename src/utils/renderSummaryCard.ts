import {
  CHOCOLATE_BY_ID,
  COLLECTION_BY_ID,
  RATING_META,
  RATING_ORDER,
  Rating,
} from '../data/chocolates';
import { computeSummaryStats } from './stats';

export interface RenderedSummary {
  dataUrl: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  blob: Blob | null;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawNeoBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  shadow = 6,
  border = 4
) {
  if (shadow > 0) {
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(x + shadow, y + shadow, w, h);
  }
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  ctx.lineWidth = border;
  ctx.strokeStyle = '#0c0c0c';
  ctx.strokeRect(x + border / 2, y + border / 2, w - border, h - border);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 2
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) lines.length = maxLines;
  // Truncate last line if still overflowing
  if (lines.length > 0) {
    const lastIdx = lines.length - 1;
    let last = lines[lastIdx];
    while (ctx.measureText(last).width > maxWidth && last.length > 3) {
      last = `${last.slice(0, -4)}...`;
    }
    lines[lastIdx] = last;
  }
  return lines;
}

export async function renderSummaryCard(
  ratings: Record<string, Rating>,
  notes: Record<string, string>
): Promise<RenderedSummary> {
  // Ensure webfonts are ready if available
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 800)),
      ]);
    }
  } catch {
    // ignore
  }

  const stats = computeSummaryStats(ratings, notes);
  const tiers = RATING_ORDER.map((r) => {
    const items = Object.entries(ratings)
      .filter(([, val]) => val === r)
      .map(([id]) => CHOCOLATE_BY_ID[id])
      .filter(Boolean);
    return { rating: r, meta: RATING_META[r], items };
  }).filter((t) => t.items.length > 0);

  // Preload images for all rated treats
  const imageMap = new Map<string, HTMLImageElement>();
  const allRated = tiers.flatMap((t) => t.items);
  await Promise.all(
    allRated.map(async (ch) => {
      const img = await loadImage(ch.image);
      if (img) imageMap.set(ch.id, img);
    })
  );

  const W = 1080;
  const PAD = 56;
  const INNER = W - PAD * 2;
  const cols = 2;
  const gap = 22;
  const cardW = (INNER - gap) / cols;
  const cardH = 122;

  // Calculate total canvas height dynamically
  let totalH = PAD;
  totalH += 134; // header
  totalH += 168; // fav/least fav stat cards
  totalH += 190; // per-box breakdown bar panel
  totalH += 30;

  for (const tier of tiers) {
    totalH += 68; // tier header badge
    const rows = Math.ceil(tier.items.length / cols);
    totalH += rows * cardH + Math.max(0, rows - 1) * gap;
    totalH += 42;
  }

  totalH += 64; // footer
  totalH += PAD;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = totalH;
  const ctx = canvas.getContext('2d')!;

  // Background paper + subtle dots
  ctx.fillStyle = '#f4f1e8';
  ctx.fillRect(0, 0, W, totalH);
  ctx.fillStyle = 'rgba(12, 12, 12, 0.11)';
  for (let gx = 12; gx < W; gx += 24) {
    for (let gy = 12; gy < totalH; gy += 24) {
      ctx.fillRect(gx, gy, 2, 2);
    }
  }

  let y = PAD;

  // Header
  ctx.fillStyle = '#0c0c0c';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText('QUALITY STREET · ROSES · HEROES · CELEBRATIONS', PAD, y + 22);

  ctx.font = '900 72px "Archivo", Helvetica, Arial, sans-serif';
  ctx.fillText('CHOCOLATE CHOICES', PAD, y + 92);

  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#0c0c0c';
  ctx.fillText(
    `${stats.totalRated} RATED  ·  ${stats.loveCount} LOVE  ·  ${stats.mehCount} MEH  ·  ${stats.hateCount} NOPE`,
    PAD,
    y + 122
  );
  y += 134;

  // Favourite & Least Favourite Box stat cards
  const halfW = (INNER - gap) / 2;
  drawNeoBox(ctx, PAD, y + 10, halfW, 132, '#22e56b', 6, 4);
  ctx.fillStyle = '#0c0c0c';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('FAVOURITE BOX', PAD + 22, y + 44);
  ctx.font = '900 40px "Archivo", Helvetica, Arial, sans-serif';
  ctx.fillText(
    stats.favouriteBox ? stats.favouriteBox.collection.name.toUpperCase() : '—',
    PAD + 22,
    y + 92
  );
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(
    stats.favouriteBox
      ? `SCORE ${stats.favouriteBox.netScore >= 0 ? '+' : ''}${stats.favouriteBox.netScore} · ${stats.favouriteBox.loveCount} LOVE`
      : 'RATE CHOCOLATES',
    PAD + 22,
    y + 122
  );

  const rx = PAD + halfW + gap;
  drawNeoBox(ctx, rx, y + 10, halfW, 132, '#ff4d2d', 6, 4);
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.fillText('LEAST FAVOURITE BOX', rx + 22, y + 44);
  ctx.font = '900 40px "Archivo", Helvetica, Arial, sans-serif';
  ctx.fillText(
    stats.leastFavouriteBox ? stats.leastFavouriteBox.collection.name.toUpperCase() : '—',
    rx + 22,
    y + 92
  );
  ctx.font = '700 17px "JetBrains Mono", monospace';
  ctx.fillText(
    stats.leastFavouriteBox
      ? `SCORE ${stats.leastFavouriteBox.netScore >= 0 ? '+' : ''}${stats.leastFavouriteBox.netScore} · ${stats.leastFavouriteBox.hateCount} NOPE`
      : 'RATE 2+ BOXES',
    rx + 22,
    y + 122
  );
  y += 168;

  // Per-box breakdown panel
  drawNeoBox(ctx, PAD, y, INNER, 174, '#ffffff', 6, 4);
  ctx.fillStyle = '#0c0c0c';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText('BOX SCORE BREAKDOWN', PAD + 22, y + 32);

  let by = y + 52;
  const barX = PAD + 235;
  const barW = INNER - 380;
  for (const b of stats.boxes) {
    // Brand swatch
    ctx.fillStyle = b.collection.bgColor;
    ctx.fillRect(PAD + 22, by, 18, 18);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0c0c0c';
    ctx.strokeRect(PAD + 22, by, 18, 18);

    ctx.fillStyle = '#0c0c0c';
    ctx.font = '900 18px "Archivo", Helvetica, Arial, sans-serif';
    ctx.fillText(b.collection.shortName.toUpperCase(), PAD + 48, by + 15);

    // Segmented bar
    ctx.fillStyle = '#f4f1e8';
    ctx.fillRect(barX, by, barW, 18);
    const denom = Math.max(1, b.totalChocolates);
    let cx = barX;
    const loveW = (b.loveCount / denom) * barW;
    const mehW = (b.mehCount / denom) * barW;
    const hateW = (b.hateCount / denom) * barW;
    if (loveW > 0) {
      ctx.fillStyle = '#22e56b';
      ctx.fillRect(cx, by, loveW, 18);
      cx += loveW;
    }
    if (mehW > 0) {
      ctx.fillStyle = '#ffe500';
      ctx.fillRect(cx, by, mehW, 18);
      cx += mehW;
    }
    if (hateW > 0) {
      ctx.fillStyle = '#ff4d2d';
      ctx.fillRect(cx, by, hateW, 18);
    }
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0c0c0c';
    ctx.strokeRect(barX, by, barW, 18);

    ctx.fillStyle = '#0c0c0c';
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    const scoreStr = b.netScore >= 0 ? `+${b.netScore}` : `${b.netScore}`;
    ctx.fillText(`${scoreStr}  (${b.ratedCount}/${b.totalChocolates})`, PAD + INNER - 22, by + 15);
    ctx.textAlign = 'left';

    by += 29;
  }
  y += 190 + 30;

  // Tier sections
  for (const tier of tiers) {
    // Tier header badge
    drawNeoBox(ctx, PAD, y, 360, 50, tier.meta.bgColor, 4, 4);
    ctx.fillStyle = tier.meta.textColor;
    ctx.font = '900 24px "Archivo", Helvetica, Arial, sans-serif';
    ctx.fillText(
      `${tier.meta.emoji}  ${tier.meta.label.toUpperCase()} (${tier.items.length})`,
      PAD + 18,
      y + 34
    );
    y += 68;

    tier.items.forEach((ch, idx) => {
      const colIdx = idx % cols;
      const rowIdx = Math.floor(idx / cols);
      const cx = PAD + colIdx * (cardW + gap);
      const cy = y + rowIdx * (cardH + gap);
      const col = COLLECTION_BY_ID[ch.collectionId];
      const note = (notes[ch.id] || '').trim();

      drawNeoBox(ctx, cx, cy, cardW, cardH, '#ffffff', 4, 3);

      // Brand-colored mini tile for transparent PNG
      const tileSize = 94;
      const tx = cx + 14;
      const ty = cy + 14;
      ctx.fillStyle = col.bgColor;
      ctx.fillRect(tx, ty, tileSize, tileSize);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0c0c0c';
      ctx.strokeRect(tx, ty, tileSize, tileSize);

      const img = imageMap.get(ch.id);
      if (img) {
        const maxDraw = tileSize - 14;
        const scale = Math.min(maxDraw / img.width, maxDraw / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, tx + (tileSize - dw) / 2, ty + (tileSize - dh) / 2, dw, dh);
      }

      // Text info
      const textX = tx + tileSize + 16;
      const textMaxW = cardW - tileSize - 44;
      ctx.fillStyle = '#0c0c0c';
      ctx.font = '900 22px "Archivo", Helvetica, Arial, sans-serif';
      const nameLines = wrapText(ctx, ch.name, textMaxW, 1);
      ctx.fillText(nameLines[0] || ch.name, textX, cy + 40);

      // Brand pill
      ctx.font = '700 13px "JetBrains Mono", monospace';
      const bLabel = col.shortName.toUpperCase();
      const bWidth = ctx.measureText(bLabel).width + 12;
      ctx.fillStyle = col.bgColor;
      ctx.fillRect(textX, cy + 50, bWidth, 22);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#0c0c0c';
      ctx.strokeRect(textX, cy + 50, bWidth, 22);
      ctx.fillStyle = col.textColor;
      ctx.fillText(bLabel, textX + 6, cy + 66);

      if (note) {
        ctx.fillStyle = '#0c0c0c';
        ctx.font = 'italic 500 14px "JetBrains Mono", monospace';
        const noteLines = wrapText(ctx, `“${note}”`, textMaxW, 2);
        noteLines.forEach((ln, li) => {
          ctx.fillText(ln, textX, cy + 91 + li * 16);
        });
      }
    });

    const rows = Math.ceil(tier.items.length / cols);
    y += rows * cardH + Math.max(0, rows - 1) * gap + 42;
  }

  // Footer
  ctx.fillStyle = '#0c0c0c';
  ctx.fillRect(PAD, y, INNER, 3);
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText('MAKE YOUR OWN AT SHANE-T.GITHUB.IO/CHOCOLATE-CHOICE', PAD, y + 36);
  ctx.textAlign = 'right';
  ctx.fillText('😍 +2  ·  🫤 0  ·  🤢 -2', PAD + INNER, y + 36);
  ctx.textAlign = 'left';

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );

  // Miniature preview thumbnail for inside the "Download image" button
  const thumbW = 64;
  const thumbH = Math.min(92, Math.max(56, Math.round((totalH / W) * thumbW)));
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = thumbW;
  thumbCanvas.height = thumbH;
  const tctx = thumbCanvas.getContext('2d')!;
  tctx.drawImage(canvas, 0, 0, thumbW, thumbH);
  const thumbnailUrl = thumbCanvas.toDataURL('image/png');

  return { dataUrl, thumbnailUrl, width: W, height: totalH, blob };
}
