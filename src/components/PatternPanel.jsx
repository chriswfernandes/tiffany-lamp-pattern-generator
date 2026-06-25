import './Panel.css'

const PATTERN_STYLES = [
  'Floral with dragonflies',
  'Wisteria clusters',
  'Peacock feathers',
  'Geometric Art Nouveau',
  'Roses and vines',
  'Autumn leaves',
  'Peonies and butterflies',
  'Water lilies',
  'Grapevines',
  'Abstract geometric',
]

const COLOR_PALETTES = [
  { label: 'Jewel tones (classic Tiffany)', value: 'deep cobalt blue, emerald green, ruby red, amber yellow, amethyst purple' },
  { label: 'Spring garden', value: 'soft pink, mint green, lavender, ivory, pale yellow' },
  { label: 'Sunset', value: 'fiery orange, deep red, golden yellow, purple-blue twilight' },
  { label: 'Ocean depths', value: 'deep navy, turquoise, seafoam green, pearl white, coral' },
  { label: 'Autumn forest', value: 'burnt orange, deep red, golden brown, olive green, cream' },
]

export default function PatternPanel({ patternStyle, onPatternStyleChange, colorPalette, onColorPaletteChange }) {
  return (
    <section className="panel">
      <h2 className="panel-title">
        <span className="panel-icon">◈</span> Pattern & Colors
      </h2>

      <label className="field-label">Pattern style</label>
      <div className="style-grid">
        {PATTERN_STYLES.map(style => (
          <button
            key={style}
            className={`style-chip ${patternStyle === style ? 'active' : ''}`}
            onClick={() => onPatternStyleChange(style)}
          >
            {style}
          </button>
        ))}
      </div>

      <label className="field-label" style={{ marginTop: '1rem' }}>Custom style (optional)</label>
      <input
        className="field-input"
        type="text"
        placeholder="e.g. Cherry blossoms with cranes"
        value={PATTERN_STYLES.includes(patternStyle) ? '' : patternStyle}
        onChange={e => onPatternStyleChange(e.target.value)}
      />

      <label className="field-label" style={{ marginTop: '1rem' }}>Color palette</label>
      <select
        className="field-select"
        value={colorPalette}
        onChange={e => onColorPaletteChange(e.target.value)}
      >
        <option value="">Classic Tiffany jewel tones (default)</option>
        {COLOR_PALETTES.map(p => (
          <option key={p.value} value={p.value}>{p.label}</option>
        ))}
      </select>

      <label className="field-label" style={{ marginTop: '0.75rem' }}>Custom palette (optional)</label>
      <input
        className="field-input"
        type="text"
        placeholder="e.g. deep indigo, gold, ivory"
        value={colorPalette && !COLOR_PALETTES.find(p => p.value === colorPalette) ? colorPalette : ''}
        onChange={e => onColorPaletteChange(e.target.value)}
      />
    </section>
  )
}
