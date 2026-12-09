/**
 * HTML5 Canvas engine to render high-resolution 1000x1500 (2:3) Pinterest Pin graphics
 * directly in the browser with 4 editorial templates.
 */

export const PIN_TEMPLATES = [
  {
    id: 'editorial-frame',
    name: 'Editorial Magazine',
    description: 'Warm ivory frame, serif headline, terracotta price pill',
  },
  {
    id: 'warm-split',
    name: 'Minimalist Split',
    description: 'Full-bleed upper photo with clean cream caption card',
  },
  {
    id: 'viral-badge',
    name: 'Viral Listicle Card',
    description: 'Full-bleed image with bold floating badge & high-contrast CTA',
  },
  {
    id: 'luxe-overlay',
    name: 'Luxe Evening Gradient',
    description: 'Deep espresso gradient overlay with warm gold editorial typography',
  },
];

function wrapText(ctx, text, maxWidth, maxLines = 3) {
  const words = (text || '').trim().split(/\s+/);
  const lines = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (currentLine && lines.length < maxLines) {
    lines.push(currentLine);
  }
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / targetRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load product image for canvas export.'));
    img.src = src;
  });
}

/**
 * Renders a 1000x1500 Pinterest Pin graphic onto the target HTMLCanvasElement.
 */
