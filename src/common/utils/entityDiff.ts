export function entityDiff<T>(original: T, target: T): Partial<T> {
  let diff: Partial<T> = {};

  for (const key in original) {
    if (original[key] !== target[key]) {
      diff[key] = target[key];
    }
  }

  if (Object.keys(diff).length === 0) {
    throw new Error('No difference found.');
  }

  return diff;
}
