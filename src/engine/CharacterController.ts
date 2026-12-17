import { ActorRuntime, CharacterDef } from '../types/game';

interface Joint2D {
  x: number;
  y: number;
}

const INK = '#161120';

function shadeHex(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 0xff) * factor)));
  const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 0xff) * factor)));
  const b = Math.min(255, Math.max(0, Math.round((num & 0xff) * factor)));
  return `rgb(${r}, ${g}, ${b})`;
}

function solveTwoBoneIK(
  root: Joint2D,
  target: Joint2D,
  len1: number,
  len2: number,
  bendDir: 1 | -1
): Joint2D {
  const dx = target.x - root.x;
  const dy = target.y - root.y;
  const dist = Math.min(len1 + len2 - 0.5, Math.max(2, Math.hypot(dx, dy)));
  const baseAngle = Math.atan2(dy, dx);
  const cosAngle =
    (len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist);
  const clamped = Math.max(-1, Math.min(1, cosAngle));
  const bend = Math.acos(clamped) * bendDir;
  const angle = baseAngle + bend;
  return {
    x: root.x + Math.cos(angle) * len1,
    y: root.y + Math.sin(angle) * len1,
  };
}

/**
 * Draws an organic tapered 2-bone cartoon limb ("Як козаки..." volume + cel-shaded highlight/shadow)
 */
function drawSculptedLimb(
  ctx: CanvasRenderingContext2D,
  p0: Joint2D,
  p1: Joint2D,
  p2: Joint2D,
  r0: number,
  r1: number,
  r2: number,
  baseColor: string,
  shadowColor: string,
  highlightColor: string
): void {
  const perp = (a: Joint2D, b: Joint2D): Joint2D => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    return { x: -dy / len, y: dx / len };
  };

  const n0 = perp(p0, p1);
  const n1a = perp(p0, p1);
  const n1b = perp(p1, p2);
  const n1Len = Math.hypot(n1a.x + n1b.x, n1a.y + n1b.y) || 1;
  const n1 = { x: (n1a.x + n1b.x) / n1Len, y: (n1a.y + n1b.y) / n1Len };
  const n2 = perp(p1, p2);

  const l0 = { x: p0.x + n0.x * r0, y: p0.y + n0.y * r0 };
  const l1 = { x: p1.x + n1.x * r1, y: p1.y + n1.y * r1 };
  const l2 = { x: p2.x + n2.x * r2, y: p2.y + n2.y * r2 };

  const rgt2 = { x: p2.x - n2.x * r2, y: p2.y - n2.y * r2 };
  const rgt1 = { x: p1.x - n1.x * r1, y: p1.y - n1.y * r1 };
  const rgt0 = { x: p0.x - n0.x * r0, y: p0.y - n0.y * r0 };

  const grad = ctx.createLinearGradient(p0.x - 8, p0.y, p2.x + 8, p2.y);
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.48, baseColor);
  grad.addColorStop(1, shadowColor);

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(l0.x, l0.y);
  ctx.quadraticCurveTo((l0.x + l1.x) / 2, (l0.y + l1.y) / 2, l1.x, l1.y);
  ctx.quadraticCurveTo((l1.x + l2.x) / 2, (l1.y + l2.y) / 2, l2.x, l2.y);
  ctx.quadraticCurveTo(p2.x, p2.y + r2 * 0.4, rgt2.x, rgt2.y);
  ctx.quadraticCurveTo((rgt2.x + rgt1.x) / 2, (rgt2.y + rgt1.y) / 2, rgt1.x, rgt1.y);
  ctx.quadraticCurveTo((rgt1.x + rgt0.x) / 2, (rgt1.y + rgt0.y) / 2, rgt0.x, rgt0.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle joint crease line
  ctx.strokeStyle = 'rgba(20, 16, 32, 0.35)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(p1.x - n1.x * (r1 * 0.45), p1.y - n1.y * (r1 * 0.45));
  ctx.lineTo(p1.x + n1.x * (r1 * 0.25), p1.y + n1.y * (r1 * 0.25));
  ctx.stroke();
}

