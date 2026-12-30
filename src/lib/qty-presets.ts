export function getQuantityPresets(
  minOrderKg: number,
  availableKg: number,
): number[] {
  if (minOrderKg <= 0 || availableKg < minOrderKg) {
    return [];
  }

  const presets = [minOrderKg, minOrderKg * 2, minOrderKg * 5, minOrderKg * 10];

  return [...new Set(presets)]
    .filter((quantity) => quantity <= availableKg)
    .sort((a, b) => a - b);
}
