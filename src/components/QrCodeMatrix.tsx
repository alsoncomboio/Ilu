import React from 'react';

interface QrCodeMatrixProps {
  value: string;
  size?: number;
}

/**
 * Generates a deterministic 21x21 QR-style matrix from any string payload
 * with standard finder patterns in the three corners.
 */
export const QrCodeMatrix: React.FC<QrCodeMatrixProps> = ({ value, size = 168 }) => {
  const gridSize = 21;

  const isFinderCell = (r: number, c: number, topR: number, leftC: number): boolean | null => {
    const dr = r - topR;
    const dc = c - leftC;
    if (dr < 0 || dr > 6 || dc < 0 || dc > 6) return null;
    if (dr === 0 || dr === 6 || dc === 0 || dc === 6) return true;
    if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) return true;
    return false;
  };

  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells: boolean[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(false));

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const f1 = isFinderCell(r, c, 0, 0);
      const f2 = isFinderCell(r, c, 0, gridSize - 7);
      const f3 = isFinderCell(r, c, gridSize - 7, 0);

      if (f1 !== null) {
        cells[r][c] = f1;
      } else if (f2 !== null) {
        cells[r][c] = f2;
      } else if (f3 !== null) {
        cells[r][c] = f3;
      } else if ((r === 7 && c < 8) || (c === 7 && r < 8) || (r === 7 && c >= gridSize - 8) || (c === gridSize - 8 && r < 8) || (r === gridSize - 8 && c < 8) || (c === 7 && r >= gridSize - 8)) {
        cells[r][c] = false;
      } else if (r === 6 || c === 6) {
        cells[r][c] = (r + c) % 2 === 0;
      } else {
        const idx = r * gridSize + c;
        const charCode = value.charCodeAt(idx % Math.max(1, value.length)) || 71;
        const bit = ((hash ^ (idx * 2654435761) ^ (charCode * 374761393)) >>> (idx % 16)) & 1;
        cells[r][c] = bit === 1;
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize + 2} ${gridSize + 2}`}
      role="img"
      aria-label="Código QR do Cartão Digital do Aluno"
      className="bg-white p-2 border border-stone-200 rounded-lg"
    >
      <rect width={gridSize + 2} height={gridSize + 2} fill="#FFFFFF" />
      {cells.map((row, rIdx) =>
        row.map((filled, cIdx) =>
          filled ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx + 1}
              y={rIdx + 1}
              width={1}
              height={1}
              fill="#1C1917"
            />
          ) : null
        )
      )}
    </svg>
  );
};
