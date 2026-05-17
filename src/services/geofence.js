/**
 * Thin wrapper that starts the geolocation watcher and keeps the
 * tiredness store's time-away counter ticking while the user is away.
 */
import { useLocationStore } from '@/stores/location'
import { useTirednessStore } from '@/stores/tiredness'

let timeAwaytick = null

export const geofenceService = {
  async init() {
    const location  = useLocationStore()
    const tiredness = useTirednessStore()

    const granted = await location.startWatching()
    if (!granted) return false

    // Tick time-away every minute
    if (timeAwaytick) clearInterval(timeAwaytick)
    timeAwaytick = setInterval(() => {
      tiredness.updateTimeAway()
    }, 60_000)

    // Initial update
    tiredness.updateTimeAway()

    return true
  },

  destroy() {
    const location = useLocationStore()
    location.stopWatching()
    if (timeAwaytick) { clearInterval(timeAwaytick); timeAwaytick = null }
  }
}
