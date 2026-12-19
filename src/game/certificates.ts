import { LEVELS, WORLD_LIST } from './levels';
import { computeWorldProgressStats } from './mapLayout';
import { PlayerProgress, WorldId } from './types';

export interface CertificateDescriptor {
  id: string;
  kind: 'journey' | 'world';
  worldId?: WorldId;
  worldOrder?: number;
  title: string;
  ribbonTitle: string;
  achievementLine: string;
  conceptFocus: string;
  accentColor: string;
  isUnlocked: boolean;
  starsEarned: number;
  maxStars: number;
  completedCount: number;
  totalLevels: number;
}

export function computeCertificates(progress: PlayerProgress): CertificateDescriptor[] {
  const completedTotal = Object.values(progress.completedLevels).filter(
    (rec) => (rec.stars || 0) > 0
  ).length;
  const totalStars = Object.values(progress.completedLevels).reduce(
    (sum, rec) => sum + (rec.stars || 0),
    0
  );
  const fixedBugs = Object.keys(progress.completedBugHunts ?? {}).length;

  const journeyCert: CertificateDescriptor = {
    id: 'journey_explorer',
    kind: 'journey',
    title: 'תעודת חוקר קוד צעיר',
    ribbonTitle: 'חוקר קוד מצטיין',
    achievementLine: `על פתרון ${completedTotal} שלבי תכנות ואיסוף ${totalStars} כוכבי לוגיקה במסע של קודי הגיבור`,
    conceptFocus: 'חשיבה חישובית ופתרון בעיות',
    accentColor: '#0284c7',
    isUnlocked: completedTotal >= 1 || fixedBugs >= 1,
    starsEarned: totalStars,
    maxStars: LEVELS.length * 3,
    completedCount: completedTotal,
    totalLevels: LEVELS.length,
  };

  const worldCerts: CertificateDescriptor[] = WORLD_LIST.map((world) => {
    const worldLevels = LEVELS.filter((l) => l.world === world.id);
    const stats = computeWorldProgressStats(worldLevels, progress.completedLevels);
    const isUnlocked = stats.totalLevels > 0 && stats.completedCount >= stats.totalLevels;

    return {
      id: `world_${world.id}`,
      kind: 'world',
      worldId: world.id,
      worldOrder: world.order,
      title: `אלוף עולם ${world.order}: ${world.name}`,
      ribbonTitle: `אלוף ${world.name}`,
      achievementLine: `על השלמת כל ${stats.totalLevels} השלבים ב"${world.name}" ושליטה מלאה ב${world.conceptFocus}`,
      conceptFocus: world.conceptFocus,
      accentColor: world.accentColor,
      isUnlocked,
      starsEarned: stats.starsEarned,
      maxStars: stats.maxStars,
      completedCount: stats.completedCount,
      totalLevels: stats.totalLevels,
    };
  });

  return [journeyCert, ...worldCerts];
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  stroke?: string
) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

function drawKodiCrest(ctx: CanvasRenderingContext2D, cx: number, cy: number, accent: string) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer golden seal
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#f59e0b';
  ctx.stroke();

  // Inner accent disc
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, Math.PI * 2);
  ctx.fillStyle = accent;
  ctx.fill();

  // Cute Kodi robot-hero head
  drawRoundedRect(ctx, -32, -26, 64, 52, 16);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#0f172a';
  ctx.stroke();

  // Visor
  drawRoundedRect(ctx, -23, -14, 46, 22, 8);
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // Glowing cyan eyes
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(-10, -3, 5.5, 0, Math.PI * 2);
  ctx.arc(10, -3, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Happy smile
  ctx.beginPath();
  ctx.arc(0, 11, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.stroke();

  // Antenna star
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, -40);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.stroke();
  drawStar(ctx, 0, -44, 10, 5, '#facc15', '#b45309');

  ctx.restore();
}

/**
 * Renders a high-resolution print-ready Hebrew RTL certificate onto an HTML5 Canvas (1600x1130).
 */
