const HEX_COLOR = /^#[0-9a-f]{6}$/i
const ALPHA_MAX = 255
const HEX_RADIX = 16
const HEX_BYTE_LENGTH = 2

export function withAlpha(hex: string, alpha: number): string {
  if (!HEX_COLOR.test(hex)) {
    return hex
  }
  const byte = Math.round(Math.min(1, Math.max(0, alpha)) * ALPHA_MAX)
  return `${hex}${byte.toString(HEX_RADIX).padStart(HEX_BYTE_LENGTH, '0')}`
}
