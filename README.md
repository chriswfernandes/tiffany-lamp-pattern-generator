# Tiffany Lamp Pattern Generator

An AI-powered web app that generates stained glass patterns for Tiffany-style lamps using Claude.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set your Anthropic API key:
   ```bash
   cp .env.example .env
   # Edit .env and add your ANTHROPIC_API_KEY
   ```

3. Start the development server:
   ```bash
   ANTHROPIC_API_KEY=your_key npm run dev
   ```

The app runs at http://localhost:5173 with the API backend on port 3001.

## Usage

1. **Lamp Shape** — Describe your lamp shape in text, or upload a reference image
2. **Pattern & Colors** — Choose a pattern style (floral, geometric, etc.) and color palette
3. Click **Generate Pattern** — Claude will create a unique SVG stained glass design
4. Download or copy the generated SVG

## Architecture

- **Frontend**: React + Vite
- **Backend**: Express.js (proxies Claude API calls, keeps API key server-side)
- **AI**: Claude (`claude-opus-4-8`) with adaptive thinking + streaming
