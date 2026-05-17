import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'taskood_location'
const DEFAULT_RADIUS_M = 200

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export const useLocationStore = defineStore('location', () => {
  const homeCoords  = ref(null)   // { lat, lon }
  const homeRadius  = ref(DEFAULT_RADIUS_M)
  const currentPos  = ref(null)   // { lat, lon, accuracy }
  const isAtHome    = ref(false)
  const wasAway     = ref(false)  // used to detect arrival transition
  const justArrived = ref(false)  // triggers the popup
  const permission  = ref('prompt') // 'prompt' | 'granted' | 'denied'
  const watchId     = ref(null)

  // Load persisted home
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved) {
      homeCoords.value = saved.homeCoords ?? null
      homeRadius.value = saved.homeRadius ?? DEFAULT_RADIUS_M
    }
  } catch { /* ignore */ }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      homeCoords: homeCoords.value,
      homeRadius: homeRadius.value
    }))
  }

  const distanceFromHome = computed(() => {
    if (!homeCoords.value || !currentPos.value) return null
    return Math.round(haversineMeters(
      currentPos.value.lat, currentPos.value.lon,
      homeCoords.value.lat, homeCoords.value.lon
    ))
  })

  function setHome(lat, lon, radiusM = homeRadius.value) {
    homeCoords.value  = { lat, lon }
    homeRadius.value  = radiusM
    persist()
  }

  function setHomeRadius(m) { homeRadius.value = m; persist() }

  function setHomeToCurrentPosition() {
    if (currentPos.value) {
      setHome(currentPos.value.lat, currentPos.value.lon)
      return true
    }
    return false
  }

  function _onPosition(pos) {
    const lat = pos.coords.latitude
    const lon = pos.coords.longitude
    currentPos.value = { lat, lon, accuracy: Math.round(pos.coords.accuracy) }

    if (!homeCoords.value) return

    const dist = haversineMeters(lat, lon, homeCoords.value.lat, homeCoords.value.lon)
    const nowAtHome = dist <= homeRadius.value

    // Detect arrival: was outside, now inside
    if (!isAtHome.value && nowAtHome && wasAway.value) {
      justArrived.value = true
    }
    if (!nowAtHome) wasAway.value = true
    isAtHome.value = nowAtHome
  }

  async function startWatching() {
    if (!('geolocation' in navigator)) {
      permission.value = 'denied'
      return false
    }
    try {
      // Request permission with a one-shot call first
      await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 10000 })
      )
      permission.value = 'granted'
    } catch (err) {
      permission.value = err.code === 1 ? 'denied' : 'error'
      return false
    }

    if (watchId.value !== null) navigator.geolocation.clearWatch(watchId.value)
    watchId.value = navigator.geolocation.watchPosition(
      _onPosition,
      (err) => console.warn('Geolocation watch error:', err.message),
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 }
    )
    return true
  }

  function stopWatching() {
    if (watchId.value !== null) {
      navigator.geolocation.clearWatch(watchId.value)
      watchId.value = null
    }
  }

  function dismissArrival() { justArrived.value = false }

  return {
    homeCoords, homeRadius, currentPos, isAtHome, justArrived, permission,
    distanceFromHome,
    setHome, setHomeRadius, setHomeToCurrentPosition,
    startWatching, stopWatching, dismissArrival,
  }
})
