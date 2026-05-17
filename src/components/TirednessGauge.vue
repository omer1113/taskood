<script setup>
import { computed } from 'vue'
import { useTirednessStore } from '@/stores/tiredness'

const t = useTirednessStore()

// SVG arc helpers
const R = 52
const CX = 64
const CY = 64
const CIRCUMFERENCE = 2 * Math.PI * R

const arcOffset = computed(() => {
  const pct = t.score / 100
  return CIRCUMFERENCE * (1 - pct)
})

const weatherIcon = computed(() => {
  if (!t.weather) return 'mdi-weather-cloudy'
  const desc = t.weather.description ?? ''
  if (desc.includes('rain'))  return 'mdi-weather-rainy'
  if (desc.includes('storm')) return 'mdi-weather-lightning'
  if (desc.includes('snow'))  return 'mdi-weather-snowy'
  if (desc.includes('clear')) return 'mdi-weather-sunny'
  if (desc.includes('cloud')) return 'mdi-weather-cloudy'
  return 'mdi-weather-partly-cloudy'
})
</script>

<template>
  <div class="tg-wrapper">
    <!-- Circular gauge -->
    <div class="tg-gauge">
      <svg viewBox="0 0 128 128" class="tg-svg">
        <!-- Track -->
        <circle
          cx="64" cy="64" :r="R"
          fill="none" stroke="rgba(255,255,255,0.08)"
          :stroke-width="10" stroke-linecap="round"
        />
        <!-- Fill arc -->
        <circle
          cx="64" cy="64" :r="R"
          fill="none" :stroke="t.color"
          :stroke-width="10" stroke-linecap="round"
          :stroke-dasharray="CIRCUMFERENCE"
          :stroke-dashoffset="arcOffset"
          transform="rotate(-90 64 64)"
          style="transition: stroke-dashoffset 0.7s ease, stroke 0.5s ease"
        />
        <!-- Score text -->
        <text x="64" y="60" text-anchor="middle" dominant-baseline="middle"
          fill="#f0d080" font-family="Cinzel, serif" font-size="22" font-weight="700">
          {{ t.score }}
        </text>
        <text x="64" y="80" text-anchor="middle" dominant-baseline="middle"
          fill="#a08060" font-family="Cinzel, serif" font-size="9">
          FATIGUE
        </text>
      </svg>
      <p class="tg-label" :style="{ color: t.color }">{{ t.label }}</p>
    </div>

    <!-- Stats row -->
    <div class="tg-stats">
      <div class="tg-stat">
        <v-icon :icon="weatherIcon" size="18" :color="t.weather ? '#4fc3f7' : '#666'" />
        <span>{{ t.weather ? `${t.weather.temp}°C` : '—' }}</span>
      </div>
      <div class="tg-stat">
        <v-icon icon="mdi-timer-outline" size="18" color="#ffd54f" />
        <span>{{ t.timeAway ? t.timeAway + 'h away' : '—' }}</span>
      </div>
      <div class="tg-stat">
        <v-icon icon="mdi-walk" size="18" color="#81c784" />
        <span>{{ t.steps ? t.steps.toLocaleString() : '—' }}</span>
      </div>
      <div class="tg-stat">
        <v-icon icon="mdi-heart-pulse" size="18" color="#ef5350" />
        <span>{{ t.heartRate ? t.heartRate + ' bpm' : '—' }}</span>
      </div>
    </div>

    <!-- Manual tiredness slider -->
    <div v-if="t.manualOverride !== null" class="tg-override-badge">
      <v-icon size="13" color="warning">mdi-pencil</v-icon>
      Manual mode
      <button class="tg-override-clear" @click="t.clearManualOverride()">✕</button>
    </div>
  </div>
</template>

<style scoped>
.tg-wrapper {
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(201,168,76,0.18);
  border-radius: 20px;
  padding: 14px 16px 10px;
  text-align: center;
}

.tg-gauge { display: inline-block; position: relative; }
.tg-svg { width: 110px; height: 110px; }

.tg-label {
  font-family: var(--font-fantasy);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  margin-top: 2px;
  text-transform: uppercase;
}

.tg-stats {
  display: flex;
  justify-content: space-around;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid rgba(255,255,255,0.07);
}
.tg-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}
.tg-stat span {
  font-size: 10.5px;
  color: var(--hs-text-dim);
  font-family: var(--font-body);
}

.tg-override-badge {
  margin-top: 8px;
  font-size: 10px;
  color: #ffb74d;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.tg-override-clear {
  background: none;
  border: none;
  color: #ef5350;
  cursor: pointer;
  font-size: 11px;
  padding: 0 2px;
}
</style>
