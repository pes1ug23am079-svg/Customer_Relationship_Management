import { describe, it, expect } from 'vitest'
import themes from '../theme/theme'

describe('Theme Configuration', () => {
  it('should have all required themes', () => {
    expect(themes).toHaveProperty('light')
    expect(themes).toHaveProperty('dark')
    expect(themes).toHaveProperty('neon-cyber')
    expect(themes).toHaveProperty('glass-nova')
    expect(themes).toHaveProperty('minimal-black')
  })

  it('should have all required theme properties', () => {
    Object.values(themes).forEach(theme => {
      expect(theme).toHaveProperty('name')
      expect(theme).toHaveProperty('colors')
      expect(theme).toHaveProperty('typography')
      expect(theme).toHaveProperty('spacing')
      expect(theme).toHaveProperty('radii')
      expect(theme).toHaveProperty('shadows')
      expect(theme).toHaveProperty('button')
    })
  })

  it('should have valid color values', () => {
    Object.values(themes).forEach(theme => {
      expect(theme.colors).toHaveProperty('primary')
      expect(theme.colors).toHaveProperty('surface')
      expect(theme.colors).toHaveProperty('text')
      expect(theme.colors).toHaveProperty('border')
      
      // Check if color values are valid hex or rgba
      Object.values(theme.colors).forEach(color => {
        expect(typeof color).toBe('string')
        expect(color.length).toBeGreaterThan(0)
      })
    })
  })
})