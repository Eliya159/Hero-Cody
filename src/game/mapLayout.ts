import { LevelDef, LevelRecord, WorldId } from './types';
import { WORLD_LIST, WorldMeta } from './levels';

export interface MapNodeCoord {
  level: LevelDef;
  xPct: number; // 0..100 inside trail container
  yPx: number;  // pixel Y from TOP of trail canvas (Level 1 has largest Y = bottom)
}

export interface WorldProgressStats {
  completedCount: number;
  totalLevels: number;
  starsEarned: number;
  maxStars: number;
  progressPct: number;
}

export interface MapWorldBand {
  world: WorldMeta;
  firstLevelId: number;
  lastLevelId: number;
  topPx: number;
  bottomPx: number;
  heightPx: number;
  bannerTopPx: number;
  bannerHeightPx: number;
  stats: WorldProgressStats;
}

export interface MapRoadSegment {
  d: string;
  fromId: number;
  targetId: number;
  fromXPct: number;
  fromYPx: number;
  toXPct: number;
  toYPx: number;
  color: string;
  isWorldBoundary: boolean;
}

export interface RecentMapUnlock {
  id: number;
  fromLevelId: number;
  toLevelId: number;
  unlockedWorldId: WorldId | null;
  earnedStars: number;
}

export interface LevelTransitionInfo {
  fromLevel: LevelDef | null;
  toLevel: LevelDef | null;
  isWorldChange: boolean;
  isWorldUnlock: boolean;
  unlockedWorldId: WorldId | null;
}

export interface SagaMapLayout {
  nodes: MapNodeCoord[];
  totalHeight: number;
  worldBands: MapWorldBand[];
  fullRoadPath: string;
  segments: MapRoadSegment[];
}

export const MAP_STEP_Y = 124;
export const MAP_WORLD_TRANSITION_GAP = 216;
export const MAP_TOP_PADDING = 180;
export const MAP_BOTTOM_PADDING = 236;
export const MAP_GATE_BANNER_HEIGHT = 104;
export const MAP_NODE_SAFE_TOP = 54;
export const MAP_NODE_SAFE_BOTTOM = 58;

export function computeWorldProgressStats(
  worldLevels: LevelDef[],
  completedLevels: Record<number, LevelRecord>
): WorldProgressStats {
  const totalLevels = worldLevels.length;
  let completedCount = 0;
  let starsEarned = 0;

  for (const lvl of worldLevels) {
    const rec = completedLevels[lvl.id];
    if (rec && rec.stars > 0) {
      completedCount += 1;
      starsEarned += rec.stars;
    }
  }

  const maxStars = totalLevels * 3;
  const progressPct = totalLevels > 0 ? Math.round((completedCount / totalLevels) * 100) : 0;

  return {
    completedCount,
    totalLevels,
    starsEarned,
    maxStars,
    progressPct,
  };
}

