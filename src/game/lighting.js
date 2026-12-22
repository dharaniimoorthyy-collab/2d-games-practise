/**
 * Lightweight atmospheric lighting helpers for OXYGEN ZERO [G0154].
 * Designed for smooth 60fps Canvas rendering without offscreen buffer lag.
 */

export function drawDarknessOverlay(ctx, width, height, playerScreenX, playerScreenY, flashlightOn, battery) {
  const hasLight = flashlightOn && battery > 0;
  const innerR = hasLight ? 150 : 65;
  const outerR = hasLight ? Math.max(width, height) * 0.65 : Math.max(width, height) * 0.38;
  const edgeAlpha = hasLight ? 0.52 : 0.78;

  const grad = ctx.createRadialGradient(
    playerScreenX,
    playerScreenY,
    innerR,
    playerScreenX,
    playerScreenY,
    outerR
  );
  grad.addColorStop(0, 'rgba(3, 6, 12, 0)');
  grad.addColorStop(1, `rgba(3, 6, 12, ${edgeAlpha})`);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function drawFlickeringSign(ctx, x, y, text, color = '#38bdf8', time = 0) {
  const flicker = Math.sin(time * 9) > -0.75 ? 1 : 0.25;
  ctx.save();
  ctx.globalAlpha = flicker;
  ctx.fillStyle = 'rgba(6, 11, 20, 0.85)';
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.fillRect(x - 28, y - 9, 56, 18);
  ctx.strokeRect(x - 28, y - 9, 56, 18);
  ctx.fillStyle = color;
  ctx.font = 'bold 9px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, x, y + 3);
  ctx.restore();
}
