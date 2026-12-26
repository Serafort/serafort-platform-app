// Digits are '0'-'9' then 'a'-'z', the alphabet the backend accepts for a solution.
export const CODE_0 = 48;
const CODE_9 = 57;
const CODE_A = 97;
const CODE_Z = 122;

/**
 * Steps the base-36 counter held in `digits[0..length)` in place and returns its new length.
 * When every digit wraps the counter grows by one digit and restarts at zeros, so a string is never
 * produced twice ("z" is followed by "00", which is not "0").
 */
export function increment(digits: Uint8Array, length: number): number {
  for (let i = length - 1; i >= 0; i--) {
    const code = digits[i];
    if (code === CODE_Z) {
      digits[i] = CODE_0;
    } else {
      digits[i] = code === CODE_9 ? CODE_A : code + 1;
      return length;
    }
  }
  digits.fill(CODE_0, 0, length + 1);
  return length + 1;
}
