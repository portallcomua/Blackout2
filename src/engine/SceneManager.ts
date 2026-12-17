import {
  ActorRuntime,
  CharacterDef,
  ForegroundProp,
  Point2D,
  SceneData,
  SceneHotspot,
} from '../types/game';
import {
  drawArticulatedHero,
  drawCatMurczyk,
  drawDronePigeons,
  drawGuardPetro,
  drawGuardPigeon,
  drawPhilosopherFrog,
  drawRobotTurnstile,
  drawShopkeeperLiuda,
} from './CharacterController';
import { getDepthScale } from './Navigation';
import { QuestState } from './QuestState';

interface SmokeParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  vy: number;
  vx: number;
}

interface DustPuff {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

interface MusicNote {
  x: number;
  y: number;
  vy: number;
  alpha: number;
}

export class SceneManager {
  private images = new Map<string, HTMLImageElement>();
  private smoke: SmokeParticle[] = [];
  private footsteps: DustPuff[] = [];
  private musicNotes: MusicNote[] = [];
  private dustMotes: Array<{ x: number; y: number; phase: number; speed: number }> = [];

  constructor() {
    for (let i = 0; i < 24; i++) {
      this.dustMotes.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
      });
    }
  }

  preload(url: string): HTMLImageElement {
    let img = this.images.get(url);
    if (!img) {
      img = new Image();
      img.src = url;
      this.images.set(url, img);
    }
    return img;
  }

  spawnMusicNotes(x: number, y: number): void {
    for (let i = 0; i < 6; i++) {
      this.musicNotes.push({
        x: x + (Math.random() - 0.5) * 44,
        y: y - 95 - i * 10,
        vy: -38 - Math.random() * 20,
        alpha: 1,
      });
    }
  }

  renderScene(params: {
    ctx: CanvasRenderingContext2D;
    scene: SceneData;
    actors: ActorRuntime[];
    activeHeroId: string;
    characterDefs: Record<string, CharacterDef>;
    flags: Record<string, boolean>;
    inventory: string[];
    hoveredHotspotId: string | null;
    showAllHotspots: boolean;
    flashlightOn: boolean;
    isVoiceActive: boolean;
    speechBubble?: { text: string; speakerId: string } | null;
    timeSec: number;
    clickMarker: { pt: Point2D; startedAt: number } | null;
  }): void {
    const {
      ctx,
      scene,
      actors,
      activeHeroId,
      characterDefs,
      flags,
      inventory,
      hoveredHotspotId,
      showAllHotspots,
      flashlightOn,
      isVoiceActive,
      speechBubble,
      timeSec,
      clickMarker,
    } = params;

    const W = 1280;
    const H = 720;

    ctx.clearRect(0, 0, W, H);

    // LAYER 0: Painted Backdrop with subtle parallax camera tracking
    const activeActor = actors.find((a) => a.id === activeHeroId) ?? actors[0];
    const camOffsetX = activeActor ? ((activeActor.x - W / 2) / W) * -14 : 0;
    const bg = this.preload(scene.backdropUrl);

    if (bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, camOffsetX - 10, -6, W + 20, H + 12);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }

    // LAYER 1: Ambient Environment Animations
    this.renderEnvironmentFX(ctx, scene, flags, timeSec);

    // Spawn step dust puffs when active hero walks
    if (activeActor && activeActor.anim === 'walk' && Math.random() < 0.28) {
      this.footsteps.push({
        x: activeActor.x + (Math.random() - 0.5) * 14,
        y: activeActor.y + 2,
        r: 4 + Math.random() * 4,
        alpha: 0.42,
      });
    }
    for (let i = this.footsteps.length - 1; i >= 0; i--) {
      const p = this.footsteps[i];
      p.r += 0.25;
      p.alpha -= 0.016;
      if (p.alpha <= 0) {
        this.footsteps.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(203, 190, 165, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const visibleHotspots = scene.hotspots.filter((h) =>
      QuestState.matches(h.visibleWhen, flags, inventory, activeHeroId as never)
    );

    // LAYER 2: Depth-Sorted Entities (Props + Actors + Foreground Occlusion)
    type RenderItem = {
      sortY: number;
      draw: () => void;
    };

    const queue: RenderItem[] = [];

    for (const hs of visibleHotspots) {
      if (!hs.propVisual) continue;
      queue.push({
        sortY: hs.id === 'liuda_npc' ? 480 : hs.bounds.y + hs.bounds.h,
        draw: () => this.drawDynamicProp(ctx, hs, timeSec, flags),
      });
    }

    for (const actor of actors) {
      const def = characterDefs[actor.id];
      if (!def) continue;
      const scale = getDepthScale(actor.y, scene);
      queue.push({
        sortY: actor.y,
        draw: () =>
          drawArticulatedHero(
            ctx,
            actor,
            def,
            scale,
            timeSec,
            actor.id === activeHeroId,
            isVoiceActive
          ),
      });
    }

    for (const fg of scene.foregroundProps) {
      queue.push({
        sortY: fg.sortY,
        draw: () => this.drawForegroundProp(ctx, fg, timeSec),
      });
    }

    queue.sort((a, b) => a.sortY - b.sortY);
    for (const item of queue) {
      item.draw();
    }

    // Musical notes when Vynnyk sings
    for (let i = this.musicNotes.length - 1; i >= 0; i--) {
      const n = this.musicNotes[i];
      n.y += n.vy * 0.016;
      n.alpha -= 0.012;
      if (n.alpha <= 0) {
        this.musicNotes.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = n.alpha;
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 22px system-ui';
      ctx.fillText('♪', n.x, n.y);
      ctx.restore();
    }

    // Click target ripple on walkable ground
    if (clickMarker) {
      const age = timeSec - clickMarker.startedAt;
      if (age >= 0 && age < 0.65) {
        const p = age / 0.65;
        ctx.save();
        ctx.strokeStyle = `rgba(251, 191, 36, ${1 - p})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(
          clickMarker.pt.x,
          clickMarker.pt.y,
          10 + p * 22,
          4 + p * 8,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
        ctx.restore();
      }
    }

    // LAYER 4: Blackout Lighting / Flashlight Cone
    this.renderBlackoutLighting(ctx, scene, activeActor, flashlightOn, timeSec);

    // Floating Comic Speech Bubble when voice/action line is active
    if (speechBubble && activeActor) {
      const bx = Math.max(170, Math.min(1110, activeActor.x));
      const by = Math.max(85, activeActor.y - 165);
      this.drawComicBubble(ctx, bx, by, speechBubble.text);
    }

    // Interactive Hotspot Highlights
    for (const hs of visibleHotspots) {
      const isHovered = hs.id === hoveredHotspotId;
      if (!isHovered && !showAllHotspots) continue;

      const { x, y, w, h } = hs.bounds;
      ctx.save();
      ctx.strokeStyle = isHovered ? '#fbbf24' : 'rgba(251, 191, 36, 0.72)';
      ctx.lineWidth = isHovered ? 2.8 : 1.8;
      ctx.setLineDash(isHovered ? [] : [6, 4]);
      ctx.fillStyle = isHovered ? 'rgba(251, 191, 36, 0.12)' : 'rgba(251, 191, 36, 0.05)';
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.font = '700 13px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(hs.name).width + 18;
      const lx = Math.max(16, Math.min(1280 - tw - 16, x + w / 2 - tw / 2));
      const ly = Math.max(14, y - 30);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw, 24, 6);
      ctx.fill();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText(hs.name, lx + tw / 2, ly + 16.5);
      ctx.restore();
    }
  }

  private drawComicBubble(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    rawText: string
  ): void {
    const short = rawText.length > 74 ? `${rawText.slice(0, 71)}...` : rawText;
    ctx.save();
    ctx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    const w = Math.min(340, Math.max(140, ctx.measureText(short).width + 28));
    const h = 38;
    const rx = x - w / 2;
    const ry = y - h;

    ctx.fillStyle = 'rgba(255, 250, 235, 0.96)';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 12);
    ctx.fill();
    ctx.stroke();

    // Pointer triangle
    ctx.beginPath();
    ctx.moveTo(x - 8, ry + h - 1);
    ctx.lineTo(x, ry + h + 11);
    ctx.lineTo(x + 8, ry + h - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.fillText(short, x, ry + 23, w - 20);
    ctx.restore();
  }

  private renderEnvironmentFX(
    ctx: CanvasRenderingContext2D,
    scene: SceneData,
    flags: Record<string, boolean>,
    timeSec: number
  ): void {
    if (scene.ambientKind === 'night_yard') {
      const flicker = 0.2 + Math.sin(timeSec * 7.2) * 0.03 + Math.sin(timeSec * 17) * 0.015;
      const winGrad = ctx.createRadialGradient(240, 290, 12, 240, 290, 150);
      winGrad.addColorStop(0, `rgba(255, 196, 86, ${flicker})`);
      winGrad.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = winGrad;
      ctx.fillRect(90, 140, 300, 300);

      const lanternGrad = ctx.createRadialGradient(1215, 385, 8, 1215, 385, 130);
      lanternGrad.addColorStop(0, `rgba(255, 178, 72, ${0.28 + Math.sin(timeSec * 5) * 0.04})`);
      lanternGrad.addColorStop(1, 'rgba(255, 178, 72, 0)');
      ctx.fillStyle = lanternGrad;
      ctx.fillRect(1060, 240, 220, 280);

      if (Math.random() < 0.12 && this.smoke.length < 18) {
        this.smoke.push({
          x: 210 + (Math.random() - 0.5) * 14,
          y: 78,
          r: 7 + Math.random() * 6,
          alpha: 0.34,
          vy: -18 - Math.random() * 12,
          vx: 8 + Math.random() * 6,
        });
      }
      for (let i = this.smoke.length - 1; i >= 0; i--) {
        const s = this.smoke[i];
        s.x += s.vx * 0.016;
        s.y += s.vy * 0.016;
        s.r += 0.14;
        s.alpha -= 0.0028;
        if (s.alpha <= 0) {
          this.smoke.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(203, 213, 225, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < 8; i++) {
        const fx = 140 + i * 140 + Math.sin(timeSec * 0.9 + i * 2) * 28;
        const fy = 360 + Math.cos(timeSec * 1.1 + i * 1.7) * 35;
        const glow = Math.max(0, Math.sin(timeSec * 2.8 + i * 1.3));
        ctx.fillStyle = `rgba(253, 224, 71, ${glow * 0.85})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (scene.ambientKind === 'shed_interior') {
      for (const m of this.dustMotes) {
        const mx = (m.x + timeSec * 10 * m.speed) % 1280;
        const my = (m.y + Math.sin(timeSec * m.speed + m.phase) * 18 + 720) % 720;
        ctx.fillStyle = 'rgba(254, 240, 199, 0.28)';
        ctx.beginPath();
        ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      const lampGrad = ctx.createRadialGradient(290, 315, 10, 290, 315, 180);
      lampGrad.addColorStop(0, `rgba(255, 185, 76, ${0.26 + Math.sin(timeSec * 8) * 0.04})`);
      lampGrad.addColorStop(1, 'rgba(255, 185, 76, 0)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(100, 130, 380, 360);

      if (!flags.generator_taped && Math.sin(timeSec * 19) > 0.85) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(615, 425);
        ctx.lineTo(628, 412);
        ctx.lineTo(622, 434);
        ctx.lineTo(638, 422);
        ctx.stroke();
      }
    } else if (scene.ambientKind === 'shop_interior') {
      // Candle warm flickers over counter & glass display case
      const f1 = 0.24 + Math.sin(timeSec * 9) * 0.04;
      const g1 = ctx.createRadialGradient(420, 360, 10, 420, 360, 170);
      g1.addColorStop(0, `rgba(255, 196, 86, ${f1})`);
      g1.addColorStop(1, 'rgba(255, 196, 86, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(240, 180, 360, 360);

      const g2 = ctx.createRadialGradient(910, 460, 10, 910, 460, 160);
      g2.addColorStop(0, `rgba(253, 224, 71, ${0.22 + Math.cos(timeSec * 7) * 0.04})`);
      g2.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(740, 290, 340, 340);

      if (scene.id === 'shop') {
        const pulse = 0.72 + Math.sin(timeSec * 3.5) * 0.22;
        ctx.save();
        ctx.fillStyle = `rgba(15, 23, 42, ${pulse * 0.85})`;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(24, 592, 210, 30, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde68a';
        ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('↙ Сільпо · Фора · АТБ', 129, 611);
        ctx.restore();
      }
    } else if (scene.ambientKind === 'market_alley') {
      const silpoGlow = ctx.createRadialGradient(340, 385, 14, 340, 385, 175);
      silpoGlow.addColorStop(0, `rgba(251, 146, 60, ${0.25 + Math.sin(timeSec * 5.2) * 0.04})`);
      silpoGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = silpoGlow;
      ctx.fillRect(150, 200, 380, 380);

      const atbGlow = ctx.createRadialGradient(990, 390, 12, 990, 390, 165);
      atbGlow.addColorStop(0, `rgba(56, 189, 248, ${0.2 + Math.cos(timeSec * 6) * 0.04})`);
      atbGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = atbGlow;
      ctx.fillRect(820, 210, 340, 340);
    } else if (scene.ambientKind === 'tower_square' || scene.ambientKind === 'tv_rooftop') {
      const glow = 0.22 + Math.sin(timeSec * 4) * 0.05;
      const tGrad = ctx.createRadialGradient(1040, 460, 12, 1040, 460, 175);
      tGrad.addColorStop(0, `rgba(251, 191, 36, ${glow})`);
      tGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = tGrad;
      ctx.fillRect(850, 280, 380, 360);
    } else if (scene.ambientKind === 'underground_tunnel') {
      // Dripping water ripples in puddle
      const ripple = (timeSec * 14) % 22;
      ctx.strokeStyle = `rgba(125, 211, 252, ${Math.max(0, 0.35 - ripple / 65)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(320, 625, 10 + ripple, 4 + ripple * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (scene.ambientKind === 'dispatch_room') {
      const deskLamp = ctx.createRadialGradient(135, 360, 10, 135, 360, 210);
      deskLamp.addColorStop(0, `rgba(251, 191, 36, ${0.24 + Math.sin(timeSec * 6) * 0.03})`);
      deskLamp.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = deskLamp;
      ctx.fillRect(0, 150, 360, 420);
    } else if (scene.ambientKind === 'bunker_reactor') {
      const samovarPulse = 0.25 + Math.sin(timeSec * 4.5) * 0.07;
      const rGrad = ctx.createRadialGradient(805, 360, 20, 805, 360, 240);
      rGrad.addColorStop(0, `rgba(251, 191, 36, ${samovarPulse})`);
      rGrad.addColorStop(0.6, `rgba(56, 189, 248, ${samovarPulse * 0.55})`);
      rGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = rGrad;
      ctx.fillRect(540, 110, 530, 500);
    } else if (scene.ambientKind === 'festive_yard') {
      // Sparkling fireworks & warm celebration glow
      for (let i = 0; i < 14; i++) {
        const fx = 160 + ((i * 89 + timeSec * 18) % 980);
        const fy = 85 + Math.sin(timeSec * 2.3 + i * 1.4) * 55 + (i % 3) * 35;
        const glow = Math.max(0, Math.sin(timeSec * 4.5 + i * 1.9));
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(251, 191, 36, ${glow * 0.9})`
            : i % 3 === 1
              ? `rgba(56, 189, 248, ${glow * 0.85})`
              : `rgba(244, 114, 182, ${glow * 0.85})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawDynamicProp(
    ctx: CanvasRenderingContext2D,
    hs: SceneHotspot,
    timeSec: number,
    flags: Record<string, boolean>
  ): void {
    const cx = hs.bounds.x + hs.bounds.w / 2;
    const cy = hs.bounds.y + hs.bounds.h / 2;

    switch (hs.propVisual) {
      case 'cat':
        drawCatMurczyk(ctx, cx, cy + 12, timeSec, Boolean(flags.cat_fed));
        break;
      case 'liuda':
        drawShopkeeperLiuda(
          ctx,
          cx,
          hs.bounds.y + hs.bounds.h - 20,
          timeSec,
          Boolean(flags.got_mega_battery)
        );
        break;
      case 'pigeon':
        drawGuardPigeon(ctx, cx, cy + (flags.teapot_rescued ? 110 : 0), timeSec);
        break;
      case 'tower_lift_teapot': {
        if (!flags.teapot_rescued) {
          // Glowing Magic Teapot sitting high on the cargo lift platform
          const pulse = 0.65 + Math.sin(timeSec * 4) * 0.25;
          const potX = cx + 10;
          const potY = hs.bounds.y + 135;
          ctx.save();
          ctx.fillStyle = `rgba(251, 191, 36, ${pulse * 0.35})`;
          ctx.beginPath();
          ctx.arc(potX, potY, 26, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.ellipse(potX, potY, 15, 12, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Spout & lid
          ctx.beginPath();
          ctx.moveTo(potX + 12, potY - 2);
          ctx.lineTo(potX + 22, potY - 9);
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(potX, potY - 12, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'shop_candles': {
        if (!flags.got_mega_battery) {
          const glow = 0.5 + Math.sin(timeSec * 5) * 0.3;
          ctx.fillStyle = `rgba(52, 211, 153, ${glow})`;
          ctx.beginPath();
          ctx.roundRect(cx - 28, cy + 12, 34, 24, 5);
          ctx.fill();
        }
        break;
      }
      case 'manhole_open': {
        if (flags.manhole_unlocked) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.ellipse(cx, cy + 6, 48, 18, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'tracks': {
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.ellipse(
            hs.bounds.x + 25 + i * 36,
            cy + (i % 2 === 0 ? -6 : 6),
            12,
            5.5,
            -0.15,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        if (!flags.took_nut) {
          const glint = 0.5 + Math.sin(timeSec * 5) * 0.4;
          ctx.fillStyle = `rgba(251, 191, 36, ${glint})`;
          ctx.beginPath();
          ctx.arc(cx + 12, cy + 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        break;
      }
      case 'key_glint': {
        if (!flags.took_key) {
          const pulse = 0.45 + Math.sin(timeSec * 4.5) * 0.4;
          ctx.fillStyle = `rgba(253, 224, 71, ${pulse})`;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'sparks': {
        if (!flags.tower_fusebox_fixed && Math.sin(timeSec * 14) > 0.65) {
          ctx.save();
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - 10);
          ctx.lineTo(cx + 8, cy);
          ctx.lineTo(cx - 4, cy + 12);
          ctx.lineTo(cx + 14, cy + 20);
          ctx.stroke();
          ctx.restore();
        }
        break;
      }
      case 'shed_door_open': {
        if (flags.shed_unlocked) {
          ctx.save();
          ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
          ctx.beginPath();
          ctx.roundRect(hs.bounds.x + 12, hs.bounds.y + 8, hs.bounds.w - 24, hs.bounds.h - 16, 6);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case 'plan_glow': {
        if (flags.crate_opened && !flags.took_plan) {
          const glow = 0.55 + Math.sin(timeSec * 4) * 0.35;
          ctx.fillStyle = `rgba(56, 189, 248, ${glow})`;
          ctx.beginPath();
          ctx.arc(cx, cy - 12, 16, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'frog':
        drawPhilosopherFrog(ctx, cx, cy + 16, timeSec);
        break;
      case 'keycard_glint': {
        if (!flags.took_access_card) {
          const g = 0.5 + Math.sin(timeSec * 5.2) * 0.35;
          ctx.fillStyle = `rgba(56, 189, 248, ${g})`;
          ctx.beginPath();
          ctx.roundRect(cx - 45, cy + 28, 26, 16, 3);
          ctx.fill();
        }
        break;
      }
      case 'petro':
        drawGuardPetro(ctx, cx, hs.bounds.y + hs.bounds.h - 20, timeSec, Boolean(flags.petro_asleep));
        break;
      case 'turnstile':
        drawRobotTurnstile(ctx, cx + 12, cy + 20, timeSec, Boolean(flags.turnstile_passed));
        break;
      case 'samovar_steam': {
        if (!flags.samovar_disabled) {
          for (let i = 0; i < 4; i++) {
            const age = (timeSec * 0.7 + i * 0.25) % 1;
            ctx.fillStyle = `rgba(226, 232, 240, ${(1 - age) * 0.45})`;
            ctx.beginPath();
            ctx.arc(cx + Math.sin(timeSec * 3 + i) * 14, hs.bounds.y + 15 - age * 55, 8 + age * 12, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        break;
      }
      case 'drone_pigeons': {
        if (!flags.roof_vynnyk_done) {
          drawDronePigeons(ctx, cx - 25, cy - 35, timeSec);
        }
        break;
      }
      case 'roof_teapot_glow': {
        if (!flags.roof_galya_done) {
          const glow = 0.65 + Math.sin(timeSec * 4.5) * 0.3;
          ctx.fillStyle = `rgba(251, 191, 36, ${glow * 0.42})`;
          ctx.beginPath();
          ctx.arc(cx, cy - 36, 26, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy - 36, 14, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case 'festive_tea': {
        for (let i = 0; i < 3; i++) {
          const age = (timeSec * 0.6 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(254, 243, 199, ${(1 - age) * 0.5})`;
          ctx.beginPath();
          ctx.arc(cx - 28 + Math.sin(timeSec * 2 + i) * 6, cy - 18 - age * 36, 5 + age * 6, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'market_generator': {
        const rumble = Math.sin(timeSec * 28) * 1.4;
        for (let i = 0; i < 3; i++) {
          const age = (timeSec * 0.9 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(203, 213, 225, ${(1 - age) * 0.36})`;
          ctx.beginPath();
          ctx.arc(cx + 18 + rumble + age * 14, hs.bounds.y - age * 42, 6 + age * 8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'silpo_kso_glow': {
        const pulse = 0.25 + Math.sin(timeSec * 4.5) * 0.12;
        ctx.fillStyle = `rgba(248, 113, 113, ${pulse})`;
        ctx.beginPath();
        ctx.roundRect(cx - 42, hs.bounds.y + 42, 84, 92, 8);
        ctx.fill();
        break;
      }
      case 'fora_fridge_glow': {
        const cool = 0.16 + Math.cos(timeSec * 3.2) * 0.06;
        ctx.fillStyle = `rgba(186, 230, 253, ${cool})`;
        ctx.beginPath();
        ctx.roundRect(hs.bounds.x + 14, hs.bounds.y + 52, hs.bounds.w - 28, hs.bounds.h - 70, 10);
        ctx.fill();
        break;
      }
      case 'atb_bag_glow': {
        if (!flags.took_atb_bag) {
          const shimmer = 0.4 + Math.sin(timeSec * 5) * 0.35;
          ctx.fillStyle = `rgba(96, 165, 250, ${shimmer})`;
          ctx.beginPath();
          ctx.arc(cx, cy - 20, 18, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
    }
  }

  private drawForegroundProp(
    ctx: CanvasRenderingContext2D,
    fg: ForegroundProp,
    timeSec: number
  ): void {
    ctx.save();
    const sway = Math.sin(timeSec * 1.4 + fg.x * 0.01) * 3;
    if (fg.kind === 'bush_left') {
      ctx.fillStyle = '#11221e';
      ctx.strokeStyle = '#07100e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(fg.x + 28 + sway, fg.y + 38, 36, 0, Math.PI * 2);
      ctx.arc(fg.x + 68 + sway * 0.7, fg.y + 44, 30, 0, Math.PI * 2);
      ctx.arc(fg.x + 50 + sway * 0.8, fg.y + 16, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (fg.kind === 'fence_post') {
      ctx.fillStyle = '#3c2a21';
      ctx.strokeStyle = '#120c09';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fg.x, fg.y, fg.w, fg.h, 4);
      ctx.fill();
      ctx.stroke();
    } else if (fg.kind === 'bucket_corner' || fg.kind === 'barrel_corner') {
      ctx.fillStyle = fg.kind === 'barrel_corner' ? '#5c3a21' : '#475569';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fg.x, fg.y);
      ctx.lineTo(fg.x + fg.w, fg.y);
      ctx.lineTo(fg.x + fg.w - 6, fg.y + fg.h);
      ctx.lineTo(fg.x + 6, fg.y + fg.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderBlackoutLighting(
    ctx: CanvasRenderingContext2D,
    scene: SceneData,
    activeActor: ActorRuntime | undefined,
    flashlightOn: boolean,
    timeSec: number
  ): void {
    if (!activeActor) return;

    // Underground collector darkness: dark without flashlight, lit around hero with flashlight!
    if (scene.id === 'collector') {
      ctx.save();
      if (!flashlightOn) {
        ctx.fillStyle = 'rgba(4, 7, 15, 0.84)';
        ctx.fillRect(0, 0, 1280, 720);
        // Subtle glow near active hero and puddle frog
        const heroGlow = ctx.createRadialGradient(activeActor.x, activeActor.y - 45, 25, activeActor.x, activeActor.y - 45, 175);
        heroGlow.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
        heroGlow.addColorStop(1, 'rgba(4, 7, 15, 0)');
        ctx.fillStyle = heroGlow;
        ctx.fillRect(0, 0, 1280, 720);
      } else {
        const dir = activeActor.facing === 'left' ? -1 : 1;
        const ox = activeActor.x + dir * 24;
        const oy = activeActor.y - 48;
        const beam = ctx.createRadialGradient(ox + dir * 160, oy, 30, ox + dir * 160, oy, 380);
        beam.addColorStop(0, 'rgba(254, 240, 138, 0.25)');
        beam.addColorStop(1, 'rgba(4, 7, 15, 0)');
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, 1280, 720);
      }
      ctx.restore();
      return;
    }

    if ((scene.id === 'shed' || scene.id === 'tower' || scene.id === 'bunker') && flashlightOn) {
      const dir = activeActor.facing === 'left' ? -1 : 1;
      const originX = activeActor.x + dir * 24;
      const originY = activeActor.y - 48;
      const beamLen = 360;
      const tipX = originX + dir * beamLen;
      const tipY = originY + Math.sin(timeSec * 2) * 14;

      const grad = ctx.createRadialGradient(originX, originY, 10, originX, originY, beamLen);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
      grad.addColorStop(0.6, 'rgba(254, 240, 138, 0.14)');
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');

      ctx.save();
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(tipX, tipY - 110);
      ctx.lineTo(tipX, tipY + 110);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}
