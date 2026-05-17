<script setup>
import { computed, watch } from 'vue'
import { useLocationStore } from '@/stores/location'
import { useTasksStore }    from '@/stores/tasks'
import { useTirednessStore } from '@/stores/tiredness'

const location  = useLocationStore()
const tasks     = useTasksStore()
const tiredness = useTirednessStore()

const task = computed(() => tasks.bestTaskForTiredness(tiredness.score))

const dialog = computed({
  get: () => location.justArrived && !!task.value,
  set: (v) => { if (!v) location.dismissArrival() }
})

// Reset time-away on arrival
watch(() => location.justArrived, (arrived) => {
  if (arrived) {
    tiredness.recordDeparture()   // reset the departure timer for next time
  }
})
</script>

<template>
  <v-dialog v-model="dialog" max-width="340" :scrim-opacity="0.8" persistent>
    <div class="had-card" v-if="task">
      <!-- Header -->
      <div class="had-header">
        <div class="had-orb">
          <v-icon color="#ffd740" size="28">mdi-home-heart</v-icon>
        </div>
        <h2 class="had-title">You've arrived home!</h2>
        <p class="had-subtitle">Based on your fatigue level, here's your suggested quest:</p>
      </div>

      <!-- Tiredness bar -->
      <div class="had-fatigue">
        <span class="had-fatigue-label">Fatigue:</span>
        <div class="had-fatigue-bar">
          <div
            class="had-fatigue-fill"
            :style="{ width: tiredness.score + '%', background: tiredness.color }"
          />
        </div>
        <span class="had-fatigue-val" :style="{ color: tiredness.color }">
          {{ tiredness.score }}/100
        </span>
      </div>

      <!-- Recommended task -->
      <div class="had-task">
        <div class="had-task-mana" :style="{ background: `radial-gradient(circle at 35% 35%, #4fc3f7, #0d47a1)` }">
          {{ task.difficulty }}
        </div>
        <div class="had-task-info">
          <p class="had-task-name">{{ task.title }}</p>
          <p class="had-task-desc">{{ task.description }}</p>
          <v-chip :color="tasks.categoryMeta[task.category]?.color" size="x-small" variant="tonal" label>
            {{ task.category }}
          </v-chip>
        </div>
      </div>

      <!-- Actions -->
      <div class="had-actions">
        <v-btn class="hs-btn-gold" block @click="tasks.toggle(task.id); location.dismissArrival()">
          <v-icon start>mdi-sword</v-icon> Accept Quest
        </v-btn>
        <v-btn
          variant="text" color="secondary" size="small"
          block style="margin-top:6px"
          @click="location.dismissArrival()"
        >
          Maybe Later
        </v-btn>
      </div>
    </div>
  </v-dialog>
</template>

<style scoped>
.had-card {
  background: linear-gradient(160deg, #1c1030, #14102a, #0a0a1a);
  border: 2px solid rgba(201,168,76,0.4);
  border-radius: 20px;
  padding: 24px 20px 20px;
  box-shadow: 0 0 40px rgba(201,168,76,0.15), 0 0 80px rgba(106,63,160,0.2);
}

.had-header { text-align: center; margin-bottom: 16px; }

.had-orb {
  width: 60px; height: 60px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #2a1a50, #0a0820);
  border: 2px solid rgba(255,215,64,0.5);
  box-shadow: 0 0 20px rgba(255,215,64,0.3);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.had-title {
  font-family: var(--font-fantasy);
  font-size: 18px;
  color: #f0d080;
  margin-bottom: 4px;
}
.had-subtitle {
  font-family: var(--font-body);
  font-size: 13px;
  color: #a08060;
}

.had-fatigue {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
}
.had-fatigue-label {
  font-size: 11px;
  color: #a08060;
  font-family: var(--font-body);
  white-space: nowrap;
}
.had-fatigue-bar {
  flex: 1;
  height: 6px;
  background: rgba(255,255,255,0.08);
  border-radius: 3px;
  overflow: hidden;
}
.had-fatigue-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}
.had-fatigue-val {
  font-size: 11px;
  font-family: var(--font-fantasy);
  white-space: nowrap;
}

.had-task {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(201,168,76,0.2);
  border-radius: 14px;
  padding: 12px 14px;
  margin-bottom: 16px;
}
.had-task-mana {
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-fantasy);
  font-size: 16px;
  font-weight: 900;
  color: #fff;
  flex-shrink: 0;
}
.had-task-info { flex: 1; }
.had-task-name {
  font-family: var(--font-fantasy);
  font-size: 14px;
  color: #f0d080;
  margin-bottom: 3px;
}
.had-task-desc {
  font-size: 12px;
  color: #a08060;
  margin-bottom: 6px;
  font-family: var(--font-body);
}

.had-actions { }
</style>