export function computeSagaMapLayout(
  levels: LevelDef[],
  completedLevels: Record<number, LevelRecord>,
  worldsMap: Record<WorldId, WorldMeta>
): SagaMapLayout {
  const orderedLevels = [...levels].sort((a, b) => a.id - b.id);
  if (orderedLevels.length === 0) {
    return {
      nodes: [],
      totalHeight: 600,
      worldBands: [],
      fullRoadPath: '',
      segments: [],
    };
  }

  // Climb upward from Level 1 (index 0, bottom) to Level N (top)
  const upOffsets: number[] = [0];
  for (let i = 1; i < orderedLevels.length; i++) {
    const worldChanged = orderedLevels[i].world !== orderedLevels[i - 1].world;
    upOffsets.push(
      upOffsets[i - 1] + MAP_STEP_Y + (worldChanged ? MAP_WORLD_TRANSITION_GAP : 0)
    );
  }

  const maxUpOffset = upOffsets[upOffsets.length - 1];
  const totalHeight = MAP_TOP_PADDING + maxUpOffset + MAP_BOTTOM_PADDING;

  const nodes: MapNodeCoord[] = orderedLevels.map((lvl, idx) => {
    const yPx = MAP_TOP_PADDING + (maxUpOffset - upOffsets[idx]);
    const xPct = 50 + 25 * Math.sin(idx * 0.78);
    return { level: lvl, xPct, yPx };
  });

  // Group nodes by world in WORLD_LIST order (1 -> 10)
  const worldBands: MapWorldBand[] = [];
  for (let wIdx = 0; wIdx < WORLD_LIST.length; wIdx++) {
    const worldMeta = WORLD_LIST[wIdx];
    const worldNodes = nodes.filter((n) => n.level.world === worldMeta.id);
    if (worldNodes.length === 0) continue;

    const firstNode = worldNodes[0]; // lowest Y in progression (largest yPx, bottom of this world)
    const lastNode = worldNodes[worldNodes.length - 1]; // highest progression (smallest yPx, top of this world)

    const prevWorldMeta = wIdx > 0 ? WORLD_LIST[wIdx - 1] : null;
    const prevWorldNodes = prevWorldMeta
      ? nodes.filter((n) => n.level.world === prevWorldMeta.id)
      : [];
    const prevWorldTopNode =
      prevWorldNodes.length > 0 ? prevWorldNodes[prevWorldNodes.length - 1] : null;

    const nextWorldMeta = wIdx < WORLD_LIST.length - 1 ? WORLD_LIST[wIdx + 1] : null;
    const nextWorldNodes = nextWorldMeta
      ? nodes.filter((n) => n.level.world === nextWorldMeta.id)
      : [];
    const nextWorldFirstNode = nextWorldNodes.length > 0 ? nextWorldNodes[0] : null;

    // Place each world's Entrance Gate inside the dedicated corridor below its first level:
    // - For World 1: comfortably below Level 1 inside MAP_BOTTOM_PADDING.
    // - For Worlds 2..10: centered cleanly inside the 340px gap between prev world's last level and this world's first level.
    let bannerTopPx: number;
    if (prevWorldTopNode) {
      const corridorMidY = (firstNode.yPx + prevWorldTopNode.yPx) / 2;
      bannerTopPx = Math.round(corridorMidY - MAP_GATE_BANNER_HEIGHT / 2);
    } else {
      bannerTopPx = Math.round(firstNode.yPx + MAP_NODE_SAFE_BOTTOM + 26);
    }

    // World backdrop spans seamlessly from the gate center above (or 0 for World 10)
    // down to this world's gate bottom (or totalHeight for World 1).
    let topPx: number;
    if (nextWorldFirstNode) {
      const nextCorridorMidY = (nextWorldFirstNode.yPx + lastNode.yPx) / 2;
      topPx = Math.round(nextCorridorMidY);
    } else {
      topPx = 0;
    }

    let bottomPx: number;
    if (prevWorldTopNode) {
      const prevCorridorMidY = (firstNode.yPx + prevWorldTopNode.yPx) / 2;
      bottomPx = Math.round(prevCorridorMidY);
    } else {
      bottomPx = totalHeight;
    }

    const stats = computeWorldProgressStats(
      worldNodes.map((n) => n.level),
      completedLevels
    );

    worldBands.push({
      world: worldMeta,
      firstLevelId: firstNode.level.id,
      lastLevelId: lastNode.level.id,
      topPx,
      bottomPx,
      heightPx: Math.max(180, bottomPx - topPx),
      bannerTopPx,
      bannerHeightPx: MAP_GATE_BANNER_HEIGHT,
      stats,
    });
  }

  // Build single continuous cubic-Bezier road from Level 1 (bottom) -> Level N (top)
  const segments: MapRoadSegment[] = [];
  let fullRoadPath = '';
  for (let i = 0; i < nodes.length; i++) {
    const cur = nodes[i];
    const cx = cur.xPct * 10;
    const cy = cur.yPx;
    if (i === 0) {
      fullRoadPath = `M ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    } else {
      const prev = nodes[i - 1];
      const px = prev.xPct * 10;
      const py = prev.yPx;
      const midY = (py + cy) / 2;
      const segPart = `M ${px.toFixed(1)} ${py.toFixed(1)} C ${px.toFixed(1)} ${midY.toFixed(
        1
      )}, ${cx.toFixed(1)} ${midY.toFixed(1)}, ${cx.toFixed(1)} ${cy.toFixed(1)}`;
      fullRoadPath += ` C ${px.toFixed(1)} ${midY.toFixed(1)}, ${cx.toFixed(1)} ${midY.toFixed(
        1
      )}, ${cx.toFixed(1)} ${cy.toFixed(1)}`;
      segments.push({
        d: segPart,
        fromId: prev.level.id,
        targetId: cur.level.id,
        fromXPct: prev.xPct,
        fromYPx: prev.yPx,
        toXPct: cur.xPct,
        toYPx: cur.yPx,
        color: worldsMap[cur.level.world].accentColor,
        isWorldBoundary: cur.level.world !== prev.level.world,
      });
    }
  }

  return {
    nodes,
    totalHeight,
    worldBands,
    fullRoadPath,
    segments,
  };
}

/**
 * Evaluates a point and horizontal tangent direction along a Saga map cubic-Bezier
 * road segment: P0=(fromXPct, fromYPx), P1=(fromXPct, midY), P2=(toXPct, midY), P3=(toXPct, toYPx).
 */
export function sampleSagaSegmentPoint(
  seg: Pick<MapRoadSegment, 'fromXPct' | 'fromYPx' | 'toXPct' | 'toYPx'>,
  tRaw: number
): { xPct: number; yPx: number; dx: number } {
  const t = Math.max(0, Math.min(1, tRaw));
  const u = 1 - t;
  const midY = (seg.fromYPx + seg.toYPx) / 2;

  const p0x = seg.fromXPct;
  const p1x = seg.fromXPct;
  const p2x = seg.toXPct;
  const p3x = seg.toXPct;

  const p0y = seg.fromYPx;
  const p1y = midY;
  const p2y = midY;
  const p3y = seg.toYPx;

  const u3 = u * u * u;
  const u2t = 3 * u * u * t;
  const ut2 = 3 * u * t * t;
  const t3 = t * t * t;

  const xPct = u3 * p0x + u2t * p1x + ut2 * p2x + t3 * p3x;
  const yPx = u3 * p0y + u2t * p1y + ut2 * p2y + t3 * p3y;

  // Derivative dB_x/dt = 6*u*t*(toXPct - fromXPct)
  const dx = 6 * u * t * (seg.toXPct - seg.fromXPct);

  return { xPct, yPx, dx };
}

/**
 * Determines whether transitioning from one campaign level to another crosses
 * into a new world (and specifically advances forward into a newly reached world).
 */
export function detectLevelTransitionInfo(
  fromLevelId: number,
  toLevelId: number,
  levels: LevelDef[]
): LevelTransitionInfo {
  const fromLevel = levels.find((l) => l.id === fromLevelId) ?? null;
  const toLevel = levels.find((l) => l.id === toLevelId) ?? null;

  if (!fromLevel || !toLevel) {
    return {
      fromLevel,
      toLevel,
      isWorldChange: false,
      isWorldUnlock: false,
      unlockedWorldId: null,
    };
  }

  const isWorldChange = fromLevel.world !== toLevel.world;
  const isWorldUnlock = isWorldChange && toLevel.id > fromLevel.id;

  return {
    fromLevel,
    toLevel,
    isWorldChange,
    isWorldUnlock,
    unlockedWorldId: isWorldUnlock ? toLevel.world : null,
  };
}

/**
 * Determines which world band is currently dominant in the scroll viewport
 * for driving the sticky world header bar.
 */
export function getActiveWorldForScroll(
  bands: MapWorldBand[],
  scrollTop: number,
  viewportHeight: number
): MapWorldBand | null {
  if (bands.length === 0) return null;
  const focusY = scrollTop + Math.min(220, Math.max(80, viewportHeight * 0.35));

  for (const band of bands) {
    if (focusY >= band.topPx && focusY < band.bottomPx) {
      return band;
    }
  }

  // Fallback to nearest band by vertical distance
  let closest = bands[0];
  let bestDist = Infinity;
  for (const band of bands) {
    const center = (band.topPx + band.bottomPx) / 2;
    const dist = Math.abs(center - focusY);
    if (dist < bestDist) {
      bestDist = dist;
      closest = band;
    }
  }
  return closest;
}
