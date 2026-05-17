import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

const STORAGE_KEY = 'taskood_tiredness'

export const useTirednessStore = defineStore('tiredness', () => {
  const weather    = ref(null)
  const timeAway   = ref(0)       // hours
  const steps      = ref(0)
  const heartRate  = ref(0)       // bpm, 0 = unknown
  const manualOverride = ref(null) // null = auto-calculated
  const departedAt = ref(null)    // timestamp when user left home
  const loading    = ref(false)
  const weatherError = ref(null)

  // Restore persisted values
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved) {
      timeAway.value   = saved.timeAway   ?? 0
      steps.value      = saved.steps      ?? 0
      heartRate.value  = saved.heartRate  ?? 0
      departedAt.value = saved.departedAt ?? null
      manualOverride.value = saved.manualOverride ?? null
    }
  } catch { /* ignore */ }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      timeAway: timeAway.value, steps: steps.value, heartRate: heartRate.value,
      departedAt: departedAt.value, manualOverride: manualOverride.value
    }))
  }

  // ── Score calculation ───────────────────────────────────────
  const score = computed(() => {
    if (manualOverride.value !== null) return manualOverride.value

    let s = 0

    // Weather (0–25 pts)
    if (weather.value) {
      const tempDev = Math.abs((weather.value.feelsLike ?? weather.value.temp) - 20)
      s += Math.min(tempDev * 0.6, 12)
      if (weather.value.humidity > 65) s += Math.min((weather.value.humidity - 65) * 0.35, 10)
      if (weather.value.uvIndex > 5)   s += Math.min((weather.value.uvIndex - 5) * 1.2, 8)
    }

    // Time away (0–35 pts)
    s += Math.min(timeAway.value * 4.5, 35)

    // Steps (0–25 pts)
    const st = steps.value
    if      (st < 2000)  s += 0
    else if (st < 5000)  s += 8
    else if (st < 8000)  s += 15
    else if (st < 12000) s += 20
    else                 s += 25

    // Heart rate (0–15 pts)
    const hr = heartRate.value
    if      (hr <= 0)   s += 0   // unknown
    else if (hr < 75)   s += 0
    else if (hr < 90)   s += 5
    else if (hr < 110)  s += 10
    else                s += 15

    return Math.min(Math.round(s), 100)
  })

  const label = computed(() => {
    const s = score.value
    if (s < 20) return 'Full Power'
    if (s < 40) return 'Slightly Weary'
    if (s < 60) return 'Fatigued'
    if (s < 80) return 'Exhausted'
    return 'Drained'
  })

  const color = computed(() => {
    const s = score.value
    if (s < 20) return '#81c784'
    if (s < 40) return '#aed581'
    if (s < 60) return '#ffd54f'
    if (s < 80) return '#ff8a65'
    return '#ef5350'
  })

  const maxRecommendedDifficulty = computed(() =>
    Math.max(1, Math.ceil(10 * (1 - score.value / 100)))
  )

  // ── Actions ─────────────────────────────────────────────────
  function recordDeparture() {
    departedAt.value = Date.now()
    persist()
  }

  function updateTimeAway() {
    if (departedAt.value) {
      timeAway.value = Math.round((Date.now() - departedAt.value) / 3600000 * 10) / 10
    }
    persist()
  }

  function setSteps(n) { steps.value = n; persist() }
  function setHeartRate(bpm) { heartRate.value = bpm; persist() }
  function setManualOverride(v) { manualOverride.value = v; persist() }
  function clearManualOverride() { manualOverride.value = null; persist() }

  async function fetchWeather(lat, lon) {
    loading.value = true
    weatherError.value = null
    try {
      const { data } = await api.get('/api/weather', { params: { lat, lon } })
      weather.value = data
    } catch (err) {
      weatherError.value = err.response?.data?.error ?? 'Could not fetch weather'
    } finally {
      loading.value = false
    }
  }

  return {
    weather, timeAway, steps, heartRate, manualOverride, departedAt,
    loading, weatherError,
    score, label, color, maxRecommendedDifficulty,
    recordDeparture, updateTimeAway, setSteps, setHeartRate,
    setManualOverride, clearManualOverride, fetchWeather,
  }
})
