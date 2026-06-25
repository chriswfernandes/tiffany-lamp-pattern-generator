import { useState } from 'react'
import './ResultPanel.css'

export default function ResultPanel({ svg, status, streamText }) {
  const [copied, setCopied] = useState(false)

  function copysvg() {
    if (!svg) return
    navigator.clipboard.writeText(svg)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function downloadSvg() {
    if (!svg) return
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'tiffany-pattern.svg'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="result-panel">
      {status === 'idle' && (
        <div className="result-empty">
          <div className="empty-lamp">🪔</div>
          <p>Configure your lamp shape and pattern style,<br />then click <strong>Generate Pattern</strong>.</p>
        </div>
      )}

      {status === 'generating' && !svg && (
        <div className="result-generating">
          <div className="spinner" />
          <p>Claude is designing your stained glass pattern…</p>
          {streamText && (
            <div className="stream-preview">
              {streamText.slice(-500)}
            </div>
          )}
        </div>
      )}

      {status === 'error' && (
        <div className="result-error">
          <p>⚠ Error generating pattern:</p>
          <pre>{streamText}</pre>
          <p style={{ marginTop: '1rem', color: 'var(--text2)', fontSize: '0.9rem' }}>
            Make sure the <code>ANTHROPIC_API_KEY</code> environment variable is set.
          </p>
        </div>
      )}

      {svg && (
        <div className="result-success">
          <div className="result-toolbar">
            <span className="result-label">✦ Your Tiffany Pattern</span>
            <div className="result-actions">
              <button className="action-btn" onClick={copysvg}>{copied ? '✓ Copied!' : 'Copy SVG'}</button>
              <button className="action-btn primary" onClick={downloadSvg}>↓ Download SVG</button>
            </div>
          </div>
          <div className="svg-container" dangerouslySetInnerHTML={{ __html: svg }} />
        </div>
      )}
    </div>
  )
}