export async function renderPinToCanvas(canvas, options) {
  const {
    templateId = 'editorial-frame',
    imageUrl,
    headline,
    subtitle,
    price,
    badge,
    ctaText = 'SHOP THIS FIND ON AMAZON',
    brandHandle = 'Pincurate',
  } = options;

  const W = 1000;
  const H = 1500;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  let img = null;
  if (imageUrl) {
    try {
      img = await loadImage(imageUrl);
    } catch {
      img = null;
    }
  }

  if (templateId === 'editorial-frame') {
    // Warm Ivory background
    ctx.fillStyle = '#FAF7F2';
    ctx.fillRect(0, 0, W, H);

    // Subtle border frame
    ctx.strokeStyle = '#E6DDD0';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    // Brand header
    ctx.fillStyle = '#6E655E';
    ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(brandHandle.toUpperCase(), W / 2, 92);

    // Framed photo
    const photoX = 72;
    const photoY = 128;
    const photoW = W - 144;
    const photoH = 920;

    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
    ctx.clip();
    if (img) {
      drawCoverImage(ctx, img, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#EAE0D2';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
    ctx.restore();

    // Floating Terracotta Badge + Price Pill on top-right of photo
    if (badge || price) {
      const label = [badge, price].filter(Boolean).join(' • ');
      ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
      const pillW = Math.min(ctx.measureText(label).width + 56, 480);
      const pillX = photoX + photoW - pillW - 28;
      const pillY = photoY + 28;
      ctx.fillStyle = '#C45C3E';
      drawRoundedRect(ctx, pillX, pillY, pillW, 58, 29);
      ctx.fill();
      ctx.fillStyle = '#FAF7F2';
      ctx.textAlign = 'center';
      ctx.fillText(label, pillX + pillW / 2, pillY + 37);
    }

    // Editorial Serif Headline
    ctx.fillStyle = '#1F1B18';
    ctx.font = '600 60px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    const lines = wrapText(ctx, headline, W - 160, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, 1138 + idx * 66);
    });

    // Subtitle
    if (subtitle) {
      ctx.fillStyle = '#6E655E';
      ctx.font = '500 27px "Plus Jakarta Sans", sans-serif';
      const subLines = wrapText(ctx, subtitle, W - 200, 2);
      const baseSubY = lines.length > 1 ? 1272 : 1220;
      subLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, baseSubY + idx * 38);
      });
    }

    // CTA Footer Pill
    ctx.fillStyle = '#1F1B18';
    drawRoundedRect(ctx, 210, 1368, W - 420, 68, 34);
    ctx.fill();
    ctx.fillStyle = '#FAF7F2';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(ctaText.toUpperCase(), W / 2, 1410);
  } else if (templateId === 'warm-split') {
    // Upper photo 66%
    const photoH = 980;
    if (img) {
      drawCoverImage(ctx, img, 0, 0, W, photoH);
    } else {
      ctx.fillStyle = '#EAE0D2';
      ctx.fillRect(0, 0, W, photoH);
    }

    // Cream bottom card overlapping slightly with rounded top corners
    ctx.fillStyle = '#FAF7F2';
    drawRoundedRect(ctx, 0, photoH - 44, W, H - photoH + 44, 44);
    ctx.fill();

    // Small terracotta divider bar
    ctx.fillStyle = '#C45C3E';
    drawRoundedRect(ctx, W / 2 - 48, photoH + 12, 96, 6, 3);
    ctx.fill();

    // Tagline / badge
    ctx.fillStyle = '#C45C3E';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((badge || 'AMAZON CURATED FIND').toUpperCase(), W / 2, photoH + 74);

    // Headline
    ctx.fillStyle = '#1F1B18';
    ctx.font = '600 64px "Cormorant Garamond", Georgia, serif';
    const lines = wrapText(ctx, headline, W - 140, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, photoH + 156 + idx * 70);
    });

    // Price + Subtitle
    const infoLine = [price, subtitle].filter(Boolean).join(' — ');
    ctx.fillStyle = '#6E655E';
    ctx.font = '500 27px "Plus Jakarta Sans", sans-serif';
    const subLines = wrapText(ctx, infoLine, W - 180, 2);
    const baseSubY = lines.length > 1 ? photoH + 298 : photoH + 242;
    subLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, baseSubY + idx * 38);
    });

    // Bottom handle + CTA
    ctx.fillStyle = '#1F1B18';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${ctaText.toUpperCase()}  •  ${brandHandle}`, W / 2, 1434);
  } else if (templateId === 'viral-badge') {
    // Full bleed photo
    if (img) {
      drawCoverImage(ctx, img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#EAE0D2';
      ctx.fillRect(0, 0, W, H);
    }

    // Floating editorial card in lower middle
    ctx.fillStyle = 'rgba(250, 247, 242, 0.94)';
    drawRoundedRect(ctx, 64, 940, W - 128, 480, 32);
    ctx.fill();

    // Terracotta badge pill breaking the top edge of card
    ctx.fillStyle = '#C45C3E';
    drawRoundedRect(ctx, W / 2 - 190, 906, 380, 68, 34);
    ctx.fill();
    ctx.fillStyle = '#FAF7F2';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((badge || 'VIRAL AMAZON FIND').toUpperCase(), W / 2, 949);

    // Headline
    ctx.fillStyle = '#1F1B18';
    ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
    const lines = wrapText(ctx, headline, W - 220, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, 1054 + idx * 66);
    });

    // Subtitle
    if (subtitle) {
      ctx.fillStyle = '#6E655E';
      ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
      const subLines = wrapText(ctx, subtitle, W - 240, 2);
      const baseSubY = lines.length > 1 ? 1188 : 1138;
      subLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, baseSubY + idx * 36);
      });
    }

    // Price + CTA row
    ctx.fillStyle = '#1F1B18';
    drawRoundedRect(ctx, 130, 1292, W - 260, 74, 37);
    ctx.fill();
    ctx.fillStyle = '#FAF7F2';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    const buttonCopy = price ? `${ctaText.toUpperCase()} (${price})` : ctaText.toUpperCase();
    ctx.fillText(buttonCopy, W / 2, 1337);
  } else {
    // Luxe evening gradient overlay
    if (img) {
      drawCoverImage(ctx, img, 0, 0, W, H);
    } else {
      ctx.fillStyle = '#2B241F';
      ctx.fillRect(0, 0, W, H);
    }

    const grad = ctx.createLinearGradient(0, 540, 0, H);
    grad.addColorStop(0, 'rgba(31, 27, 24, 0)');
    grad.addColorStop(0.45, 'rgba(31, 27, 24, 0.72)');
    grad.addColorStop(1, 'rgba(31, 27, 24, 0.96)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Top subtle handle badge
    ctx.fillStyle = 'rgba(250, 247, 242, 0.88)';
    drawRoundedRect(ctx, W / 2 - 150, 56, 300, 52, 26);
    ctx.fill();
    ctx.fillStyle = '#1F1B18';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(brandHandle.toUpperCase(), W / 2, 90);

    // Gold accent line
    ctx.fillStyle = '#C79A5B';
    drawRoundedRect(ctx, W / 2 - 60, 1020, 120, 4, 2);
    ctx.fill();

    // Badge text
    ctx.fillStyle = '#C79A5B';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText((badge || 'CURATED COLLECTION').toUpperCase(), W / 2, 1076);

    // Headline
    ctx.fillStyle = '#FAF7F2';
    ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
    const lines = wrapText(ctx, headline, W - 150, 2);
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, 1164 + idx * 72);
    });

    // Subtitle
    if (subtitle) {
      ctx.fillStyle = '#E6DDD0';
      ctx.font = '400 27px "Plus Jakarta Sans", sans-serif';
      const subLines = wrapText(ctx, subtitle, W - 180, 2);
      const baseSubY = lines.length > 1 ? 1298 : 1246;
      subLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, baseSubY + idx * 38);
      });
    }

    // Bottom CTA pill
    ctx.strokeStyle = '#C79A5B';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 180, 1378, W - 360, 68, 34);
    ctx.stroke();
    ctx.fillStyle = '#FAF7F2';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    const bottomText = price ? `${ctaText.toUpperCase()} • ${price}` : ctaText.toUpperCase();
    ctx.fillText(bottomText, W / 2, 1420);
  }
}

/**
 * Generates high-converting Pinterest SEO title, description, and hashtags for a product.
 */
export function generatePinterestSeoCopy(product, brandName = 'Pincurate') {
  const tags = (product.keywords || ['amazon india beauty', 'skincare', 'curated beauty'])
    .map((kw) => `#${kw.replace(/[^a-zA-Z0-9]/g, '')}`)
    .join(' ');

  return {
    title: `${product.title} — ${product.badge || 'Curated Beauty Find'}`,
    description: `${product.curatorNote} Found on Amazon and curated by ${brandName}. Tap through to check the current Amazon.in listing and browse the full beauty edit. ${tags} #AmazonIndia #BeautyFinds`,
  };
}
