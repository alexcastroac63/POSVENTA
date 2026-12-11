/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Table, TableOrientation, TableSize } from '../../types/restaurant';

export const TABLE_GAP = 24;
export const CANVAS_PADDING = 28;
export const GRID_SNAP = 12;

export const TABLE_SIZE_LABELS: Record<TableSize, string> = {
  compact: 'Chica',
  medium: 'Mediana',
  large: 'Grande',
};

export const TABLE_ORIENTATION_LABELS: Record<TableOrientation, string> = {
  horizontal: 'Horizontal',
  vertical: 'Vertical',
};

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const UNIFORM_TABLE_WIDTH = 288;
export const UNIFORM_TABLE_HEIGHT = 204;

export function getTableDimensions(
  _size: TableSize = 'medium',
  _orientation: TableOrientation = 'horizontal'
): { width: number; height: number } {
  return {
    width: UNIFORM_TABLE_WIDTH,
    height: UNIFORM_TABLE_HEIGHT,
  };
}

export function getTableRect(table: Pick<Table, 'x' | 'y' | 'size' | 'orientation'>, fallbackIndex = 0): Rect {
  const { width, height } = getTableDimensions(table.size, table.orientation);
  const col = fallbackIndex % 3;
  const row = Math.floor(fallbackIndex / 3);
  return {
    x: typeof table.x === 'number' && !Number.isNaN(table.x) ? table.x : CANVAS_PADDING + col * (width + TABLE_GAP),
    y: typeof table.y === 'number' && !Number.isNaN(table.y) ? table.y : CANVAS_PADDING + row * (height + TABLE_GAP),
    width,
    height,
  };
}

export function snapToGrid(value: number, grid = GRID_SNAP): number {
  return Math.max(CANVAS_PADDING, Math.round(value / grid) * grid);
}

export function rectsOverlap(a: Rect, b: Rect, gap = TABLE_GAP): boolean {
  return (
    a.x < b.x + b.width + gap &&
    a.x + a.width + gap > b.x &&
    a.y < b.y + b.height + gap &&
    a.y + a.height + gap > b.y
  );
}

export function hasOverlapWithOthers(candidate: Rect, others: Rect[], gap = TABLE_GAP): boolean {
  return others.some((other) => rectsOverlap(candidate, other, gap));
}

/**
 * Finds the nearest non-overlapping position starting from (preferredX, preferredY).
 * Searches radially around the preferred spot, then scans rows cleanly so tables never overlap.
 */
export function findFreePosition(
  preferredX: number,
  preferredY: number,
  width: number,
  height: number,
  others: Rect[],
  preferredCanvasWidth = 1080
): { x: number; y: number } {
  const baseX = snapToGrid(Math.max(CANVAS_PADDING, preferredX));
  const baseY = snapToGrid(Math.max(CANVAS_PADDING, preferredY));

  const directCandidate: Rect = { x: baseX, y: baseY, width, height };
  if (!hasOverlapWithOthers(directCandidate, others)) {
    return { x: baseX, y: baseY };
  }

  // Radial spiral search around preferred spot
  const step = GRID_SNAP * 2; // 24px
  for (let radius = step; radius <= 480; radius += step) {
    const offsets = [
      { dx: radius, dy: 0 },
      { dx: -radius, dy: 0 },
      { dx: 0, dy: radius },
      { dx: 0, dy: -radius },
      { dx: radius, dy: radius },
      { dx: -radius, dy: radius },
      { dx: radius, dy: -radius },
      { dx: -radius, dy: -radius },
      { dx: radius, dy: step },
      { dx: -radius, dy: step },
      { dx: step, dy: radius },
      { dx: -step, dy: radius },
    ];

    for (const { dx, dy } of offsets) {
      const cx = Math.max(CANVAS_PADDING, baseX + dx);
      const cy = Math.max(CANVAS_PADDING, baseY + dy);
      const testRect: Rect = { x: cx, y: cy, width, height };
      if (!hasOverlapWithOthers(testRect, others)) {
        return { x: cx, y: cy };
      }
    }
  }

  // Fallback: scan cleanly across rows
  const maxScanWidth = Math.max(preferredCanvasWidth, width + CANVAS_PADDING * 2);
  const maxExistingBottom = others.reduce((acc, r) => Math.max(acc, r.y + r.height), 600);
  for (let y = CANVAS_PADDING; y <= maxExistingBottom + height + TABLE_GAP * 2; y += step) {
    for (let x = CANVAS_PADDING; x + width <= maxScanWidth - CANVAS_PADDING; x += step) {
      const testRect: Rect = { x, y, width, height };
      if (!hasOverlapWithOthers(testRect, others)) {
        return { x, y };
      }
    }
  }

  return {
    x: CANVAS_PADDING,
    y: maxExistingBottom + TABLE_GAP,
  };
}

