<script setup>
import { ref, computed } from 'vue'
import { useLocationStore }  from '@/stores/location'
import { useTirednessStore } from '@/stores/tiredness'
import { bluetoothService }  from '@/services/bluetooth'

const location  = useLocationStore()
const tiredness = useTirednessStore()

// ── Location ────────────────────────────────────────────────
const locationLoading = ref(false)
const locationMsg     = ref('')

async function requestLocation() {
  locationLoading.value = true
  locationMsg.value = ''
  const ok = await location.startWatching()
  if (ok) {
    // Wait up to 5 s for a position
    let waited = 0
    while (!location.currentPos && waited < 5000) {
      await new Promise(r => setTimeout(r, 300)); waited += 300
    }
    locationMsg.value = location.currentPos
      ? `GPS active — accuracy ±${location.currentPos.accuracy}m`
      : 'GPS timeout. Try again outdoors.'
    if (location.currentPos && !tiredness.weather) {
      tiredness.fetchWeather(location.currentPos.lat, location.currentPos.lon)
    }
  } else {
    locationMsg.value = 'Permission denied. Enable location in browser settings.'
  }
  locationLoading.value = false
}

function setHome() {
  const ok = location.setHomeToCurrentPosition()
  locationMsg.value = ok
    ? `Home set: ${location.homeCoords.lat.toFixed(5)}, ${location.homeCoords.lon.toFixed(5)}`
    : 'No GPS position yet — tap "Enable GPS" first.'
}

// ── Smart Ring ──────────────────────────────────────────────
const ringState    = ref('idle')   // idle | connecting | connected | error
const ringName     = ref('')
const ringError    = ref('')
const ringServices = ref([])

async function connectRing() {
  ringState.value = 'connecting'
  ringError.value = ''
  try {
    const info = await bluetoothService.connect(
      (bpm) => tiredness.setHeartRate(bpm),
      ()    => { ringState.value = 'idle'; ringName.value = '' }
    )
    ringState.value = 'connected'
    ringName.value  = info.name
  } catch (err) {
    ringState.value = 'error'
    ringError.value = err.message
  }
}

function disconnectRing() {
  bluetoothService.disconnect()
  ringState.value = 'idle'
  ringName.value  = ''
}

async function scanServices() {
  try {
    ringServices.value = await bluetoothService.scanAllServices()
  } catch (err) {
    ringError.value = err.message
  }
}

// ── Manual input ────────────────────────────────────────────
const manualSteps = ref(tiredness.steps || '')
const manualHR    = ref(tiredness.heartRate || '')
const manualScore = ref(tiredness.manualOverride ?? '')

function applyManual() {
  if (manualSteps.value !== '') tiredness.setSteps(Number(manualSteps.value))
  if (manualHR.value !== '')    tiredness.setHeartRate(Number(manualHR.value))
}

function applyOverride() {
  const v = Number(manualScore.value)
  if (!isNaN(v) && v >= 0 && v <= 100) tiredness.setManualOverride(v)
}

