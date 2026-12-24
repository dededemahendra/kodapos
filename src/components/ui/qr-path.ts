import qrcode from 'qrcode-generator';

type Dark = (x: number, y: number) => boolean;

const R = 0.5;

/** A quarter circle from where the pen is to (x, y). */
const arc = (x: number, y: number, sweep = 1) => `A${R} ${R} 0 0 ${sweep} ${x} ${y}`;

/**
 * One path for all the modules. A dark module rounds each corner that has
 * nothing beside it, so neighbours flow together; a light module fills in the
 * inside corner where three dark ones meet around it.
 */
export function modulesPath(dark: Dark, size: number): string {
  let d = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const up = dark(x, y - 1);
      const down = dark(x, y + 1);
      const left = dark(x - 1, y);
      const right = dark(x + 1, y);
      const l = x;
      const t = y;
      const r = x + 1;
      const b = y + 1;

      if (dark(x, y)) {
        d += !up && !left ? `M${l + R} ${t}` : `M${l} ${t}`;
        d += !up && !right ? `H${r - R}${arc(r, t + R)}` : `H${r}`;
        d += !down && !right ? `V${b - R}${arc(r - R, b)}` : `V${b}`;
        d += !down && !left ? `H${l + R}${arc(l, b - R)}` : `H${l}`;
        d += !up && !left ? `V${t + R}${arc(l + R, t)}Z` : 'Z';
        continue;
      }
      if (up && left && dark(x - 1, y - 1)) {
        d += `M${l} ${t}H${l + R}${arc(l, t + R, 0)}Z`;
      }
      if (up && right && dark(x + 1, y - 1)) {
        d += `M${r} ${t}V${t + R}${arc(r - R, t, 0)}Z`;
      }
      if (down && right && dark(x + 1, y + 1)) {
        d += `M${r} ${b}H${r - R}${arc(r, b - R, 0)}Z`;
      }
      if (down && left && dark(x - 1, y + 1)) {
        d += `M${l} ${b}V${b - R}${arc(l + R, b, 0)}Z`;
      }
    }
  }
  return d;
}

/** The code for `value`: its width in modules, the dots, and the corner squares. */
export function qrShape(value: string) {
  const code = qrcode(0, 'M');
  code.addData(value);
  code.make();
  const size = code.getModuleCount();
  const finders: [number, number][] = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ];
  const inFinder = (x: number, y: number) =>
    finders.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const dark: Dark = (x, y) =>
    x >= 0 && y >= 0 && x < size && y < size && !inFinder(x, y) && code.isDark(y, x);

  return { size, finders, modules: modulesPath(dark, size) };
}
