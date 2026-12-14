import { Point2D, RectBox, SceneData } from '../types/game';

const STAGE_W = 1280;
const STAGE_H = 720;
const GRID_SIZE = 24;

export function pointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;

    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function pointInObstacle(pt: Point2D, obstacles: RectBox[], pad = 16): boolean {
  return obstacles.some(
    (o) =>
      pt.x >= o.x - pad &&
      pt.x <= o.x + o.w + pad &&
      pt.y >= o.y - pad &&
      pt.y <= o.y + o.h + pad
  );
}

export function isWalkable(pt: Point2D, scene: SceneData): boolean {
  if (pt.x < 30 || pt.x > STAGE_W - 30 || pt.y < 180 || pt.y > STAGE_H - 20) {
    return false;
  }
  return pointInPolygon(pt, scene.walkPolygon) && !pointInObstacle(pt, scene.obstacles, 14);
}

export function findNearestWalkable(target: Point2D, scene: SceneData): Point2D {
  if (isWalkable(target, scene)) return target;

  let best: Point2D = scene.defaultSpawn;
  let bestDist = Infinity;
  const cols = Math.floor(STAGE_W / GRID_SIZE);
  const rows = Math.floor(STAGE_H / GRID_SIZE);

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const candidate = { x: c * GRID_SIZE + GRID_SIZE / 2, y: r * GRID_SIZE + GRID_SIZE / 2 };
      if (!isWalkable(candidate, scene)) continue;
      const d = Math.hypot(candidate.x - target.x, candidate.y - target.y);
      if (d < bestDist) {
        bestDist = d;
        best = candidate;
      }
    }
  }
  return best;
}

export function findPath(startRaw: Point2D, endRaw: Point2D, scene: SceneData): Point2D[] {
  const start = isWalkable(startRaw, scene) ? startRaw : findNearestWalkable(startRaw, scene);
  const goal = findNearestWalkable(endRaw, scene);

  if (Math.hypot(goal.x - start.x, goal.y - start.y) < 18) {
    return [goal];
  }

  // Fast direct-line check if unobstructed
  const samples = 18;
  let directClear = true;
  for (let i = 1; i < samples; i++) {
    const t = i / samples;
    const p = { x: start.x + (goal.x - start.x) * t, y: start.y + (goal.y - start.y) * t };
    if (!isWalkable(p, scene)) {
      directClear = false;
      break;
    }
  }
  if (directClear) {
    return [goal];
  }

  const cols = Math.ceil(STAGE_W / GRID_SIZE);
  const rows = Math.ceil(STAGE_H / GRID_SIZE);
  const toCell = (p: Point2D) => ({
    cx: Math.max(0, Math.min(cols - 1, Math.floor(p.x / GRID_SIZE))),
    cy: Math.max(0, Math.min(rows - 1, Math.floor(p.y / GRID_SIZE))),
  });
  const toWorld = (cx: number, cy: number): Point2D => ({
    x: cx * GRID_SIZE + GRID_SIZE / 2,
    y: cy * GRID_SIZE + GRID_SIZE / 2,
  });

  const sCell = toCell(start);
  const gCell = toCell(goal);
  const key = (cx: number, cy: number) => `${cx},${cy}`;

  const open: Array<{ cx: number; cy: number; g: number; f: number }> = [
    { cx: sCell.cx, cy: sCell.cy, g: 0, f: Math.hypot(gCell.cx - sCell.cx, gCell.cy - sCell.cy) },
  ];
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[key(sCell.cx, sCell.cy), 0]]);
  const closed = new Set<string>();

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ];

  let iterations = 0;
  while (open.length > 0 && iterations < 2200) {
    iterations++;
    open.sort((a, b) => a.f - b.f);
    const current = open.shift()!;
    const curKey = key(current.cx, current.cy);

    if (current.cx === gCell.cx && current.cy === gCell.cy) {
      const pts: Point2D[] = [goal];
      let trace = curKey;
      while (cameFrom.has(trace)) {
        const prev = cameFrom.get(trace)!;
        const [px, py] = prev.split(',').map(Number);
        if (px !== sCell.cx || py !== sCell.cy) {
          pts.unshift(toWorld(px, py));
        }
        trace = prev;
      }
      // Thin dense grid points
      return pts.filter((_, idx) => idx % 2 === 1 || idx === pts.length - 1);
    }

    closed.add(curKey);

    for (const [dx, dy, cost] of dirs) {
      const nx = current.cx + dx;
      const ny = current.cy + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const nKey = key(nx, ny);
      if (closed.has(nKey)) continue;
      if (!isWalkable(toWorld(nx, ny), scene)) continue;

      const tentativeG = current.g + cost;
      if (tentativeG < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, curKey);
        gScore.set(nKey, tentativeG);
        open.push({
          cx: nx,
          cy: ny,
          g: tentativeG,
          f: tentativeG + Math.hypot(gCell.cx - nx, gCell.cy - ny),
        });
      }
    }
  }

  return [goal];
}

export function getDepthScale(y: number, scene: SceneData): number {
  const { minY, maxY, minScale, maxScale } = scene.scaleRange;
  const t = Math.max(0, Math.min(1, (y - minY) / Math.max(1, maxY - minY)));
  return minScale + (maxScale - minScale) * t;
}
