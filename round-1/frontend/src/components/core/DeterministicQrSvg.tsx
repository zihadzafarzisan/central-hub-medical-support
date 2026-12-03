import React, { useMemo } from 'react';

interface DeterministicQrSvgProps {
  value: string;
  size?: number;
  className?: string;
  fgColor?: string;
  bgColor?: string;
}

const GRID_SIZE = 21;

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderModule(row: number, col: number): boolean | null {
  const inBox = (r0: number, c0: number): boolean | null => {
    const dr = row - r0;
    const dc = col - c0;
    if (dr < -1 || dr > 7 || dc < -1 || dc > 7) return null;
    // White quiet border around finder
    if (dr === -1 || dr === 7 || dc === -1 || dc === 7) return false;
    // Outer black border
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    // Inner white ring
    if (dr === 1 || dr === 5 || dc === 1 || dc === 5) return false;
    // 3x3 center square
    return true;
  };

  const tl = inBox(0, 0);
  if (tl !== null) return tl;
  const tr = inBox(0, GRID_SIZE - 7);
  if (tr !== null) return tr;
  const bl = inBox(GRID_SIZE - 7, 0);
  if (bl !== null) return bl;
  return null;
}

export const DeterministicQrSvg: React.FC<DeterministicQrSvgProps> = ({
  value,
  size = 112,
  className = '',
  fgColor = '#0f172a',
  bgColor = '#ffffff',
}) => {
  const cells = useMemo(() => {
    let state = hashSeed(value || 'SS-BD-2026-0000') || 1337;
    const nextBit = () => {
      // xorshift32
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return ((state >>> 0) & 1) === 1;
    };

    const matrix: { r: number; c: number }[] = [];
    for (let r = 0; r < GRID_SIZE; r += 1) {
      for (let c = 0; c < GRID_SIZE; c += 1) {
        const finder = isFinderModule(r, c);
        if (finder !== null) {
          if (finder) matrix.push({ r, c });
          continue;
        }
        // Timing patterns along row 6 and col 6
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) matrix.push({ r, c });
          continue;
        }
        // Fixed dark module beside bottom-left finder (standard QR spec)
        if (r === GRID_SIZE - 8 && c === 8) {
          matrix.push({ r, c });
          continue;
        }
        // Deterministic payload module
        const mix = nextBit();
        const extra = ((r * 7 + c * 13 + value.length) % 5 === 0) ? true : false;
        if (mix || extra) {
          matrix.push({ r, c });
        }
      }
    }
    return matrix;
  }, [value]);

  const quietZone = 2;
  const viewBoxSize = GRID_SIZE + quietZone * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={`Patient ID QR Code for ${value}`}
      className={className}
      shapeRendering="crispEdges"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill={bgColor} rx="1.2" />
      {cells.map((cell) => (
        <rect
          key={`${cell.r}-${cell.c}`}
          x={cell.c + quietZone}
          y={cell.r + quietZone}
          width={1}
          height={1}
          fill={fgColor}
        />
      ))}
    </svg>
  );
};
