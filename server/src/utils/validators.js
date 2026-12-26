export function isValidNameNoDigits(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length >= 2 && !/\d/.test(trimmed);
}

export function isValidMobile10(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return false;
  return /^\d{10}$/.test(String(value).trim());
}

export function isNonNegativeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0;
}

export function isPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}