// ── Time away ───────────────────────────────────────────────
const departedStr = computed(() => {
  if (!tiredness.departedAt) return null
  return new Date(tiredness.departedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
})

const ringBtnLabel = computed(() => {
  if (!bluetoothService.isSupported) return 'Web Bluetooth not supported'
  if (ringState.value === 'connecting') return 'Connecting…'
  if (ringState.value === 'connected')  return 'Disconnect ' + ringName.value
  return 'Connect Smart Ring'
})

const radiusLabel = computed(() => `${location.homeRadius}m`)
</script>

<template>
  <div class="page-content sv">
    <header class="sv-header">
      <h2 class="font-fantasy text-gold">Sanctum Settings</h2>
      <p class="text-dim" style="font-size:12px">Configure your realm</p>
    </header>

    <!-- ── Location ── -->
    <section class="sv-section">
      <div class="sv-section-title">
        <v-icon color="primary" size="18">mdi-map-marker</v-icon> Location & Home
      </div>

      <div class="sv-row">
        <div class="sv-info">
          <p>GPS:
            <span :class="location.permission === 'granted' ? 'text-success' : 'text-warning'">
              {{ location.permission === 'granted' ? 'Active' : 'Not granted' }}
            </span>
          </p>
          <p v-if="location.currentPos" style="font-size:11px;color:#a08060">
            {{ location.currentPos.lat.toFixed(5) }}, {{ location.currentPos.lon.toFixed(5) }}
            ±{{ location.currentPos.accuracy }}m
          </p>
          <p v-if="location.homeCoords" style="font-size:11px;color:#a08060;margin-top:3px">
            Home: {{ location.homeCoords.lat.toFixed(5) }}, {{ location.homeCoords.lon.toFixed(5) }}
          </p>
        </div>
        <div class="sv-actions">
          <v-btn size="small" variant="tonal" color="info" :loading="locationLoading" @click="requestLocation">
            Enable GPS
          </v-btn>
          <v-btn size="small" variant="tonal" color="success" :disabled="!location.currentPos" @click="setHome">
            Set as Home
          </v-btn>
        </div>
      </div>

      <div v-if="locationMsg" class="sv-msg">{{ locationMsg }}</div>

      <!-- Radius slider -->
      <div style="margin-top:8px">
        <label class="sv-label">Home arrival radius: <strong class="text-gold">{{ radiusLabel }}</strong></label>
        <v-slider
          :model-value="location.homeRadius"
          @update:model-value="location.setHomeRadius($event)"
          :min="50" :max="1000" :step="50"
          color="primary" track-color="rgba(255,255,255,0.1)"
          hide-details
        />
      </div>
    </section>

    <!-- ── Smart Ring ── -->
    <section class="sv-section">
      <div class="sv-section-title">
        <v-icon color="primary" size="18">mdi-ring</v-icon> Smart Ring (FLEX SR007Z)
      </div>

      <p class="sv-note">
        Uses Web Bluetooth. Works in Chrome/Edge on Android. Attempts standard BLE Heart Rate Profile.
        If connection fails, use manual input below.
      </p>

      <div class="sv-row">
        <div class="sv-info">
          <p v-if="ringState === 'connected'" style="color:#81c784">
            Connected: {{ ringName }}
          </p>
          <p v-if="tiredness.heartRate">
            Last HR: <strong class="text-gold">{{ tiredness.heartRate }} bpm</strong>
          </p>
        </div>
        <div class="sv-actions">
          <v-btn
            size="small" variant="tonal"
            :color="ringState === 'connected' ? 'error' : 'primary'"
            :loading="ringState === 'connecting'"
            :disabled="!bluetoothService.isSupported"
            @click="ringState === 'connected' ? disconnectRing() : connectRing()"
          >
            {{ ringBtnLabel }}
          </v-btn>
          <v-btn
            v-if="ringState === 'connected'"
            size="small" variant="text" color="secondary"
            @click="scanServices"
          >
            Scan Services
          </v-btn>
        </div>
      </div>

      <div v-if="ringError" class="sv-msg error">{{ ringError }}</div>
      <div v-if="ringServices.length" class="sv-msg">
        BLE Services: {{ ringServices.map(s => s.uuid).join(', ') }}
      </div>
    </section>

    <!-- ── Manual input ── -->
    <section class="sv-section">
      <div class="sv-section-title">
        <v-icon color="primary" size="18">mdi-pencil-ruler</v-icon> Manual Fatigue Inputs
      </div>

      <div class="sv-row sv-row--col">
        <v-text-field
          v-model="manualSteps"
          label="Steps today" type="number" variant="outlined"
          color="primary" density="compact" hide-details
          prepend-inner-icon="mdi-walk"
        />
        <v-text-field
          v-model="manualHR"
          label="Avg heart rate (bpm)" type="number" variant="outlined"
          color="primary" density="compact" hide-details
          prepend-inner-icon="mdi-heart-pulse"
        />
        <v-btn class="hs-btn-gold" size="small" @click="applyManual">Apply</v-btn>
      </div>

      <div style="margin-top:12px">
        <label class="sv-label">
          Override fatigue score manually:
          <span v-if="tiredness.manualOverride !== null" class="text-gold">{{ tiredness.manualOverride }}/100</span>
        </label>
        <div class="sv-row">
          <v-text-field
            v-model="manualScore"
            type="number" :min="0" :max="100"
            placeholder="0–100" variant="outlined"
            color="primary" density="compact" hide-details
            style="max-width:120px"
          />
          <v-btn size="small" variant="tonal" color="primary" @click="applyOverride">Set</v-btn>
          <v-btn v-if="tiredness.manualOverride !== null" size="small" variant="text" color="error"
            @click="tiredness.clearManualOverride(); manualScore = ''">
            Clear
          </v-btn>
        </div>
      </div>
    </section>

    <!-- ── Time away ── -->
    <section class="sv-section">
      <div class="sv-section-title">
        <v-icon color="primary" size="18">mdi-timer</v-icon> Time Away Tracker
      </div>
      <p class="sv-note">Tap "I'm leaving" when you leave home. The app will track your time away.</p>
      <div class="sv-row">
        <div class="sv-info">
          <p v-if="departedStr">Departed at <strong class="text-gold">{{ departedStr }}</strong></p>
          <p v-if="tiredness.timeAway">
            Away for <strong class="text-gold">{{ tiredness.timeAway }}h</strong>
          </p>
        </div>
        <v-btn
          size="small" variant="tonal" color="warning"
          prepend-icon="mdi-walk"
          @click="tiredness.recordDeparture(); tiredness.updateTimeAway()"
        >
          I'm leaving
        </v-btn>
      </div>
    </section>

    <!-- ── Weather ── -->
    <section class="sv-section" v-if="tiredness.weather">
      <div class="sv-section-title">
        <v-icon color="info" size="18">mdi-weather-partly-cloudy</v-icon> Current Weather
      </div>
      <div class="sv-weather-grid">
        <div class="sv-wstat"><span class="sv-wval">{{ tiredness.weather.temp }}°C</span><span>Temp</span></div>
        <div class="sv-wstat"><span class="sv-wval">{{ tiredness.weather.feelsLike }}°C</span><span>Feels</span></div>
        <div class="sv-wstat"><span class="sv-wval">{{ tiredness.weather.humidity }}%</span><span>Humid</span></div>
        <div class="sv-wstat"><span class="sv-wval">{{ tiredness.weather.uvIndex }}</span><span>UV</span></div>
      </div>
      <p style="font-size:12px;color:#a08060;text-align:center;margin-top:6px">
        {{ tiredness.weather.description }} · {{ tiredness.weather.cityName }}
      </p>
      <div style="text-align:center;margin-top:8px">
        <v-btn size="x-small" variant="text" color="info"
          :loading="tiredness.loading"
          :disabled="!location.currentPos"
          @click="tiredness.fetchWeather(location.currentPos.lat, location.currentPos.lon)">
          Refresh
        </v-btn>
      </div>
    </section>

    <div v-else-if="location.permission !== 'granted'" class="sv-section sv-note" style="text-align:center">
      Enable GPS to load weather data.
    </div>
  </div>
</template>

<style scoped>
.sv { padding-bottom: 80px; }

.sv-header { padding: 16px 16px 8px; }
.sv-header h2 { font-size: 22px; }

.sv-section {
  background: rgba(255,255,255,0.025);
  border: 1px solid rgba(201,168,76,0.15);
  border-radius: 16px;
  padding: 14px 16px;
  margin: 0 12px 12px;
}

.sv-section-title {
  font-family: var(--font-fantasy);
  font-size: 13px;
  color: var(--hs-gold);
  letter-spacing: 0.04em;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.sv-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.sv-row--col {
  flex-direction: column;
  align-items: stretch;
  gap: 8px;
}
.sv-info { flex: 1; font-size: 13px; color: var(--hs-text); line-height: 1.6; }
.sv-actions { display: flex; flex-direction: column; gap: 6px; }
.sv-label { font-size: 12px; color: var(--hs-text-dim); display: block; margin-bottom: 6px; }
.sv-note { font-size: 12px; color: var(--hs-text-dim); margin-bottom: 8px; line-height: 1.5; }
.sv-msg { font-size: 11.5px; margin-top: 6px; color: #81c784; }
.sv-msg.error { color: #ef5350; }

.sv-weather-grid {
  display: flex;
  justify-content: space-around;
}
.sv-wstat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.sv-wval { font-family: var(--font-fantasy); font-size: 16px; color: #4fc3f7; }
.sv-wstat span:last-child { font-size: 10px; color: #a08060; }
</style>
