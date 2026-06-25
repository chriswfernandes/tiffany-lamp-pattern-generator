import express from 'express'
import multer from 'multer'
import Anthropic from '@anthropic-ai/sdk'
import { readFileSync } from 'fs'

const app = express()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } })
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

app.use(express.json())

app.post('/api/generate', upload.single('image'), async (req, res) => {
  try {
    const { shapeDescription, patternStyle, colorPalette } = req.body
    const imageFile = req.file

    const userContent = []

    if (imageFile) {
      userContent.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: imageFile.mimetype,
          data: imageFile.buffer.toString('base64'),
        },
      })
    }

    const prompt = buildPrompt(shapeDescription, patternStyle, colorPalette, !!imageFile)
    userContent.push({ type: 'text', text: prompt })

    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')

    const stream = anthropic.messages.stream({
      model: 'claude-opus-4-8',
      max_tokens: 16000,
      thinking: { type: 'adaptive' },
      messages: [{ role: 'user', content: userContent }],
    })

    let fullText = ''
    stream.on('text', (text) => {
      fullText += text
      res.write(`data: ${JSON.stringify({ type: 'text', text })}\n\n`)
    })

    stream.on('finalMessage', () => {
      const svgMatch = fullText.match(/<svg[\s\S]*<\/svg>/i)
      const svg = svgMatch ? svgMatch[0] : null
      res.write(`data: ${JSON.stringify({ type: 'done', svg })}\n\n`)
      res.end()
    })

    stream.on('error', (err) => {
      res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`)
      res.end()
    })
  } catch (err) {
    console.error(err)
    if (!res.headersSent) {
      res.status(500).json({ error: err.message })
    }
  }
})

function buildPrompt(shapeDescription, patternStyle, colorPalette, hasImage) {
  const shapeContext = hasImage
    ? `I've provided an image showing the lamp shape. Use this as reference for the overall silhouette and proportions.`
    : `The lamp shape is: ${shapeDescription || 'a classic Tiffany dome lamp shade'}.`

  const paletteText = colorPalette
    ? `Use this color palette: ${colorPalette}.`
    : 'Use rich, jewel-toned stained glass colors typical of Tiffany lamps (deep blues, emerald greens, ruby reds, amber yellows, and violet purples).'

  return `You are an expert Tiffany lamp pattern designer. Create a beautiful stained glass SVG pattern for a Tiffany-style lamp.

${shapeContext}

Pattern style: ${patternStyle || 'floral with dragonflies'}.
${paletteText}

Generate a complete, valid SVG that:
1. Represents the lamp shade silhouette as a clipping region or outer shape
2. Contains authentic Tiffany-style stained glass segments with lead came lines (dark/black strokes, 2-3px)
3. Uses the pattern style to create natural, organic motifs (flowers, leaves, dragonflies, geometric borders, etc.)
4. Has colored glass panels using semi-transparent fills to simulate real stained glass
5. Includes subtle light/shadow gradients on glass panels to add depth
6. Is viewBox="0 0 800 600" with width="800" height="600"
7. The lamp shade should fill most of the SVG canvas

Return ONLY the raw SVG code, starting with <svg and ending with </svg>. No explanation, no markdown code blocks.`
}

app.listen(3001, () => console.log('Server running on port 3001'))