export function renderCertificateCanvas(
  canvas: HTMLCanvasElement,
  cert: CertificateDescriptor,
  rawPlayerName: string,
  dateLabel: string
): void {
  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Warm parchment background
  const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 920);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#fefce8');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Outer world-accent frame
  drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 42);
  ctx.lineWidth = 14;
  ctx.strokeStyle = cert.accentColor;
  ctx.stroke();

  // Inner golden dashed frame
  ctx.save();
  drawRoundedRect(ctx, 64, 64, W - 128, H - 128, 30);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#f59e0b';
  ctx.setLineDash([14, 10]);
  ctx.stroke();
  ctx.restore();

  // Corner decorative stars
  const corners = [
    [104, 104],
    [W - 104, 104],
    [104, H - 104],
    [W - 104, H - 104],
  ];
  for (const [cx, cy] of corners) {
    drawStar(ctx, cx, cy, 24, 11, '#fbbf24', '#d97706');
  }

  // Top Academy Ribbon
  drawRoundedRect(ctx, W / 2 - 330, 105, 660, 72, 36);
  ctx.fillStyle = cert.accentColor;
  ctx.fill();
  ctx.font = '700 32px Fredoka, Rubik, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('אקדמיית הקוד של קודי הגיבור', W / 2, 142);

  // Main Certificate Headline
  ctx.font = '700 68px Fredoka, Rubik, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('תעודת הצטיינות', W / 2, 248);

  // Sub-headline (World / Journey Title)
  ctx.font = '700 38px Fredoka, Rubik, sans-serif';
  ctx.fillStyle = cert.accentColor;
  ctx.fillText(cert.title, W / 2, 316);

  // "Presented to" label
  ctx.font = '600 28px Rubik, sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('מוענקת בגאווה ל:', W / 2, 392);

  // Player Name Plate
  const displayName = rawPlayerName.trim() || 'גיבור/ת הקוד שלנו';
  drawRoundedRect(ctx, W / 2 - 420, 428, 840, 108, 28);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#fbbf24';
  ctx.stroke();

  ctx.font = '700 56px Fredoka, Rubik, sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(displayName, W / 2, 484);

  // Achievement description
  ctx.font = '600 30px Rubik, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText(cert.achievementLine, W / 2, 596, W - 260);

  // Concept focus pill-free badge strip
  ctx.font = '700 26px Rubik, sans-serif';
  ctx.fillStyle = cert.accentColor;
  ctx.fillText(`מיומנות תכנות: ${cert.conceptFocus}`, W / 2, 650);

  // Center Kodi Hero Seal + flanking stars
  drawKodiCrest(ctx, W / 2, 792, cert.accentColor);
  drawStar(ctx, W / 2 - 140, 792, 32, 15, '#fbbf24', '#d97706');
  drawStar(ctx, W / 2 + 140, 792, 32, 15, '#fbbf24', '#d97706');

  // Stars summary box
  ctx.font = '700 28px Fredoka, Rubik, sans-serif';
  ctx.fillStyle = '#b45309';
  ctx.fillText(
    `★ ${cert.starsEarned} מתוך ${cert.maxStars} כוכבים  ·  ${cert.completedCount}/${cert.totalLevels} שלבים`,
    W / 2,
    906
  );

  // Bottom Signature & Date
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(220, 994);
  ctx.lineTo(540, 994);
  ctx.moveTo(W - 540, 994);
  ctx.lineTo(W - 220, 994);
  ctx.stroke();

  ctx.font = '700 24px Rubik, sans-serif';
  ctx.fillStyle = '#334155';
  ctx.fillText('קודי הגיבור · מאמן תכנות', W - 380, 972);
  ctx.fillText(dateLabel, 380, 972);

  ctx.font = '500 20px Rubik, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('חתימת האקדמיה', W - 380, 1022);
  ctx.fillText('תאריך הענקה', 380, 1022);
}
