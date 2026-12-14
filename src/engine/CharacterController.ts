import { ActorRuntime, CharacterDef } from '../types/game';

interface Joint2D {
  x: number;
  y: number;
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

  // Phase for natural 2-stride walk cycle
  const walkPhase = timeSec * 10.5;
  const stride = isWalking ? Math.sin(walkPhase) : 0;
  const liftLeft = isWalking ? Math.max(0, Math.cos(walkPhase)) : 0;
  const liftRight = isWalking ? Math.max(0, -Math.cos(walkPhase)) : 0;

  // Crouch on interact, energetic hop on walk/laugh/surprise
  const crouchY = isInteract ? 9 : 0;
  const bobY = isWalking
    ? -Math.abs(Math.sin(walkPhase)) * 5.2
    : isSurprised
      ? -14 + Math.sin(timeSec * 22) * 3.5
      : isLaugh
        ? -Math.abs(Math.sin(timeSec * 11)) * 6
        : Math.sin(timeSec * 2.2) * 1.3;

  // Squash & stretch on step impact
  const stretchY = isWalking ? 1 + Math.abs(Math.sin(walkPhase)) * 0.035 : isInteract ? 0.94 : 1;
  const stretchX = 2 - stretchY;

  const flip = actor.facing === 'left' ? -1 : 1;

