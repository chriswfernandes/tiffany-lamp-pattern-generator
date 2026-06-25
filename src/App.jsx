import { useState, useRef } from 'react'
import ShapePanel from './components/ShapePanel.jsx'
import PatternPanel from './components/PatternPanel.jsx'
import ResultPanel from './components/ResultPanel.jsx'
import './App.css'

export default function App() {
  const [shapeDescription, setShapeDescription] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [patternStyle, setPatternStyle] = useState('floral with dragonflies')
  const [colorPalette, setColorPalette] = useState('')
  const [svg, setSvg] = useState(null)
  const [status, setStatus] = useState('idle') // idle | generating | done | error
  const [streamText, setStreamText] = useState('')
  const abortRef = useRef(null)

  async function generate() {
    setStatus('generating')
    setSvg(null)
    setStreamText('')

    const formData = new FormData()
    formData.append('shapeDescription', shapeDescription)
    formData.append('patternStyle', patternStyle)
    formData.append('colorPalette', colorPalette)
    if (imageFile) formData.append('image', imageFile)

    try {
      const res = await fetch('/api/generate', { method: 'POST', body: formData })
      if (!res.ok) throw new Error(`Server error: ${res.status}`)

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = JSON.parse(line.slice(6))
          if (data.type === 'text') setStreamText(t => t + data.text)
          if (data.type === 'done') {
            setSvg(data.svg)
            setStatus('done')
          }
          if (data.type === 'error') {
            setStatus('error')
            setStreamText(data.message)
          }
        }
      }
    } catch (err) {
      setStatus('error')
      setStreamText(err.message)
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-ornament">✦</div>
        <h1>Tiffany Lamp Pattern Generator</h1>
        <div className="header-ornament">✦</div>
      </header>

      <main className="app-main">
        <div className="controls-column">
          <ShapePanel
            description={shapeDescription}
            onDescriptionChange={setShapeDescription}
            imagePreview={imagePreview}
            onImageChange={(file, preview) => { setImageFile(file); setImagePreview(preview) }}
          />
          <PatternPanel
            patternStyle={patternStyle}
            onPatternStyleChange={setPatternStyle}
            colorPalette={colorPalette}
            onColorPaletteChange={setColorPalette}
          />
          <button
            className="generate-btn"
            onClick={generate}
            disabled={status === 'generating'}
          >
            {status === 'generating' ? 'Generating…' : '✦ Generate Pattern'}
          </button>
        </div>

        <div className="result-column">
          <ResultPanel svg={svg} status={status} streamText={streamText} />
        </div>
      </main>
    </div>
  )
}
