export function generateSku(categoryCode = 'GEN'): string {
  const cleanCode = categoryCode
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, 'X');
  const timestampPart = Date.now().toString(36).toUpperCase().slice(-4);
  const randomPart = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `RNV-${cleanCode}-${timestampPart}${randomPart}`;
}
