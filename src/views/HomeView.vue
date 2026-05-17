<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTasksStore }    from '@/stores/tasks'
import { useTirednessStore } from '@/stores/tiredness'
import { useLocationStore } from '@/stores/location'
import { geofenceService }  from '@/services/geofence'
import TirednessGauge       from '@/components/TirednessGauge.vue'
import TaskCard              from '@/components/TaskCard.vue'
import AddTaskDialog         from '@/components/AddTaskDialog.vue'

const tasks     = useTasksStore()
const tiredness = useTirednessStore()
const location  = useLocationStore()

const showAdd    = ref(false)
const editTarget = ref(null)
const filterCat  = ref('all')
const showDone   = ref(false)

const categories = [
  { value: 'all',      label: 'All',      icon: 'mdi-view-grid' },
  { value: 'home',     label: 'Home',     icon: 'mdi-home' },
  { value: 'work',     label: 'Work',     icon: 'mdi-briefcase' },
  { value: 'health',   label: 'Health',   icon: 'mdi-heart-pulse' },
  { value: 'errands',  label: 'Errands',  icon: 'mdi-shopping' },
  { value: 'creative', label: 'Creative', icon: 'mdi-palette' },
  { value: 'social',   label: 'Social',   icon: 'mdi-account-group' },
]

const recommended = computed(() => tasks.bestTaskForTiredness(tiredness.score))

const visibleTasks = computed(() => {
  const pool = showDone.value ? tasks.tasks : tasks.pending
  if (filterCat.value === 'all') return pool
  return pool.filter(t => t.category === filterCat.value)
})

function openEdit(task) {
  editTarget.value = task
  showAdd.value = true
}

function onDialogClose() {
  editTarget.value = null
}

onMounted(async () => {
  // Start geofence watcher; also fetch weather if we get a position
  const ok = await geofenceService.init()
  if (ok && location.currentPos) {
    tiredness.fetchWeather(location.currentPos.lat, location.currentPos.lon)
  }
  // Retry once position arrives
  const unsub = location.$subscribe(() => {
    if (location.currentPos && !tiredness.weather && !tiredness.loading) {
      tiredness.fetchWeather(location.currentPos.lat, location.currentPos.lon)
      unsub()
    }
  })
})
</script>

<template>
  <div class="page-content hv">
    <!-- Header -->
    <header class="hv-header">
      <div class="hv-header__left">
        <h1 class="hv-title font-fantasy text-gold">Taskood</h1>
        <p class="hv-subtitle text-dim">
          {{ tasks.pending.length }} quest{{ tasks.pending.length !== 1 ? 's' : '' }} remaining
        </p>
      </div>
      <div class="hv-header__right">
        <v-chip
          :color="location.permission === 'granted' ? 'success' : 'warning'"
          size="x-small" variant="tonal"
          :prepend-icon="location.permission === 'granted' ? 'mdi-map-marker' : 'mdi-map-marker-off'"
        >
          {{ location.permission === 'granted' ? (location.isAtHome ? 'Home' : location.distanceFromHome ? location.distanceFromHome + 'm' : 'Away') : 'No GPS' }}
        </v-chip>
      </div>
    </header>

    <!-- Tiredness gauge -->
    <div class="hv-gauge-wrap">
      <TirednessGauge />
    </div>

    <!-- Category filter chips -->
    <div class="hv-filter-scroll">
      <div class="hv-filter-inner">
        <button
          v-for="cat in categories"
          :key="cat.value"
          class="hv-chip"
          :class="{ active: filterCat === cat.value }"
          @click="filterCat = cat.value"
        >
          <v-icon :icon="cat.icon" size="14" />
          {{ cat.label }}
        </button>
      </div>
    </div>

    <!-- Difficulty legend -->
    <div class="hv-legend">
      <span class="hv-legend-label">Max recommended:</span>
      <span
        class="hv-legend-val"
        :style="{ color: tasks.diffMeta[tiredness.maxRecommendedDifficulty]?.glow }"
      >
        {{ tiredness.maxRecommendedDifficulty }}/10 — {{ tasks.diffMeta[tiredness.maxRecommendedDifficulty]?.label }}
      </span>
    </div>

    <!-- Task grid -->
    <div v-if="visibleTasks.length" class="hv-grid">
      <TaskCard
        v-for="task in visibleTasks"
        :key="task.id"
        :task="task"
        :recommended="task.id === recommended?.id"
        @complete="tasks.toggle"
        @delete="tasks.remove"
        @edit="openEdit"
      />
    </div>

    <!-- Empty state -->
    <div v-else class="hv-empty">
      <v-icon size="56" color="rgba(201,168,76,0.3)">mdi-shield-off</v-icon>
      <p class="font-fantasy text-dim" style="margin-top:10px">No quests found</p>
    </div>

    <!-- Show completed toggle -->
    <div class="hv-done-toggle">
      <v-btn
        variant="text" size="small"
        :color="showDone ? 'primary' : 'secondary'"
        :prepend-icon="showDone ? 'mdi-eye-off' : 'mdi-eye'"
        @click="showDone = !showDone"
      >
        {{ showDone ? 'Hide completed' : `Show completed (${tasks.completed.length})` }}
      </v-btn>
    </div>

    <!-- FAB -->
    <v-btn
      class="hs-btn-gold hv-fab"
      icon="mdi-plus"
      size="large"
      @click="showAdd = true"
    />

    <AddTaskDialog
      v-model="showAdd"
      :edit-task="editTarget"
      @update:model-value="onDialogClose"
    />
  </div>
</template>

<style scoped>
.hv { padding: 0 0 80px; }

.hv-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px 16px 8px;
}
.hv-title { font-size: 24px; line-height: 1.1; }
.hv-subtitle { font-size: 12px; margin-top: 2px; }

.hv-gauge-wrap { padding: 0 16px 8px; }

/* Category filter */
.hv-filter-scroll { overflow-x: auto; padding: 0 16px 8px; scrollbar-width: none; }
.hv-filter-scroll::-webkit-scrollbar { display: none; }
.hv-filter-inner { display: flex; gap: 8px; width: max-content; }

.hv-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: 20px;
  border: 1px solid rgba(201,168,76,0.2);
  background: rgba(255,255,255,0.04);
  color: var(--hs-text-dim);
  font-family: var(--font-body);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.hv-chip.active {
  background: rgba(201,168,76,0.15);
  border-color: rgba(201,168,76,0.5);
  color: var(--hs-gold);
}

/* Legend */
.hv-legend {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 16px 10px;
}
.hv-legend-label { font-size: 11px; color: var(--hs-text-dim); }
.hv-legend-val { font-family: var(--font-fantasy); font-size: 11px; font-weight: 700; }

/* Grid */
.hv-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  padding: 0 12px;
}
@media (min-width: 400px) {
  .hv-grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 600px) {
  .hv-grid { grid-template-columns: repeat(3, 1fr); }
}

.hv-empty { text-align: center; padding: 40px 16px; }
.hv-done-toggle { text-align: center; padding: 8px 0; }

/* FAB */
.hv-fab {
  position: fixed !important;
  bottom: 80px;
  right: 20px;
  box-shadow: 0 4px 20px rgba(201,168,76,0.5) !important;
  z-index: 50;
}
</style>
