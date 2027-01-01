'use strict';

/**
 * Pure client-side 1080x1350 warm-paper "Rest Prescription Card" PNG generator.
 * Uses dynamic ctx.measureText() wrapping (never hard-slicing strings with .slice()).
 */
function wrapCanvasLines(ctx, text, maxWidth, maxLines) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const hasSpaces = /\s/.test(raw) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(raw);
  const tokens = hasSpaces ? raw.split(/\s+/) : Array.from(raw);
  const lines = [];
  let current = '';

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const next = current ? (hasSpaces ? current + ' ' + token : current + token) : token;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) {
        lines.push(current);
        current = token;
      } else {
        // Single long token fallback by character measurement
        let chunk = '';
        for (const ch of Array.from(token)) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
      if (maxLines && lines.length >= maxLines) {
        return lines;
      }
    }
  }
  if (current && (!maxLines || lines.length < maxLines)) {
    lines.push(current);
  }
  return lines;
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

function renderPrescriptionCard(result, content) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas 2D unavailable');

  const fontSans = 'system-ui, -apple-system, "Segoe UI", "Noto Sans TC", "PingFang TC", "Hiragino Sans", sans-serif';

  // 1. Warm Muji paper background
  ctx.fillStyle = '#F8F6EF';
  ctx.fillRect(0, 0, W, H);

  // Subtle paper frame
  ctx.strokeStyle = '#DDD7C8';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // Inner top header band
  const padX = 88;
  let y = 102;

  ctx.fillStyle = '#566861';
  ctx.font = '600 22px ' + fontSans;
  ctx.fillText('REST PRESCRIPTION', padX, y);

  // Date on top right
  const now = new Date();
  const dateStr = now.getFullYear() + '.' + String(now.getMonth() + 1).padStart(2, '0') + '.' + String(now.getDate()).padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.fillText(content.cardDatePrefix + '  ' + dateStr, W - padX, y);
  ctx.textAlign = 'left';

  y += 56;
  ctx.fillStyle = '#1E322C';
  ctx.font = '700 46px ' + fontSans;
  ctx.fillText(content.appTitle, padX, y);

  // Overall score badge on right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#566861';
  ctx.font = '500 22px ' + fontSans;
  ctx.fillText(content.overallLabel, W - padX, y - 24);
  ctx.fillStyle = result.overall >= 45 ? '#B86B4B' : '#2D5A4C';
  ctx.font = '700 48px ' + fontSans;
  ctx.fillText(result.overall + '%', W - padX, y + 22);
  ctx.textAlign = 'left';

  // Verdict line (dynamic wrapping)
  y += 42;
  ctx.fillStyle = '#4A5D56';
  ctx.font = '400 24px ' + fontSans;
  const verdictLines = wrapCanvasLines(ctx, result.verdict, W - padX * 2 - 170, 2);
  for (const line of verdictLines) {
    ctx.fillText(line, padX, y);
    y += 34;
  }

  // Divider
  y += 14;
  ctx.strokeStyle = '#E3DFD3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();

  // 2. Seven-segment deficit gauge block
  y += 44;
  ctx.fillStyle = '#1E322C';
  ctx.font = '600 24px ' + fontSans;
  ctx.fillText(content.gaugeTitle, padX, y);

  y += 28;
  const topIds = new Set(result.topTwo.map(item => item.id));
  const labelW = 190;
  const pctW = 86;
  const barX = padX + labelW;
  const barW = W - padX * 2 - labelW - pctW;
  const segCount = 10;
  const segGap = 8;
  const segW = (barW - segGap * (segCount - 1)) / segCount;
  const rowH = 50;

  for (let i = 0; i < result.ordered.length; i++) {
    const item = result.ordered[i];
    const info = content.types[item.id];
    const isTop = topIds.has(item.id) && item.score > 0;
    const rowY = y + i * rowH;

    // Indicator dot for top 2
    if (isTop) {
      ctx.fillStyle = '#B86B4B';
      ctx.beginPath();
      ctx.arc(padX + 6, rowY + 18, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isTop ? '#1E322C' : '#3E514A';
    ctx.font = (isTop ? '700' : '500') + ' 24px ' + fontSans;
    ctx.fillText(info.name, padX + (isTop ? 20 : 0), rowY + 26, labelW - 24);

    // 10-segment Muji scale
    const filledFloat = (item.score / 100) * segCount;
    for (let s = 0; s < segCount; s++) {
      const sx = barX + s * (segW + segGap);
      const sy = rowY + 8;
      const sh = 20;
      const ratio = Math.max(0, Math.min(1, filledFloat - s));
      ctx.fillStyle = '#ECE8DC';
      drawRoundedRect(ctx, sx, sy, segW, sh, 5);
      ctx.fill();
      if (ratio > 0) {
        ctx.fillStyle = isTop ? '#B86B4B' : (item.score >= 50 ? '#3E6859' : '#7C9B8B');
        drawRoundedRect(ctx, sx, sy, Math.max(6, segW * ratio), sh, 5);
        ctx.fill();
      }
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = isTop ? '#B86B4B' : '#1E322C';
    ctx.font = '700 24px ' + fontSans;
    ctx.fillText(item.score + '%', W - padX, rowY + 26);
    ctx.textAlign = 'left';
  }

  y += result.ordered.length * rowH + 22;

  // Divider
  ctx.strokeStyle = '#E3DFD3';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(padX, y);
  ctx.lineTo(W - padX, y);
  ctx.stroke();

  // 3. Top 2 Priority Rest Cards
  y += 42;
  ctx.fillStyle = '#1E322C';
  ctx.font = '700 26px ' + fontSans;
  ctx.fillText(result.overall === 0 ? content.balancedTitle : content.cardSubTitle, padX, y);

  y += 22;
  const cardGap = 20;
  const cardW = W - padX * 2;
  const availableH = (H - 122) - y;
  const cardH = Math.floor((availableH - cardGap) / 2);

  for (let idx = 0; idx < 2; idx++) {
    const item = result.topTwo[idx];
    const info = content.types[item.id];
    const cy = y + idx * (cardH + cardGap);

    ctx.fillStyle = '#FFFEF9';
    ctx.strokeStyle = '#E3DFD3';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, padX, cy, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    // Priority pill badge
    const badgeText = idx === 0 ? content.priorityBadge1 : content.priorityBadge2;
    ctx.font = '600 18px ' + fontSans;
    const badgeW = Math.ceil(ctx.measureText(badgeText).width) + 28;
    ctx.fillStyle = '#F6EAE3';
    drawRoundedRect(ctx, padX + 28, cy + 24, badgeW, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#9E5436';
    ctx.fillText(badgeText, padX + 42, cy + 47);

    // Type name + score
    ctx.fillStyle = '#1E322C';
    ctx.font = '700 28px ' + fontSans;
    ctx.fillText(info.name + '  ·  ' + info.en, padX + 28 + badgeW + 16, cy + 50);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#B86B4B';
    ctx.font = '700 28px ' + fontSans;
    ctx.fillText(item.score + '%', padX + cardW - 28, cy + 50);
    ctx.textAlign = 'left';

    // Two 10-minute recharge micro-actions
    let ay = cy + 92;
    ctx.font = '400 21px ' + fontSans;
    const textMaxW = cardW - 84;
    for (let a = 0; a < 2; a++) {
      const actionText = info.actions[a];
      const lines = wrapCanvasLines(ctx, actionText, textMaxW, 2);
      ctx.fillStyle = '#2D5A4C';
      ctx.beginPath();
      ctx.arc(padX + 36, ay - 7, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2A3B35';
      for (const line of lines) {
        ctx.fillText(line, padX + 52, ay);
        ay += 30;
      }
      ay += 8;
    }
  }

  // 4. Footer signature + single subtle disclaimer
  const footY = H - 78;
  ctx.fillStyle = '#1E322C';
  ctx.font = '600 20px ' + fontSans;
  ctx.fillText(content.cardFooter, padX, footY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#6A7B74';
  ctx.font = '400 17px ' + fontSans;
  ctx.fillText(content.disclaimer, W - padX, footY);
  ctx.textAlign = 'left';

  return canvas;
}