/**
 * Ensures all tables in a salon have valid coordinates and zero overlaps.
 */
export function ensureNonOverlappingSalonTables(
  salonTables: Table[],
  preferredCanvasWidth = 1080
): Table[] {
  const placedRects: Rect[] = [];
  return salonTables.map((table, idx) => {
    const size: TableSize = 'medium';
    const orientation: TableOrientation = 'horizontal';
    const { width, height } = getTableDimensions(size, orientation);

    const hasValidCoords = typeof table.x === 'number' && typeof table.y === 'number';
    const preferred = hasValidCoords
      ? { x: table.x as number, y: table.y as number }
      : {
          x: CANVAS_PADDING + (idx % 3) * (width + TABLE_GAP),
          y: CANVAS_PADDING + Math.floor(idx / 3) * (height + TABLE_GAP),
        };

    const candidate: Rect = { x: preferred.x, y: preferred.y, width, height };
    const finalPos = hasOverlapWithOthers(candidate, placedRects)
      ? findFreePosition(preferred.x, preferred.y, width, height, placedRects, preferredCanvasWidth)
      : { x: Math.max(CANVAS_PADDING, preferred.x), y: Math.max(CANVAS_PADDING, preferred.y) };

    placedRects.push({ x: finalPos.x, y: finalPos.y, width, height });
    return {
      ...table,
      size,
      orientation,
      x: finalPos.x,
      y: finalPos.y,
    };
  });
}

/**
 * Automatically packs all tables in a salon into balanced non-overlapping rows
 * adapting to the number of tables and current viewport width.
 */
export function autoDistributeTables(salonTables: Table[], viewportWidth: number): Table[] {
  if (salonTables.length === 0) return [];

  const targetRowWidth = Math.max(780, viewportWidth - CANVAS_PADDING * 2);
  const sorted = [...salonTables].sort((a, b) => a.number - b.number);

  let cursorX = CANVAS_PADDING;
  let cursorY = CANVAS_PADDING;
  let rowMaxHeight = 0;

  return sorted.map((table) => {
    const size: TableSize = 'medium';
    const orientation: TableOrientation = 'horizontal';
    const { width, height } = getTableDimensions(size, orientation);

    if (cursorX > CANVAS_PADDING && cursorX + width > targetRowWidth + CANVAS_PADDING) {
      cursorX = CANVAS_PADDING;
      cursorY += rowMaxHeight + TABLE_GAP;
      rowMaxHeight = 0;
    }

    const updated: Table = {
      ...table,
      size,
      orientation,
      x: cursorX,
      y: cursorY,
    };

    cursorX += width + TABLE_GAP;
    rowMaxHeight = Math.max(rowMaxHeight, height);
    return updated;
  });
}

export function computeCanvasBounds(
  salonTables: Table[],
  minWidth = 960,
  minHeight = 560
): { width: number; height: number } {
  if (salonTables.length === 0) {
    return { width: minWidth, height: minHeight };
  }

  let maxRight = minWidth;
  let maxBottom = minHeight;

  salonTables.forEach((table, idx) => {
    const rect = getTableRect(table, idx);
    maxRight = Math.max(maxRight, rect.x + rect.width + CANVAS_PADDING * 2);
    maxBottom = Math.max(maxBottom, rect.y + rect.height + CANVAS_PADDING * 2);
  });

  return {
    width: Math.ceil(maxRight),
    height: Math.ceil(maxBottom),
  };
}