  // Soft ground shadow (shrinks slightly when jumping)
  const shadowScale = isSurprised ? 0.8 : 1;
  ctx.fillStyle = 'rgba(6, 10, 20, 0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 25 * shadowScale, 7.5 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Active hero underfoot selection glow
  if (isActive) {
    ctx.strokeStyle = def.accentColor;
    ctx.lineWidth = 2.4;
    ctx.globalAlpha = 0.68 + Math.sin(timeSec * 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(0, 4, 30, 9.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  ctx.save();
  ctx.translate(0, bobY + crouchY);
  ctx.scale(flip * stretchX, stretchY);

  // Realistic forward torso lean during walking or reaching
  const bodyLean = isWalking ? 0.08 : isInteract ? 0.16 : isFail ? Math.sin(timeSec * 18) * 0.1 : 0;
  ctx.rotate(bodyLean);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- ARTICULATED 2-BONE LEGS (Hip -> Knee -> Ankle -> Foot) ---
  const hipL: Joint2D = { x: -5, y: -18 };
  const hipR: Joint2D = { x: 5, y: -18 };

  const footLTarget: Joint2D = {
    x: -5 + stride * 12,
    y: -1 - liftLeft * 7 - (isInteract ? 6 : 0),
  };
  const footRTarget: Joint2D = {
    x: 5 - stride * 12,
    y: -1 - liftRight * 7 - (isInteract ? 6 : 0),
  };

  const kneeL = solveTwoBoneIK(hipL, footLTarget, 10.5, 10.5, 1);
  const kneeR = solveTwoBoneIK(hipR, footRTarget, 10.5, 10.5, 1);

  const drawLeg = (hip: Joint2D, knee: Joint2D, foot: Joint2D, lift: number) => {
    ctx.strokeStyle = '#101520';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(hip.x, hip.y);
    ctx.lineTo(knee.x, knee.y);
    ctx.lineTo(foot.x, foot.y);
    ctx.stroke();

    ctx.strokeStyle = def.pantsColor;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Articulated shoe with heel-toe angle
    ctx.save();
    ctx.translate(foot.x + 2, foot.y + 1);
    ctx.rotate(lift > 0.2 ? -0.25 : 0);
    ctx.fillStyle = '#151822';
    ctx.strokeStyle = '#090c14';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // Back leg first
  drawLeg(hipL, kneeL, footLTarget, liftLeft);
  drawLeg(hipR, kneeR, footRTarget, liftRight);

  // --- BACK ARM (2-bone shoulder -> elbow -> hand) ---
  const shoulderBack: Joint2D = { x: -10, y: -38 };
  const handBackTarget: Joint2D = isSurprised
    ? { x: -20, y: -50 }
    : isTalking
      ? { x: -17, y: -29 + Math.sin(timeSec * 12) * 5 }
      : { x: -11 - stride * 9, y: -20 - Math.abs(stride) * 3 };
  const elbowBack = solveTwoBoneIK(shoulderBack, handBackTarget, 10, 10, -1);

  ctx.strokeStyle = '#101520';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(shoulderBack.x, shoulderBack.y);
  ctx.lineTo(elbowBack.x, elbowBack.y);
  ctx.lineTo(handBackTarget.x, handBackTarget.y);
  ctx.stroke();
  ctx.strokeStyle = def.coatColor;
  ctx.lineWidth = 4.4;
  ctx.stroke();
  ctx.fillStyle = isFail ? '#4b5563' : def.skinColor;
  ctx.beginPath();
  ctx.arc(handBackTarget.x, handBackTarget.y, 3.4, 0, Math.PI * 2);
  ctx.fill();

  // --- COMPACT TORSO (~24px tall — 1/3 of giant caricature head!) ---
  const coatTrail = isWalking ? -stride * 2.5 - 2 : 0;
  ctx.fillStyle = def.coatColor;
  ctx.strokeStyle = '#101520';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (def.id === 'galya') {
    ctx.moveTo(-11, -40);
    ctx.lineTo(11, -40);
    ctx.lineTo(15, -15);
    ctx.lineTo(-15 + coatTrail * 0.5, -15);
    ctx.closePath();
  } else if (def.id === 'vynnyk') {
    ctx.moveTo(-11, -40);
    ctx.lineTo(11, -40);
    ctx.lineTo(13, -14);
    ctx.lineTo(-14 + coatTrail, -14);
    ctx.closePath();
  } else if (def.id === 'villain') {
    ctx.roundRect(-13, -40, 26, 25, 6);
  } else {
    ctx.roundRect(-11, -40, 22, 25, 6);
  }
  ctx.fill();
  ctx.stroke();

  // Costume details (hidden when facing back)
  if (!isBack) {
    if (def.id === 'vynnyk') {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(-4, -40);
      ctx.lineTo(4, -40);
      ctx.lineTo(0, -25);
      ctx.closePath();
      ctx.fill();
    } else if (def.id === 'zelia') {
      ctx.strokeStyle = '#2b341e';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -39);
      ctx.lineTo(0, -16);
      ctx.stroke();
      ctx.fillStyle = '#70824d';
      ctx.fillRect(-9, -35, 4, 6);
    } else if (def.id === 'villain') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(-4, -40);
      ctx.lineTo(4, -40);
      ctx.lineTo(0, -28);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-1.5, -39);
      ctx.lineTo(1.5, -39);
      ctx.lineTo(2.4, -22);
      ctx.lineTo(0, -18);
      ctx.lineTo(-2.4, -22);
      ctx.closePath();
      ctx.fill();
    } else if (def.id === 'galya') {
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-5, -39, 10, 23);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -39, 4, 15);
    }
  }

  // --- GIANT CARICATURE HEAD (~74px tall = 3x torso!) ---
  const headTilt = isTalking
    ? Math.sin(timeSec * 14) * 0.05
    : isLook
      ? -0.09
      : isWalking
        ? Math.sin(walkPhase) * 0.03
        : 0;
  const blink = Math.sin(timeSec * 1.9) > 0.96 && !isSurprised && !isFail;

  ctx.save();
  ctx.translate(0, -79);
  ctx.rotate(headTilt);

  if (isBack) {
    drawBackOfHead(ctx, def.id, def.hairColor);
  } else if (def.id === 'vynnyk') {
    drawVynnykHead(ctx, timeSec, isTalking, isSurprised, isFail, blink, def.skinColor);
  } else if (def.id === 'zelia') {
    drawZeliaHead(ctx, timeSec, isTalking, isSurprised, isFail, blink, def.skinColor);
  } else if (def.id === 'villain') {
    drawVillainHead(ctx, timeSec, isTalking, isSurprised, isFail, blink, def.skinColor);
  } else {
    drawGalyaHead(ctx, timeSec, isTalking, isSurprised, isFail, blink, def.skinColor);
  }

  if (isFail) {
    for (let i = 0; i < 3; i++) {
      const a = timeSec * 5 + (i * Math.PI * 2) / 3;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 34, -44 + Math.sin(a) * 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end giant head

  // --- FRONT ARM (2-bone shoulder -> elbow -> hand + prop) ---
  const shoulderFront: Joint2D = { x: 10, y: -38 };
  const handFrontTarget: Joint2D = isInteract
    ? { x: 24, y: -22 }
    : isLook
      ? { x: 14, y: -56 }
      : isSurprised
        ? { x: 22, y: -52 }
        : isTalking
          ? { x: 19, y: -32 + Math.cos(timeSec * 13) * 6 }
          : { x: 11 + stride * 9, y: -20 - Math.abs(stride) * 3 };

  const elbowFront = solveTwoBoneIK(shoulderFront, handFrontTarget, 10, 10, 1);

  ctx.strokeStyle = '#101520';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(shoulderFront.x, shoulderFront.y);
  ctx.lineTo(elbowFront.x, elbowFront.y);
  ctx.lineTo(handFrontTarget.x, handFrontTarget.y);
  ctx.stroke();
  ctx.strokeStyle = def.coatColor;
  ctx.lineWidth = 4.4;
  ctx.stroke();
  ctx.fillStyle = isFail ? '#4b5563' : def.skinColor;
  ctx.beginPath();
  ctx.arc(handFrontTarget.x, handFrontTarget.y, 3.4, 0, Math.PI * 2);
  ctx.fill();

  // Handheld character props
  if (def.id === 'vynnyk') {
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(handFrontTarget.x, handFrontTarget.y);
    ctx.lineTo(handFrontTarget.x + 6, handFrontTarget.y - 9);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(handFrontTarget.x + 7, handFrontTarget.y - 11, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (def.id === 'villain') {
    ctx.fillStyle = '#475569';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.3;
    ctx.fillRect(handFrontTarget.x - 1, handFrontTarget.y - 4, 8, 10);
    ctx.strokeRect(handFrontTarget.x - 1, handFrontTarget.y - 4, 8, 10);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(handFrontTarget.x + 3, handFrontTarget.y - 1, 2.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (def.id === 'galya') {
    ctx.fillStyle = '#b47b38';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.2;
    ctx.fillRect(handFrontTarget.x - 1, handFrontTarget.y - 10, 4.5, 14);
    ctx.strokeRect(handFrontTarget.x - 1, handFrontTarget.y - 10, 4.5, 14);
  }

  ctx.restore(); // end lean/stretch/flip

  if (isActive) {
    ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(11, 18, 32, 0.86)';
    const w = ctx.measureText(def.name).width + 16;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -138, w, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(def.name, 0, -124);
  }

  ctx.restore();
}

function drawBackOfHead(ctx: CanvasRenderingContext2D, id: string, hairColor: string): void {
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 2.5;
  if (id === 'galya') {
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(0, -4, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-8, -12, 4, 0, Math.PI * 2);
    ctx.arc(9, -6, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'villain') {
    ctx.fillStyle = '#eabba1';
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 33, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b655e';
    ctx.beginPath();
    ctx.arc(0, 8, 25, 0, Math.PI);
    ctx.fill();
  } else if (id === 'vynnyk') {
    ctx.fillStyle = '#dba03c';
    ctx.beginPath();
    ctx.ellipse(0, -2, 30, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = hairColor;
    ctx.beginPath();
    ctx.ellipse(0, -2, 26, 32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawVynnykHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Sweeping layered golden-blond mane
  ctx.fillStyle = '#c98e2b';
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, -18);
  ctx.quadraticCurveTo(-43, 4, -33, 30);
  ctx.quadraticCurveTo(-20, 37, -13, 25);
  ctx.lineTo(16, 27);
  ctx.quadraticCurveTo(35, 34, 36, 12);
  ctx.quadraticCurveTo(36, -16, 22, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Face with sculpted cheek contour
  ctx.fillStyle = isFail ? '#6b7280' : skinColor;
  ctx.beginPath();
  ctx.ellipse(0, 2, 23, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheekbone blush/shadow
  ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
  ctx.beginPath();
  ctx.ellipse(-13, 7, 5.5, 3.5, -0.3, 0, Math.PI * 2);
  ctx.ellipse(14, 7, 5.5, 3.5, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Groomed golden-amber beard & mustache
  ctx.fillStyle = '#b47b2c';
  ctx.beginPath();
  ctx.moveTo(-21, 5);
  ctx.quadraticCurveTo(-20, 32, 0, 34);
  ctx.quadraticCurveTo(20, 32, 21, 5);
  ctx.quadraticCurveTo(14, 18, 0, 18);
  ctx.quadraticCurveTo(-14, 18, -21, 5);
  ctx.closePath();
  ctx.fill();

  // Center-parted rockstar bangs
  ctx.fillStyle = '#eab44c';
  ctx.beginPath();
  ctx.moveTo(-28, -5);
  ctx.quadraticCurveTo(-30, -39, -3, -40);
  ctx.quadraticCurveTo(27, -40, 29, -10);
  ctx.quadraticCurveTo(10, -25, 0, -18);
  ctx.quadraticCurveTo(-15, -24, -28, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight streaks
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-16, -31);
  ctx.quadraticCurveTo(-4, -35, 13, -29);
  ctx.stroke();

  // Brows & sparkling green eyes
  ctx.strokeStyle = '#784e18';
  ctx.lineWidth = 2.7;
  ctx.beginPath();
  ctx.moveTo(-14, -11);
  ctx.quadraticCurveTo(-8, -16, -2, -11);
  ctx.moveTo(4, -11);
  ctx.quadraticCurveTo(10, -16, 16, -11);
  ctx.stroke();

  if (blink) {
    ctx.strokeStyle = '#111622';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-12, -4);
    ctx.lineTo(-4, -4);
    ctx.moveTo(5, -4);
    ctx.lineTo(13, -4);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-8, -4, 4.8, isSurprised ? 5.2 : 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(9, -4, 4.8, isSurprised ? 5.2 : 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(-7.5, -4, 2.3, 0, Math.PI * 2);
    ctx.arc(9.5, -4, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-7.5, -4, 1.2, 0, Math.PI * 2);
    ctx.arc(9.5, -4, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose
  ctx.strokeStyle = '#a86f49';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1, -5);
  ctx.lineTo(3, 5);
  ctx.lineTo(-1, 6);
  ctx.stroke();

  // Dazzling smile / lip-sync
  ctx.strokeStyle = '#3f1d14';
  ctx.lineWidth = 1.8;
  if (isTalking) {
    const h = 3 + Math.abs(Math.sin(timeSec * 19)) * 6;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(1, 16, 8.5, h, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Ears
  ctx.fillStyle = isFail ? '#6b7280' : skinColor;
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-25, 0, 5, 8.5, 0, 0, Math.PI * 2);
  ctx.ellipse(25, 0, 5, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Strong jaw caricature shape
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(0, -35, 24, -18);
  ctx.lineTo(24, 9);
  ctx.quadraticCurveTo(21, 30, 0, 32);
  ctx.quadraticCurveTo(-21, 30, -24, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Full short dark beard & mustache stubble
  ctx.fillStyle = 'rgba(28, 22, 20, 0.42)';
  ctx.beginPath();
  ctx.moveTo(-23, 5);
  ctx.lineTo(-22, 11);
  ctx.quadraticCurveTo(-18, 30, 0, 31);
  ctx.quadraticCurveTo(18, 30, 22, 11);
  ctx.lineTo(23, 5);
  ctx.quadraticCurveTo(13, 13, 0, 12);
  ctx.quadraticCurveTo(-13, 13, -23, 5);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(1, 11.5, 10.5, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cropped dark brown hair with front wave
  ctx.fillStyle = '#241c19';
  ctx.beginPath();
  ctx.moveTo(-25, -8);
  ctx.quadraticCurveTo(-27, -34, -8, -37);
  ctx.quadraticCurveTo(7, -39, 22, -30);
  ctx.quadraticCurveTo(27, -20, 24, -8);
  ctx.quadraticCurveTo(10, -21, -3, -19);
  ctx.quadraticCurveTo(-16, -20, -25, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forehead expression lines & thick signature eyebrows
  ctx.strokeStyle = '#9c6b4d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-11, -18);
  ctx.quadraticCurveTo(0, -21, 11, -18);
  ctx.stroke();

  ctx.strokeStyle = '#150f0d';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(-17, -11);
  ctx.quadraticCurveTo(-9, -15, -2, -10);
  ctx.moveTo(4, -10);
  ctx.quadraticCurveTo(11, -16, 18, -12);
  ctx.stroke();

  if (blink) {
    ctx.strokeStyle = '#111622';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-5, -4);
    ctx.moveTo(6, -4);
    ctx.lineTo(15, -4);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-9, -4, 4.8, isSurprised ? 5.2 : 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -4, 4.8, isSurprised ? 5.2 : 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#291d16';
    ctx.beginPath();
    ctx.arc(-8.5, -4, 2.3, 0, Math.PI * 2);
    ctx.arc(10.5, -4, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Prominent straight nose
  ctx.strokeStyle = '#9e6c4a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(3, 6);
  ctx.lineTo(-2, 7.5);
  ctx.stroke();

  // Wry half-smirk / lip-sync
  if (isTalking) {
    const h = 2.5 + Math.abs(Math.sin(timeSec * 19)) * 5.2;
    ctx.fillStyle = '#3f1212';
    ctx.beginPath();
    ctx.ellipse(1, 16.5, 7.2, h, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3f1914';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-7, 16);
    ctx.quadraticCurveTo(3, 19, 13, 13);
    ctx.stroke();
  }
}

function drawVillainHead(
  ctx: CanvasRenderingContext2D,
  timeSec: number,
  isTalking: boolean,
  isSurprised: boolean,
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  // Ears
  ctx.fillStyle = isFail ? '#6b7280' : skinColor;
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(-28, 0, 5.5, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(28, 0, 5.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // High glossy bald dome + puffy round cheekbones
  ctx.beginPath();
  ctx.moveTo(-24, -15);
  ctx.quadraticCurveTo(-24, -40, 0, -40);
  ctx.quadraticCurveTo(24, -40, 24, -15);
  ctx.quadraticCurveTo(31, 8, 22, 25);
  ctx.quadraticCurveTo(0, 34, -22, 25);
  ctx.quadraticCurveTo(-31, 8, -24, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bald dome shine
  ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
  ctx.beginPath();
  ctx.ellipse(-6, -27, 9.5, 4.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sparse light-brown side hair tufts only on temples
  ctx.fillStyle = '#736c62';
  ctx.beginPath();
  ctx.ellipse(-24, -10, 4.6, 9.5, -0.1, 0, Math.PI * 2);
  ctx.ellipse(24, -10, 4.6, 9.5, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Deep grumpy "11" frown crease between eyebrows + puffy nasolabial folds
  ctx.strokeStyle = '#9a6d52';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-2, -16);
  ctx.lineTo(-2, -9);
  ctx.moveTo(3, -16);
  ctx.lineTo(3, -9);
  ctx.moveTo(-11, 2);
  ctx.quadraticCurveTo(-18, 12, -13, 19);
  ctx.moveTo(13, 2);
  ctx.quadraticCurveTo(19, 12, 14, 19);
  ctx.stroke();

  // Heavy suspicious angled eyebrows
  ctx.strokeStyle = '#4a433d';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-17, -14);
  ctx.lineTo(-4, -9);
  ctx.moveTo(17, -14);
  ctx.lineTo(4, -9);
  ctx.stroke();

  // Unmistakable narrow squinting pale eyes (NO sunglasses hiding the face!)
  if (blink) {
    ctx.strokeStyle = '#111622';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, -5);
    ctx.lineTo(-5, -5);
    ctx.moveTo(6, -5);
    ctx.lineTo(15, -5);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(-9, -5, 5, isSurprised ? 4.8 : 2.3, 0, 0, Math.PI * 2);
    ctx.ellipse(10, -5, 5, isSurprised ? 4.8 : 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(-8.5, -5, 1.8, 0, Math.PI * 2);
    ctx.arc(10.5, -5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-8.5, -5, 0.9, 0, Math.PI * 2);
    ctx.arc(10.5, -5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nose
  ctx.strokeStyle = '#9a6d52';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.lineTo(5, 5);
  ctx.lineTo(-1, 7);
  ctx.stroke();

  // Tight pinched sour frown
  if (isTalking) {
    const h = 2.4 + Math.abs(Math.sin(timeSec * 19)) * 4.5;
    ctx.fillStyle = '#3f1212';
    ctx.beginPath();
    ctx.ellipse(1, 16.5, 6.5, h, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#5c2620';
    ctx.lineWidth = 2.6;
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
  isFail: boolean,
  blink: boolean,
  skinColor: string
): void {
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -6, 30, Math.PI * 0.82, Math.PI * 2.18);
  ctx.lineTo(20, 28);
  ctx.lineTo(-20, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(-20, -14, 3.5, 0, Math.PI * 2);
  ctx.arc(20, -12, 3.5, 0, Math.PI * 2);
  ctx.arc(0, -30, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(-14, -23, 2.5, 0, Math.PI * 2);
  ctx.arc(15, -22, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isFail ? '#6b7280' : skinColor;
  ctx.beginPath();
  ctx.ellipse(0, 1, 21, 23, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.moveTo(-19, -9);
  ctx.quadraticCurveTo(-8, -22, 0, -14);
  ctx.quadraticCurveTo(8, -22, 19, -9);
  ctx.quadraticCurveTo(8, -16, -19, -9);
  ctx.fill();

  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.beginPath();
  ctx.arc(-11, 7, 4.5, 0, Math.PI * 2);
  ctx.arc(12, 7, 4.5, 0, Math.PI * 2);
  ctx.fill();

  if (blink) {
    ctx.strokeStyle = '#111622';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -3);
    ctx.lineTo(-4, -3);
    ctx.moveTo(5, -3);
    ctx.lineTo(12, -3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-7.5, -3, isSurprised ? 4.5 : 3.5, 0, Math.PI * 2);
    ctx.arc(8.5, -3, isSurprised ? 4.5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-7, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(9, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isTalking) {
    const h = 2.5 + Math.abs(Math.sin(timeSec * 18)) * 5;
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(1, 12, 6, h, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#6b231d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(1, 9, 6.5, 0.15, Math.PI - 0.15);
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

  const bob = Math.sin(timeSec * 2.4) * 1.5;
  ctx.translate(0, bob);

  // Teal cardigan torso behind wooden counter
  ctx.fillStyle = '#0f766e';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-22, -48, 44, 48, 10);
  ctx.fill();
  ctx.stroke();

  // Floral apron bib
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-13, -44, 26, 40);

  // Big caricature head
  ctx.save();
  ctx.translate(0, -80);

  // Curled auburn hair
  ctx.fillStyle = '#9a3412';
  ctx.beginPath();
  ctx.arc(-18, -6, 15, 0, Math.PI * 2);
  ctx.arc(18, -6, 15, 0, Math.PI * 2);
  ctx.arc(0, -18, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Face
  ctx.fillStyle = '#f5cbb0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 21, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shop cap
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(-16, -32, 32, 13, 6);
  ctx.fill();
  ctx.stroke();

  // Eyes + raised skeptical eyebrow
  const blink = Math.sin(timeSec * 1.7) > 0.96;
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-13, -10);
  ctx.quadraticCurveTo(-8, -15, -3, -10);
  ctx.moveTo(4, -9);
  ctx.lineTo(14, -12);
  ctx.stroke();

  if (!blink) {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-8, -3, 3.6, 0, Math.PI * 2);
    ctx.arc(9, -3, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(-8, -3, 1.8, 0, Math.PI * 2);
    ctx.arc(9, -3, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Red lipstick smile
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 9, 6.5, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();

  // Flyswatter waving slightly if suspicious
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

  // Body
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 11, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wing flap
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.ellipse(-2, -2 + Math.sin(timeSec * 7) * 2, 10, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head + beak
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(10, -10 + peck, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(16, -11 + peck);
  ctx.lineTo(24, -8 + peck);
  ctx.lineTo(16, -6 + peck);
  ctx.closePath();
  ctx.fill();

  // Sunglasses-style stern pigeon brow
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(12, -11 + peck, 1.8, 0, Math.PI * 2);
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
  ctx.ellipse(0, 4, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tailWag = Math.sin(timeSec * (hasEaten ? 5.5 : 2.5)) * 7;
  ctx.strokeStyle = '#141923';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -8);
  ctx.quadraticCurveTo(-24, -18 + tailWag, -20, -30 + tailWag * 0.6);
  ctx.stroke();
  ctx.strokeStyle = '#d98a3c';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  ctx.fillStyle = '#d98a3c';
  ctx.strokeStyle = '#141923';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -10, 14, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(8, -22, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(2, -29);
  ctx.lineTo(5, -37);
  ctx.lineTo(9, -30);
  ctx.moveTo(10, -30);
  ctx.lineTo(14, -37);
  ctx.lineTo(16, -28);
  ctx.fill();
  ctx.stroke();

  const blink = Math.sin(timeSec * 1.4) > 0.94;
  if (!blink) {
    ctx.fillStyle = '#9ef05b';
    ctx.beginPath();
    ctx.arc(5, -23, 2, 0, Math.PI * 2);
    ctx.arc(11.5, -23, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(-18, 2, 9, 4, 0, 0, Math.PI * 2);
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

  // Stone lily pad
  ctx.fillStyle = '#14532d';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = '#22c55e';
  ctx.strokeStyle = '#052e16';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(0, -6, 18, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Expanding croak throat
  ctx.fillStyle = '#bbf7d0';
  ctx.beginPath();
  ctx.ellipse(3, -1, 10, 5 + throat * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Big philosophical half-closed eyes + tiny spectacles
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(-7, -18, 7, 0, Math.PI * 2);
  ctx.arc(8, -18, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(-7, -18, 4.2, 0, Math.PI * 2);
  ctx.arc(8, -18, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-10, -19, 6, 2);
  ctx.fillRect(5, -19, 6, 2);

  // Tiny monocle/glasses frame
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(8, -18, 6.2, 0, Math.PI * 2);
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
  const snoreBob = isAsleep ? Math.sin(timeSec * 2) * 3 : Math.sin(timeSec * 2.5) * 1.2;
  ctx.translate(0, snoreBob);

  // Uniform torso
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-24, -46, 48, 46, 10);
  ctx.fill();
  ctx.stroke();

  // Big sleepy caricature head
  ctx.save();
  ctx.translate(0, -76);
  ctx.rotate(isAsleep ? 0.14 : Math.sin(timeSec * 1.4) * 0.04);

  ctx.fillStyle = '#eabba1';
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tilted guard cap
  ctx.fillStyle = '#1d4ed8';
  ctx.beginPath();
  ctx.roundRect(-22, -32, 44, 15, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-19, -19, 38, 4);

  // Heavy sleepy eyelids
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(-5, -4);
  ctx.moveTo(5, -4);
  ctx.lineTo(14, -5);
  ctx.stroke();

  // Giant walrus mustache
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.ellipse(-7, 8, 10, 5.5, -0.15, 0, Math.PI * 2);
  ctx.ellipse(7, 8, 10, 5.5, 0.15, 0, Math.PI * 2);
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

  // Pulsing status light on scanner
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
    // Laser barrier beam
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
