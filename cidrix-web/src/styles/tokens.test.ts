import { describe, expect, it } from 'vitest'
import tokens from './tokens.css?raw'

function luminance(token: string) {
  const hex = new RegExp(`--cidrix-color-${token}: #([a-f0-9]{6})`, 'i').exec(tokens)?.[1]
  if (!hex) throw new Error(`Falta el token de color ${token}`)
  const channels = [0, 2, 4].map((offset) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

describe('contraste del texto secundario', () => {
  it.each(['surface', 'surface-muted', 'background'])('alcanza 4.5:1 sobre %s sin opacidad', (surface) => {
    const foreground = luminance('foreground-muted')
    const background = luminance(surface)
    const contrast = (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05)
    expect(contrast).toBeGreaterThanOrEqual(4.5)
  })
})
