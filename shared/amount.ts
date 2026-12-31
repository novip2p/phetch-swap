/** Keeps only digits and a single dot, max 9 integer digits and 6 decimals. */
export function sanitizeAmount(value: string): string {
  let v = value.replace(/[^\d.]/g, '');
  const firstDot = v.indexOf('.');
  if (firstDot !== -1) {
    const int = v.slice(0, firstDot).slice(0, 9);
    const dec = v.slice(firstDot + 1).replace(/\./g, '').slice(0, 6);
    v = `${int}.${dec}`;
  } else {
    v = v.slice(0, 9);
  }
  return v;
}