function drawCartoonBoot(
  ctx: CanvasRenderingContext2D,
  foot: Joint2D,
  lift: number,
  bootColor: string,
  cuffColor: string
): void {
  ctx.save();
  ctx.translate(foot.x + 3, foot.y + 1);
  ctx.rotate(lift > 0.18 ? -0.28 : 0);

  // Boot cuff
  ctx.fillStyle = cuffColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-6, -6, 10, 6, 2.5);
  ctx.fill();
  ctx.stroke();

  // Curved Kozaky boot silhouette
  const grad = ctx.createLinearGradient(-6, -3, 8, 5);
  grad.addColorStop(0, shadeHex(bootColor, 1.35));
  grad.addColorStop(1, bootColor);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.lineTo(4, -2);
  ctx.quadraticCurveTo(10, -2, 10.5, 2);
  ctx.quadraticCurveTo(10.5, 4.5, 4, 4.5);
  ctx.lineTo(-6.5, 4.5);
  ctx.quadraticCurveTo(-8, 1.5, -6, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Specular leather highlight
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.ellipse(4.5, 0.4, 3.2, 1.1, 0.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCartoonHand(
  ctx: CanvasRenderingContext2D,
  pt: Joint2D,
  skinColor: string,
  isFail: boolean
): void {
  const fill = isFail ? '#6b7280' : skinColor;
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 4.6, 3.8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Thumb bump
  ctx.beginPath();
  ctx.arc(2.2, -2.6, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawArticulatedHero(
  ctx: CanvasRenderingContext2D,
  actor: ActorRuntime,
  def: CharacterDef,
  scale: number,
  timeSec: number,
  isActive: boolean,
  isVoiceActive: boolean
): void {
  ctx.save();
  ctx.translate(actor.x, actor.y);
  ctx.scale(scale, scale);

  const isWalking = actor.anim === 'walk';
  const isTalking = actor.anim === 'talk' || (isActive && isVoiceActive);
  const isFail = actor.anim === 'fail_ko';
  const isSurprised = actor.anim === 'surprised';
  const isInteract = actor.anim === 'interact';
  const isLook = actor.anim === 'look';
  const isLaugh = actor.anim === 'laugh';
  const isBack = actor.facing === 'back';

  // Fluid Kozaky-style walk rhythm with secondary lag
  const walkPhase = timeSec * 10.8;
  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const strideLag = isWalking ? Math.sin(walkPhase - 0.85) : Math.sin(timeSec * 2.1) * 0.15;
  const liftLeft = isWalking ? Math.max(0, Math.cos(walkPhase)) : 0;
  const liftRight = isWalking ? Math.max(0, -Math.cos(walkPhase)) : 0;

  const crouchY = isInteract ? 10 : 0;
  const bobY = isWalking
    ? -Math.abs(Math.sin(walkPhase)) * 6.2
    : isSurprised
      ? -15 + Math.sin(timeSec * 22) * 3.8
      : isLaugh
        ? -Math.abs(Math.sin(timeSec * 11.5)) * 7
        : Math.sin(timeSec * 2.4) * 1.4;

  // Squash & stretch on impact
  const stretchY = isWalking
    ? 1 + Math.abs(Math.sin(walkPhase)) * 0.045
    : isInteract
      ? 0.93
      : isLaugh
        ? 1 + Math.sin(timeSec * 12) * 0.03
        : 1 + Math.sin(timeSec * 2.4) * 0.012;
  const stretchX = 2 - stretchY;

  const flip = actor.facing === 'left' ? -1 : 1;

  // Soft warm ambient ground contact shadow
  const shadowScale = isSurprised ? 0.76 : 1;
  const shadowGrad = ctx.createRadialGradient(0, 4, 2, 0, 4, 30 * shadowScale);
  shadowGrad.addColorStop(0, 'rgba(5, 8, 18, 0.65)');
  shadowGrad.addColorStop(1, 'rgba(5, 8, 18, 0)');
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(0, 4, 30 * shadowScale, 9 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Active hero underfoot highlight ring
  if (isActive) {
    ctx.strokeStyle = def.accentColor;
    ctx.lineWidth = 2.6;
    ctx.globalAlpha = 0.72 + Math.sin(timeSec * 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(0, 4, 31, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(0, bobY + crouchY);
  ctx.scale(flip * stretchX, stretchY);

  const bodyLean = isWalking
    ? 0.09
    : isInteract
      ? 0.18
      : isFail
        ? Math.sin(timeSec * 18) * 0.11
        : isLaugh
          ? -0.05
          : 0;
  ctx.rotate(bodyLean);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- SCULPTED 2-BONE LEGS ("Як козаки..." wide thighs + tapered ankles + boots) ---
  const hipL: Joint2D = { x: -6, y: -19 };
  const hipR: Joint2D = { x: 6, y: -19 };

  const footLTarget: Joint2D = {
    x: -6 + stride * 13.5,
    y: -2 - liftLeft * 8 - (isInteract ? 6 : 0),
  };
  const footRTarget: Joint2D = {
    x: 6 - stride * 13.5,
    y: -2 - liftRight * 8 - (isInteract ? 6 : 0),
  };

  const kneeL = solveTwoBoneIK(hipL, footLTarget, 11, 11, 1);
  const kneeR = solveTwoBoneIK(hipR, footRTarget, 11, 11, 1);

  const legHi = shadeHex(def.pantsColor, 1.25);
  const legSh = shadeHex(def.pantsColor, 0.68);
  const thighR = def.id === 'galya' ? 5.6 : 6.4;
  const kneeRad = def.id === 'zelia' ? 5.2 : 4.8;

  drawSculptedLimb(ctx, hipL, kneeL, footLTarget, thighR, kneeRad, 3.6, def.pantsColor, legSh, legHi);
  drawCartoonBoot(ctx, footLTarget, liftLeft, '#251a18', def.id === 'galya' ? '#9a3412' : '#475569');

  drawSculptedLimb(ctx, hipR, kneeR, footRTarget, thighR, kneeRad, 3.6, def.pantsColor, legSh, legHi);
  drawCartoonBoot(ctx, footRTarget, liftRight, '#251a18', def.id === 'galya' ? '#9a3412' : '#475569');

  // --- BACK ARM (sculpted sleeve + hand) ---
  const shoulderBack: Joint2D = { x: -12, y: -40 };
  const handBackTarget: Joint2D = isSurprised
    ? { x: -23, y: -52 }
    : isTalking
      ? { x: -19, y: -30 + Math.sin(timeSec * 12.5) * 5.5 }
      : { x: -13 - stride * 10, y: -20 - Math.abs(stride) * 3.5 };
  const elbowBack = solveTwoBoneIK(shoulderBack, handBackTarget, 11, 11, -1);

  drawSculptedLimb(
    ctx,
    shoulderBack,
    elbowBack,
    handBackTarget,
    5.4,
    4.6,
    3.6,
    def.coatColor,
    shadeHex(def.coatColor, 0.68),
    shadeHex(def.coatColor, 1.28)
  );
  drawCartoonHand(ctx, handBackTarget, def.skinColor, isFail);

  // --- SCULPTED CEL-SHADED TORSO (~27px tall — compact vs 3x giant caricature head!) ---
  const coatTrail = isWalking ? -strideLag * 4.5 - 2.5 : -strideLag * 1.4;
  const torsoGrad = ctx.createLinearGradient(-15, -45, 15, -14);
  torsoGrad.addColorStop(0, shadeHex(def.coatColor, 1.32));
  torsoGrad.addColorStop(0.55, def.coatColor);
  torsoGrad.addColorStop(1, shadeHex(def.coatColor, 0.65));

  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  if (def.id === 'galya') {
    // Festive folk skirt/jacket flare
    ctx.moveTo(-12, -43);
    ctx.quadraticCurveTo(0, -45, 12, -43);
    ctx.quadraticCurveTo(18, -28, 17, -14);
    ctx.quadraticCurveTo(0, -11, -17 + coatTrail * 0.6, -14);
    ctx.quadraticCurveTo(-17, -28, -12, -43);
  } else if (def.id === 'vynnyk') {
    // Theatrical flared rockstar coat with broad shoulders
    ctx.moveTo(-15, -43);
    ctx.quadraticCurveTo(0, -45, 15, -43);
    ctx.quadraticCurveTo(14, -27, 15, -13);
    ctx.quadraticCurveTo(0, -11, -16 + coatTrail, -13);
    ctx.quadraticCurveTo(-14, -28, -15, -43);
  } else if (def.id === 'villain') {
    // Boxy hunched bureaucrat suit
    ctx.moveTo(-14, -42);
    ctx.quadraticCurveTo(0, -45, 14, -42);
    ctx.quadraticCurveTo(16, -27, 14, -15);
    ctx.quadraticCurveTo(0, -13, -14, -15);
    ctx.quadraticCurveTo(-16, -27, -14, -42);
  } else {
    // Zelia athletic tactical hoodie/jacket
    ctx.moveTo(-14, -43);
    ctx.quadraticCurveTo(0, -45, 14, -43);
    ctx.quadraticCurveTo(13, -28, 12, -15);
    ctx.quadraticCurveTo(0, -13, -12, -15);
    ctx.quadraticCurveTo(-13, -28, -14, -43);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim highlight on top shoulder
  ctx.strokeStyle = 'rgba(255, 245, 220, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -41.5);
  ctx.quadraticCurveTo(0, -43, 10, -41);
  ctx.stroke();

  // Costume tailoring & folds
  if (!isBack) {
    if (def.id === 'vynnyk') {
      // Deep V-neck stage shirt + gold chain
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-5.5, -43);
      ctx.lineTo(5.5, -43);
      ctx.lineTo(0, -25);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -37, 4.2, 0.15, Math.PI - 0.15);
      ctx.stroke();
      // Jacket lapels
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -42);
      ctx.lineTo(-1, -27);
      ctx.moveTo(6, -42);
      ctx.lineTo(1, -27);
      ctx.stroke();
    } else if (def.id === 'zelia') {
      // Tactical fleece zipper & chest patch
      ctx.strokeStyle = '#252d19';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.lineTo(0, -15);
      ctx.stroke();
      ctx.fillStyle = '#7c8f56';
      ctx.strokeStyle = '#1e2414';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-10, -36, 6, 7, 1.5);
      ctx.fill();
      ctx.stroke();
      // Collar trim
      ctx.fillStyle = '#3f4a2a';
      ctx.beginPath();
      ctx.roundRect(-6, -44, 12, 4.5, 2);
      ctx.fill();
    } else if (def.id === 'villain') {
      // Crisp shirt collar & oversized red tie
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-5.5, -42);
      ctx.lineTo(5.5, -42);
      ctx.lineTo(0, -28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#7f1d1d';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-1.8, -41);
      ctx.lineTo(1.8, -41);
      ctx.lineTo(3, -21);
      ctx.lineTo(0, -16.5);
      ctx.lineTo(-3, -21);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (def.id === 'galya') {
      // Embroidered Ukrainian apron & vyshyvanka strip
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-7, -41, 14, 26, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -40, 4, 18);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-5, -24, 10, 3);
    }
  }

  // --- GIANT 2025 CARICATURE HEAD (~78px tall = 3x torso, painterly cel-shading!) ---
  const headTilt = isTalking
    ? Math.sin(timeSec * 14) * 0.055
    : isLook
      ? -0.09
      : isWalking
        ? Math.sin(walkPhase) * 0.035
        : isLaugh
          ? Math.sin(timeSec * 11) * 0.07
          : 0;
  const blink = Math.sin(timeSec * 1.9) > 0.96 && !isSurprised && !isFail;

  ctx.save();
  ctx.translate(0, -82);
  ctx.rotate(headTilt);

  if (isBack) {
    drawBackOfHead(ctx, def.id, def.hairColor);
  } else if (def.id === 'vynnyk') {
    drawVynnykHead(ctx, timeSec, isTalking, isSurprised, isLaugh, isFail, blink, def.skinColor);
  } else if (def.id === 'zelia') {
    drawZeliaHead(ctx, timeSec, isTalking, isSurprised, isLaugh, isFail, blink, def.skinColor);
  } else if (def.id === 'villain') {
    drawVillainHead(ctx, timeSec, isTalking, isSurprised, isLaugh, isFail, blink, def.skinColor);
  } else {
    drawGalyaHead(ctx, timeSec, isTalking, isSurprised, isLaugh, isFail, blink, def.skinColor);
  }

  if (isFail) {
    for (let i = 0; i < 3; i++) {
      const a = timeSec * 5.2 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 35, -45 + Math.sin(a) * 8, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore(); // end giant head

  // --- FRONT ARM (sculpted 2-bone + prop) ---
  const shoulderFront: Joint2D = { x: 11, y: -40 };
  const handFrontTarget: Joint2D = isInteract
    ? { x: 26, y: -23 }
    : isLook
      ? { x: 15, y: -57 }
      : isSurprised
        ? { x: 24, y: -54 }
        : isTalking
          ? { x: 21, y: -33 + Math.cos(timeSec * 13) * 6.5 }
          : { x: 12 + stride * 10, y: -20 - Math.abs(stride) * 3.5 };

  const elbowFront = solveTwoBoneIK(shoulderFront, handFrontTarget, 11, 11, 1);

  drawSculptedLimb(
    ctx,
    shoulderFront,
    elbowFront,
    handFrontTarget,
    5.4,
    4.6,
    3.6,
    def.coatColor,
    shadeHex(def.coatColor, 0.68),
    shadeHex(def.coatColor, 1.28)
  );
  drawCartoonHand(ctx, handFrontTarget, def.skinColor, isFail);

  // Handheld character signature props
  if (def.id === 'vynnyk') {
    ctx.save();
    ctx.translate(handFrontTarget.x, handFrontTarget.y);
    ctx.rotate(-0.25 + (isTalking ? Math.sin(timeSec * 12) * 0.14 : 0));
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, -11);
    ctx.stroke();
    const micGrad = ctx.createRadialGradient(7, -14, 1, 8, -13, 5);
    micGrad.addColorStop(0, '#ffffff');
    micGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = micGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(8, -13, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (def.id === 'villain') {
    ctx.save();
    ctx.translate(handFrontTarget.x, handFrontTarget.y);
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-2, -6, 10, 12, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(3, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fca5a5';
    ctx.beginPath();
    ctx.arc(2, -2, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (def.id === 'galya') {
    ctx.save();
    ctx.translate(handFrontTarget.x, handFrontTarget.y);
    ctx.rotate(0.2);
    ctx.fillStyle = '#b47b38';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-2, -13, 5.5, 16, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore(); // end lean/stretch/flip

  if (isActive) {
    ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(11, 18, 32, 0.88)';
    const w = ctx.measureText(def.name).width + 18;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -142, w, 21, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(def.name, 0, -127);
  }

  ctx.restore();
}

function drawBackOfHead(ctx: CanvasRenderingContext2D, id: string, hairColor: string): void {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  if (id === 'galya') {
    const grad = ctx.createRadialGradient(-8, -12, 4, 0, -4, 32);
    grad.addColorStop(0, '#fffbeb');
    grad.addColorStop(1, '#fde68a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -4, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-9, -12, 4.2, 0, Math.PI * 2);
    ctx.arc(9, -6, 4.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'villain') {
    const skinGrad = ctx.createRadialGradient(-8, -18, 4, 0, -2, 34);
    skinGrad.addColorStop(0, '#f8d2bc');
    skinGrad.addColorStop(1, '#c89276');
    ctx.fillStyle = skinGrad;
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b655e';
    ctx.beginPath();
    ctx.arc(0, 8, 25, 0, Math.PI);
    ctx.fill();
  } else if (id === 'vynnyk') {
    const maneGrad = ctx.createLinearGradient(0, -38, 0, 34);
    maneGrad.addColorStop(0, '#fde047');
    maneGrad.addColorStop(0.5, '#d99b32');
    maneGrad.addColorStop(1, '#8c5a14');
    ctx.fillStyle = maneGrad;
    ctx.beginPath();
    ctx.ellipse(0, -2, 32, 37, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const hGrad = ctx.createRadialGradient(-6, -16, 4, 0, -2, 32);
    hGrad.addColorStop(0, shadeHex(hairColor, 1.35));
    hGrad.addColorStop(1, hairColor);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function makeSkinGradient(
  ctx: CanvasRenderingContext2D,
  skinColor: string,
  isFail: boolean
): CanvasGradient | string {
  if (isFail) return '#7c8594';
  const g = ctx.createRadialGradient(-8, -14, 4, 0, 4, 34);
  g.addColorStop(0, shadeHex(skinColor, 1.14));
  g.addColorStop(0.65, skinColor);
  g.addColorStop(1, shadeHex(skinColor, 0.78));
  return g;
}

function drawEyeWithCatchlight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  irisColor: string,
  blink: boolean
): void {
  if (blink) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy);
    ctx.quadraticCurveTo(cx, cy + 2, cx + rx, cy);
    ctx.stroke();
    return;
  }

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const irisR = Math.min(rx, ry) * 0.68;
  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.arc(cx + 0.6, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx + 0.6, cy, irisR * 0.55, 0, Math.PI * 2);
  ctx.fill();

  // Catchlight sparkle
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 0.8, cy - 1.2, Math.max(0.9, irisR * 0.32), 0, Math.PI * 2);
  ctx.fill();
}

function drawVynnykHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isLaugh: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  const wave = Math.sin(timeSec * 3.1) * 2.2;

  // Back flowing golden lion mane
  const maneBack = ctx.createLinearGradient(-35, -30, 30, 35);
  maneBack.addColorStop(0, '#eab349');
  maneBack.addColorStop(1, '#9a6318');
  ctx.fillStyle = maneBack;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-27, -18);
  ctx.quadraticCurveTo(-46, 5, -34 + wave, 32);
  ctx.quadraticCurveTo(-20, 39, -13, 27);
  ctx.lineTo(17, 29);
  ctx.quadraticCurveTo(37 - wave * 0.5, 36, 37, 13);
  ctx.quadraticCurveTo(37, -16, 22, -31);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.fillStyle = isFail ? '#7c8594' : shadeHex(skinColor, 0.9);
  ctx.beginPath();
  ctx.ellipse(-23, 3, 4.5, 7, 0, 0, Math.PI * 2);
  ctx.ellipse(23, 3, 4.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Painterly sculpted face
  ctx.fillStyle = makeSkinGradient(ctx, skinColor, isFail);
  ctx.beginPath();
  ctx.ellipse(0, 2, 23.5, 30.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm cheek contour & rim highlight
  ctx.fillStyle = 'rgba(225, 110, 40, 0.16)';
  ctx.beginPath();
  ctx.ellipse(-13, 8, 6, 3.6, -0.25, 0, Math.PI * 2);
  ctx.ellipse(14, 8, 6, 3.6, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Groomed Kozak-rockstar golden beard & mustache
  const beardGrad = ctx.createLinearGradient(0, 5, 0, 36);
  beardGrad.addColorStop(0, '#c88c32');
  beardGrad.addColorStop(1, '#7c4c12');
  ctx.fillStyle = beardGrad;
  ctx.beginPath();
  ctx.moveTo(-21, 5);
  ctx.quadraticCurveTo(-20, 33, 0, 35);
  ctx.quadraticCurveTo(20, 33, 21, 5);
  ctx.quadraticCurveTo(14, 18, 0, 17);
  ctx.quadraticCurveTo(-14, 18, -21, 5);
  ctx.closePath();
  ctx.fill();

  // Layered flowing golden bangs
  const bangsGrad = ctx.createLinearGradient(0, -42, 0, -4);
  bangsGrad.addColorStop(0, '#fde047');
  bangsGrad.addColorStop(0.6, '#eab44c');
  bangsGrad.addColorStop(1, '#b87a1c');
  ctx.fillStyle = bangsGrad;
  ctx.beginPath();
  ctx.moveTo(-29, -4);
  ctx.quadraticCurveTo(-31, -40, -3, -41);
  ctx.quadraticCurveTo(28, -41, 30, -9);
  ctx.quadraticCurveTo(10, -25, 0, -17);
  ctx.quadraticCurveTo(-15, -24, -29, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy hair highlight ribbons
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.72)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-17, -31);
  ctx.quadraticCurveTo(-4, -36, 15, -29);
  ctx.stroke();

  // Expressive rockstar brows
  const browLift = isSurprised || isLaugh ? -3 : 0;
  ctx.strokeStyle = '#784e18';
  ctx.lineWidth = 2.9;
  ctx.beginPath();
  ctx.moveTo(-15, -11 + browLift);
  ctx.quadraticCurveTo(-8, -17 + browLift, -2, -11 + browLift);
  ctx.moveTo(4, -11 + browLift);
  ctx.quadraticCurveTo(10, -17 + browLift, 17, -11 + browLift);
  ctx.stroke();

  drawEyeWithCatchlight(ctx, -8, -4, 5, isSurprised ? 5.2 : 3.8, '#15803d', blink);
  drawEyeWithCatchlight(ctx, 9.5, -4, 5, isSurprised ? 5.2 : 3.8, '#15803d', blink);

  // Sculpted nose with bridge highlight
  ctx.strokeStyle = '#9a603b';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(1, -5);
  ctx.lineTo(3.2, 5);
  ctx.lineTo(-1, 6.2);
  ctx.stroke();

  // Dazzling smile or expressive open singing mouth
  ctx.strokeStyle = '#3f1d14';
  ctx.lineWidth = 1.9;
  if (isTalking || isLaugh) {
    const h = 3.2 + Math.abs(Math.sin(timeSec * 19)) * 6;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(1, 16, 9, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Upper teeth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-5, 16 - h + 0.5, 12, 2.3);
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-10, 13);
    ctx.quadraticCurveTo(1, 15, 12, 12);
    ctx.quadraticCurveTo(1, 25, -10, 13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawZeliaHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isLaugh: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Ears with inner shading
  ctx.fillStyle = isFail ? '#7c8594' : shadeHex(skinColor, 0.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-25.5, 0, 5.2, 8.8, 0, 0, Math.PI * 2);
  ctx.ellipse(25.5, 0, 5.2, 8.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Strong sculpted jaw caricature shape
  ctx.fillStyle = makeSkinGradient(ctx, skinColor, isFail);
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(0, -36, 24, -18);
  ctx.lineTo(24.5, 9);
  ctx.quadraticCurveTo(21, 31, 0, 33);
  ctx.quadraticCurveTo(-21, 31, -24.5, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Textured beard stubble + goatee shadow
  const stubbleGrad = ctx.createLinearGradient(0, 5, 0, 33);
  stubbleGrad.addColorStop(0, 'rgba(30, 22, 18, 0.32)');
  stubbleGrad.addColorStop(1, 'rgba(20, 14, 12, 0.56)');
  ctx.fillStyle = stubbleGrad;
  ctx.beginPath();
  ctx.moveTo(-23.5, 5);
  ctx.lineTo(-22.5, 11);
  ctx.quadraticCurveTo(-18, 31, 0, 32);
  ctx.quadraticCurveTo(18, 31, 22.5, 11);
  ctx.lineTo(23.5, 5);
  ctx.quadraticCurveTo(13, 13, 0, 12);
  ctx.quadraticCurveTo(-13, 13, -23.5, 5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(1, 11.5, 11, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Dark cropped hair with cel-shaded highlight
  const hairGrad = ctx.createLinearGradient(-20, -38, 20, -10);
  hairGrad.addColorStop(0, '#3a2d27');
  hairGrad.addColorStop(1, '#1a1412');
  ctx.fillStyle = hairGrad;
  ctx.beginPath();
  ctx.moveTo(-25.5, -8);
  ctx.quadraticCurveTo(-27, -35, -8, -38);
  ctx.quadraticCurveTo(8, -40, 23, -30);
  ctx.quadraticCurveTo(27.5, -20, 24.5, -8);
  ctx.quadraticCurveTo(10, -21, -3, -19);
  ctx.quadraticCurveTo(-16, -20, -25.5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Expression lines + thick signature eyebrows
  ctx.strokeStyle = '#9c6b4d';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-11, -18);
  ctx.quadraticCurveTo(0, -21, 11, -18);
  ctx.stroke();

  const browOffset = isSurprised ? -3 : isLaugh ? -2 : 0;
  ctx.strokeStyle = '#150f0d';
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(-17, -11 + browOffset);
  ctx.quadraticCurveTo(-9, -15 + browOffset, -2, -10 + browOffset);
  ctx.moveTo(4, -10 + browOffset);
  ctx.quadraticCurveTo(11, -16 + browOffset, 18, -12 + browOffset);
  ctx.stroke();

  drawEyeWithCatchlight(ctx, -9, -4, 5, isSurprised ? 5.2 : 3.8, '#3f2a1d', blink);
  drawEyeWithCatchlight(ctx, 10, -4, 5, isSurprised ? 5.2 : 3.8, '#3f2a1d', blink);

  // Prominent straight nose
  ctx.strokeStyle = '#9e6c4a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(3.5, 6);
  ctx.lineTo(-2, 7.6);
  ctx.stroke();

  // Wry smirk / lively animated lip-sync
  if (isTalking || isLaugh) {
    const h = 2.8 + Math.abs(Math.sin(timeSec * 19)) * 5.2;
    ctx.fillStyle = '#3f1212';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(1, 16.5, 7.5, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-4, 16.5 - h + 0.5, 10, 2);
  } else {
    ctx.strokeStyle = '#3f1914';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-7, 16);
    ctx.quadraticCurveTo(3, 19.5, 13.5, 13);
    ctx.stroke();
  }
}

function drawVillainHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isLaugh: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Ears
  ctx.fillStyle = isFail ? '#7c8594' : shadeHex(skinColor, 0.9);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(-28.5, 0, 5.8, 9.2, 0, 0, Math.PI * 2);
  ctx.ellipse(28.5, 0, 5.8, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glossy bald dome + puffy cheeks with 3D radial shading
  ctx.fillStyle = makeSkinGradient(ctx, skinColor, isFail);
  ctx.beginPath();
  ctx.moveTo(-24, -15);
  ctx.quadraticCurveTo(-24, -41, 0, -41);
  ctx.quadraticCurveTo(24, -41, 24, -15);
  ctx.quadraticCurveTo(32, 9, 22.5, 26);
  ctx.quadraticCurveTo(0, 35, -22.5, 26);
  ctx.quadraticCurveTo(-32, 9, -24, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bald dome glossy sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.beginPath();
  ctx.ellipse(-6, -28, 10, 4.8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sparse temple hair tufts
  ctx.fillStyle = '#736c62';
  ctx.beginPath();
  ctx.ellipse(-24.5, -10, 4.8, 9.5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(24.5, -10, 4.8, 9.5, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Deep grumpy "11" crease & puffy nasolabial folds
  ctx.strokeStyle = '#8f6045';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.lineTo(-2, -9);
  ctx.moveTo(3, -16);
  ctx.lineTo(3, -9);
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-19, 13, -13, 20);
  ctx.moveTo(13, 2);
  ctx.quadraticCurveTo(20, 13, 14, 20);
  ctx.stroke();

  // Heavy suspicious angled eyebrows
  const angryDrop = isSurprised ? -4 : 0;
  ctx.strokeStyle = '#4a433d';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-17, -14 + angryDrop);
  ctx.lineTo(-4, -9);
  ctx.moveTo(17, -14 + angryDrop);
  ctx.lineTo(4, -9);
  ctx.stroke();

  drawEyeWithCatchlight(ctx, -9, -5, 5, isSurprised ? 4.8 : 2.5, '#64748b', blink);
  drawEyeWithCatchlight(ctx, 10, -5, 5, isSurprised ? 4.8 : 2.5, '#64748b', blink);

  // Pointed nose
  ctx.strokeStyle = '#9a6d52';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(5.5, 5);
  ctx.lineTo(-1, 7.2);
  ctx.stroke();

  // Sour pinched frown / talking
  if (isTalking || isLaugh) {
    const h = 2.5 + Math.abs(Math.sin(timeSec * 19)) * 4.5;
    ctx.fillStyle = '#3f1212';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(1, 16.5, 6.8, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#5c2620';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-9, 17);
    ctx.quadraticCurveTo(1, 12, 11, 17);
    ctx.stroke();
  }
}

function drawGalyaHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isLaugh: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Traditional Ukrainian floral kerchief (хустка) with cel-shaded folds
  const scarfGrad = ctx.createLinearGradient(-28, -32, 24, 28);
  scarfGrad.addColorStop(0, '#fffbeb');
  scarfGrad.addColorStop(0.7, '#fef3c7');
  scarfGrad.addColorStop(1, '#f5d061');
  ctx.fillStyle = scarfGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, -6, 31, Math.PI * 0.82, Math.PI * 2.18);
  ctx.lineTo(21, 29);
  ctx.quadraticCurveTo(0, 32, -21, 29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Folk floral prints on kerchief
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(-21, -14, 3.8, 0, Math.PI * 2);
  ctx.arc(21, -12, 3.8, 0, Math.PI * 2);
  ctx.arc(0, -31, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(-14, -24, 2.7, 0, Math.PI * 2);
  ctx.arc(15, -23, 2.7, 0, Math.PI * 2);
  ctx.fill();

  // Painterly rosy face
  ctx.fillStyle = makeSkinGradient(ctx, skinColor, isFail);
  ctx.beginPath();
  ctx.ellipse(0, 1, 21.5, 23.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Silver parted bangs under kerchief
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(-19.5, -9);
  ctx.quadraticCurveTo(-8, -22, 0, -14);
  ctx.quadraticCurveTo(8, -22, 19.5, -9);
  ctx.quadraticCurveTo(8, -16, -19.5, -9);
  ctx.fill();

  // Rosy warm cheeks
  ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
  ctx.beginPath();
  ctx.arc(-11.5, 7, 4.8, 0, Math.PI * 2);
  ctx.arc(12.5, 7, 4.8, 0, Math.PI * 2);
  ctx.fill();

  drawEyeWithCatchlight(ctx, -7.5, -3, 4.2, isSurprised ? 4.8 : 3.7, '#2563eb', blink);
  drawEyeWithCatchlight(ctx, 8.5, -3, 4.2, isSurprised ? 4.8 : 3.7, '#2563eb', blink);

  // Cute round nose
  ctx.strokeStyle = '#9e6c4a';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.arc(1, 3, 2.8, -0.3, Math.PI + 0.3);
  ctx.stroke();

  if (isTalking || isLaugh) {
    const h = 2.8 + Math.abs(Math.sin(timeSec * 18)) * 5.2;
    ctx.fillStyle = '#450a0a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(1, 12, 6.4, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeStyle = '#6b231d';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(1, 9, 6.8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
}

export function drawShopkeeperLiuda(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  hasGivenBattery: boolean
): void {
  ctx.save();
  ctx.translate(x, y);

  const bob = Math.sin(timeSec * 2.4) * 1.6;
  ctx.translate(0, bob);

  // Cel-shaded teal cardigan torso
  const torsoG = ctx.createLinearGradient(-22, -48, 22, 0);
  torsoG.addColorStop(0, '#14b8a6');
  torsoG.addColorStop(1, '#0f5c56');
  ctx.fillStyle = torsoG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-22, -48, 44, 48, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(-13, -44, 26, 40, 4);
  ctx.fill();

  ctx.save();
  ctx.translate(0, -80);

  // Curled auburn hair with volume
  const hairG = ctx.createRadialGradient(0, -16, 4, 0, -6, 30);
  hairG.addColorStop(0, '#ea580c');
  hairG.addColorStop(1, '#7c2d12');
  ctx.fillStyle = hairG;
  ctx.beginPath();
  ctx.arc(-18, -6, 15, 0, Math.PI * 2);
  ctx.arc(18, -6, 15, 0, Math.PI * 2);
  ctx.arc(0, -18, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = makeSkinGradient(ctx, '#f5cbb0', false);
  ctx.beginPath();
  ctx.ellipse(0, 0, 21.5, 24.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(-16, -32, 32, 13, 6);
  ctx.fill();
  ctx.stroke();

  const blink = Math.sin(timeSec * 1.7) > 0.96;
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.quadraticCurveTo(-8, -15, -3, -10);
  ctx.moveTo(4, -9);
  ctx.lineTo(14, -12);
  ctx.stroke();

  drawEyeWithCatchlight(ctx, -8, -3, 3.8, 3.6, '#15803d', blink);
  drawEyeWithCatchlight(ctx, 9, -3, 3.8, 3.6, '#15803d', blink);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 9, 6.5, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();

  const wave = hasGivenBattery ? 0.1 : Math.sin(timeSec * 3.5) * 0.18;
  ctx.save();
  ctx.translate(28, -42);
  ctx.rotate(wave);
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(6, -26);
  ctx.stroke();
  ctx.fillStyle = '#d97706';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-2, -46, 16, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawGuardPigeon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const peck = Math.sin(timeSec * 4.5) > 0.7 ? 4 : 0;

  const bodyG = ctx.createRadialGradient(-3, -4, 2, 0, 0, 16);
  bodyG.addColorStop(0, '#cbd5e1');
  bodyG.addColorStop(1, '#64748b');
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 11.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.ellipse(-2, -2 + Math.sin(timeSec * 7) * 2.4, 10.5, 6.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(10.5, -10.5 + peck, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(17, -11.5 + peck);
  ctx.lineTo(25, -8 + peck);
  ctx.lineTo(17, -6 + peck);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(12.5, -11 + peck, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawCatMurczyk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  hasEaten: boolean
): void {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(8, 12, 24, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 18, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tailWag = Math.sin(timeSec * (hasEaten ? 5.5 : 2.5)) * 7;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.quadraticCurveTo(-24, -18 + tailWag, -20, -30 + tailWag * 0.6);
  ctx.stroke();
  ctx.strokeStyle = '#e29542';
  ctx.lineWidth = 4.4;
  ctx.stroke();

  const catG = ctx.createRadialGradient(2, -14, 2, 0, -10, 16);
  catG.addColorStop(0, '#f5b461');
  catG.addColorStop(1, '#c26e22');
  ctx.fillStyle = catG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.ellipse(0, -10, 14.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(8, -22, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2, -29);
  ctx.lineTo(5, -38);
  ctx.lineTo(9, -30);
  ctx.moveTo(10, -30);
  ctx.lineTo(14, -38);
  ctx.lineTo(16, -28);
  ctx.fill();
  ctx.stroke();

  const blink = Math.sin(timeSec * 1.4) > 0.94;
  if (!blink) {
    ctx.fillStyle = '#9ef05b';
    ctx.beginPath();
    ctx.arc(5, -23, 2.2, 0, Math.PI * 2);
    ctx.arc(11.5, -23, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4.5, -24.5, 1, 3);
    ctx.fillRect(11, -24.5, 1, 3);
  }

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(-18, 2, 9.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawPhilosopherFrog(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number
): void {
  ctx.save();
  ctx.translate(x, y);
  const throat = 2 + Math.abs(Math.sin(timeSec * 2.6)) * 4;

  ctx.fillStyle = '#14532d';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const frogG = ctx.createRadialGradient(-4, -10, 3, 0, -6, 20);
  frogG.addColorStop(0, '#4ade80');
  frogG.addColorStop(1, '#15803d');
  ctx.fillStyle = frogG;
  ctx.beginPath();
  ctx.ellipse(0, -6, 18.5, 13.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#bbf7d0';
  ctx.beginPath();
  ctx.ellipse(3, -1, 10, 5 + throat * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(-7, -18, 7.2, 0, Math.PI * 2);
  ctx.arc(8, -18, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-7, -18, 4.4, 0, Math.PI * 2);
  ctx.arc(8, -18, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-10, -19, 6, 2);
  ctx.fillRect(5, -19, 6, 2);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(8, -18, 6.4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawGuardPetro(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  isAsleep: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  const snoreBob = isAsleep ? Math.sin(timeSec * 2) * 3 : Math.sin(timeSec * 2.5) * 1.4;
  ctx.translate(0, snoreBob);

  const torsoG = ctx.createLinearGradient(-24, -46, 24, 0);
  torsoG.addColorStop(0, '#2563eb');
  torsoG.addColorStop(1, '#1e3a8a');
  ctx.fillStyle = torsoG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-24, -46, 48, 46, 10);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(0, -76);
  ctx.rotate(isAsleep ? 0.14 : Math.sin(timeSec * 1.4) * 0.04);

  ctx.fillStyle = makeSkinGradient(ctx, '#eabba1', false);
  ctx.beginPath();
  ctx.ellipse(0, 0, 23.5, 25.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.roundRect(-22, -32, 44, 15, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-19, -19, 38, 4);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(-5, -4);
  ctx.moveTo(5, -4);
  ctx.lineTo(14, -5);
  ctx.stroke();

  // Giant Kozak walrus mustache
  const mustG = ctx.createLinearGradient(0, 3, 0, 14);
  mustG.addColorStop(0, '#cbd5e1');
  mustG.addColorStop(1, '#64748b');
  ctx.fillStyle = mustG;
  ctx.beginPath();
  ctx.ellipse(-7.5, 8, 10.5, 5.8, -0.15, 0, Math.PI * 2);
  ctx.ellipse(7.5, 8, 10.5, 5.8, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (isAsleep) {
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 15px system-ui';
    const zOff = (timeSec * 18) % 24;
    ctx.globalAlpha = 1 - zOff / 24;
    ctx.fillText('Zzz', 18, -22 - zOff);
    ctx.globalAlpha = 1;
  }

  ctx.restore();
  ctx.restore();
}

export function drawRobotTurnstile(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number,
  passed: boolean
): void {
  ctx.save();
  ctx.translate(x, y);

  const glow = 0.55 + Math.sin(timeSec * 6) * 0.35;
  ctx.fillStyle = passed ? `rgba(52, 211, 153, ${glow})` : `rgba(239, 68, 68, ${glow})`;
  ctx.beginPath();
  ctx.arc(-55, -24, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = passed ? '#10b981' : '#ef4444';
  ctx.beginPath();
  ctx.arc(-55, -24, 7, 0, Math.PI * 2);
  ctx.fill();

  if (!passed) {
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + Math.sin(timeSec * 10) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -24);
    ctx.lineTo(55, -24);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawDronePigeons(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  timeSec: number
): void {
  for (let i = 0; i < 3; i++) {
    const px = x + Math.cos(timeSec * 2.2 + i * 2.1) * 58;
    const py = y + Math.sin(timeSec * 3.1 + i * 1.9) * 26;
    drawGuardPigeon(ctx, px, py, timeSec + i);
  }
}
