import { useMemo } from 'react';
import { qrShape } from '~/components/ui/qr-path';

/** The quiet zone scanners need around a code, in modules. */
const MARGIN = 4;

/** A QR code with rounded dots and corner squares, in the current text colour. */
export function RoundedQr({ value, size }: { value: string; size: number }) {
  const shape = useMemo(() => qrShape(value), [value]);
  const box = shape.size + MARGIN * 2;

  return (
    <svg
      role="img"
      aria-label={value}
      width={size}
      height={size}
      viewBox={`${-MARGIN} ${-MARGIN} ${box} ${box}`}
      fill="currentColor"
    >
      <path d={shape.modules} />
      {shape.finders.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect
            x={0.5}
            y={0.5}
            width={6}
            height={6}
            rx={1.75}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
          />
          <rect x={2} y={2} width={3} height={3} rx={1} />
        </g>
      ))}
    </svg>
  );
}
