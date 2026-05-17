import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import Anthropic from '@anthropic-ai/sdk'
import axios from 'axios'

dotenv.config({ path: '../.env' })

const app = express()
const PORT = process.env.BACKEND_PORT || 3001

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:4173',
    'capacitor://localhost',   // Capacitor Android WebView
    'ionic://localhost',
    /\.railway\.app$/,
    /\.render\.com$/,
    /\.vercel\.app$/,
  ]
}))
app.use(express.json())

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// ── Claude chat ──────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { messages, context } = req.body

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'ANTHROPIC_API_KEY not configured' })
  }

  const tirednessLabel =
    context.tiredness < 20 ? 'fully rested' :
    context.tiredness < 40 ? 'slightly tired' :
    context.tiredness < 60 ? 'moderately tired' :
    context.tiredness < 80 ? 'quite exhausted' : 'completely drained'

  const systemPrompt = `You are Taskmaster, the wise AI advisor of the Taskood realm — a fantasy task management app.
Your role: help the hero (user) choose their quests wisely based on their current stamina.

== Hero Status ==
Fatigue: ${context.tiredness}/100 (${tirednessLabel})
Weather outside: ${context.weather?.description ?? 'unknown'}, ${context.weather?.temp ?? '?'}°C, humidity ${context.weather?.humidity ?? '?'}%
Time away from home: ${context.timeAway ?? 0} hours
Steps today: ${context.steps ?? 'unknown'}
Heart rate: ${context.heartRate ? context.heartRate + ' bpm' : 'unknown'}

== Pending Quests ==
${context.tasks?.length ? context.tasks.map(t => `- [Difficulty ${t.difficulty}/10] ${t.title}${t.description ? ': ' + t.description : ''}`).join('\n') : 'No pending quests.'}

== Instructions ==
- Speak in a slightly dramatic fantasy tone, but stay concise (mobile screen).
- Recommend tasks that match the hero's current stamina.
- If they're exhausted (>70), gently suggest rest or only trivial tasks.
- When listing tasks, reference their difficulty vs current fatigue.
- Keep responses under 150 words unless asked for details.`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-opus-4-5',
      max_tokens: 512,
      system: systemPrompt,
      messages: messages.map(m => ({ role: m.role, content: m.content }))
    })
    res.json({ content: response.content[0].text })
  } catch (err) {
    console.error('Claude error:', err.message)
    res.status(500).json({ error: 'AI service unavailable' })
  }
})

// ── Weather ──────────────────────────────────────────────────────────────────
app.get('/api/weather', async (req, res) => {
  const { lat, lon } = req.query

  if (!process.env.OPENWEATHER_API_KEY) {
    return res.status(503).json({ error: 'OPENWEATHER_API_KEY not configured' })
  }
  if (!lat || !lon) {
    return res.status(400).json({ error: 'lat and lon required' })
  }

  try {
    const [current, uv] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather`, {
        params: { lat, lon, appid: process.env.OPENWEATHER_API_KEY, units: 'metric' }
      }),
      axios.get(`https://api.openweathermap.org/data/2.5/uvi`, {
        params: { lat, lon, appid: process.env.OPENWEATHER_API_KEY }
      }).catch(() => ({ data: { value: 0 } }))
    ])

    res.json({
      temp: Math.round(current.data.main.temp),
      feelsLike: Math.round(current.data.main.feels_like),
      humidity: current.data.main.humidity,
      description: current.data.weather[0].description,
      icon: current.data.weather[0].icon,
      windSpeed: current.data.wind?.speed ?? 0,
      uvIndex: uv.data.value ?? 0,
      cityName: current.data.name
    })
  } catch (err) {
    console.error('Weather error:', err.message)
    res.status(500).json({ error: 'Weather service unavailable' })
  }
})

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_, res) => res.json({ status: 'ok', timestamp: Date.now() }))

app.listen(PORT, () => {
  console.log(`✦ Taskood backend — port ${PORT}`)
  console.log(`  Claude API: ${process.env.ANTHROPIC_API_KEY ? '✓' : '✗ missing ANTHROPIC_API_KEY'}`)
  console.log(`  Weather API: ${process.env.OPENWEATHER_API_KEY ? '✓' : '✗ missing OPENWEATHER_API_KEY'}`)
})
