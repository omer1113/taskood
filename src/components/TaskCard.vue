<script setup>
import { computed } from 'vue'
import { useTasksStore } from '@/stores/tasks'

const props = defineProps({
  task: { type: Object, required: true },
  recommended: { type: Boolean, default: false },
})

const emit = defineEmits(['complete', 'delete', 'edit'])
const tasksStore = useTasksStore()

const diff   = computed(() => props.task.difficulty ?? 1)
const dMeta  = computed(() => tasksStore.diffMeta[diff.value] ?? tasksStore.diffMeta[1])
const catMeta = computed(() => tasksStore.categoryMeta[props.task.category] ?? tasksStore.categoryMeta.home)

const glowColor  = computed(() => dMeta.value.glow)
const artGradient = computed(() => catMeta.value.gradient)
const categoryIcon = computed(() => catMeta.value.icon)

const rarityClass = computed(() => `rarity-${dMeta.value.rarity}`)

function manaColor(d) {
  if (d <= 2)  return '#4fc3f7'
  if (d <= 4)  return '#7986cb'
  if (d <= 6)  return '#ba68c8'
  if (d <= 8)  return '#ef5350'
  return '#ffd740'
}
</script>

<template>
  <div
    class="hs-card"
    :class="[rarityClass, { recommended, completed: task.completed }]"
    :style="{ '--glow': glowColor }"
    role="article"
    :aria-label="task.title"
  >
    <!-- Recommended badge -->
    <div v-if="recommended" class="hs-card__recommended">
      <v-icon size="12" color="#ffd740">mdi-star</v-icon> Quest
    </div>

    <!-- Mana cost gem -->
    <div
      class="hs-card__mana"
      :style="{ background: `radial-gradient(circle at 35% 35%, ${manaColor(diff)}, #1a1a3e)`, boxShadow: `0 0 10px ${manaColor(diff)}88` }"
    >
      {{ diff }}
    </div>

    <!-- Card art -->
    <div class="hs-card__art" :style="{ background: artGradient }">
      <v-icon :color="catMeta.color" size="42">{{ categoryIcon }}</v-icon>
      <div v-if="task.completed" class="hs-card__complete-overlay">
        <v-icon color="success" size="40">mdi-check-circle</v-icon>
      </div>
    </div>

    <!-- Name banner -->
    <div class="hs-card__banner">
      <span class="hs-card__name">{{ task.title }}</span>
    </div>

    <!-- Description -->
    <div class="hs-card__body">
      <p class="hs-card__desc">{{ task.description || dMeta.label + ' quest' }}</p>
      <div class="hs-card__footer">
        <v-chip :color="catMeta.color" size="x-small" variant="tonal" label>
          {{ task.category }}
        </v-chip>
        <span class="hs-card__rarity-gem" :style="{ background: glowColor }" />
      </div>
    </div>

    <!-- Action bar -->
    <div class="hs-card__actions">
      <v-btn
        :icon="task.completed ? 'mdi-restore' : 'mdi-check'"
        :color="task.completed ? 'warning' : 'success'"
        size="small" variant="text"
        @click.stop="emit('complete', task.id)"
      />
      <v-btn icon="mdi-pencil" color="primary" size="small" variant="text" @click.stop="emit('edit', task)" />
      <v-btn icon="mdi-delete" color="error" size="small" variant="text" @click.stop="emit('delete', task.id)" />
    </div>
  </div>
</template>

<style scoped>
.hs-card {
  position: relative;
  width: 100%;
  border-radius: 16px;
  background: linear-gradient(160deg, #1c1030 0%, #14102a 60%, #1a0a2e 100%);
  border: 2px solid rgba(201,168,76,0.35);
  box-shadow: 0 4px 18px rgba(0,0,0,0.6), 0 0 0 0 var(--glow);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
  user-select: none;
}
.hs-card:hover {
  transform: translateY(-4px) scale(1.015);
  box-shadow: 0 8px 28px rgba(0,0,0,0.7), 0 0 16px var(--glow);
  border-color: var(--glow);
}
.hs-card.completed { opacity: 0.55; }

/* Rarity border pulses */
.hs-card.rarity-legendary { border-color: rgba(255,215,64,0.6); }
.hs-card.rarity-epic      { border-color: rgba(186,104,200,0.5); }

/* Recommended glow ring */
.hs-card.recommended {
  box-shadow: 0 0 0 2px #ffd740, 0 0 18px #ffd74088, 0 8px 24px rgba(0,0,0,0.7);
  border-color: #ffd740;
}

/* Recommended badge */
.hs-card__recommended {
  position: absolute;
  top: 8px;
  right: 8px;
  background: rgba(0,0,0,0.75);
  color: #ffd740;
  font-family: var(--font-fantasy);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 2px 6px;
  border-radius: 6px;
  border: 1px solid #ffd74088;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 3px;
}

/* Mana gem */
.hs-card__mana {
  position: absolute;
  top: -10px;
  left: -10px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 2px solid rgba(255,255,255,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-fantasy);
  font-size: 17px;
  font-weight: 900;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0,0,0,0.9);
  z-index: 4;
  transition: transform 0.2s;
}
.hs-card:hover .hs-card__mana { transform: scale(1.1); }

/* Art area */
.hs-card__art {
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border-bottom: 1px solid rgba(201,168,76,0.25);
}

.hs-card__complete-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.55);
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Name banner */
.hs-card__banner {
  background: linear-gradient(90deg, rgba(28,16,48,0) 0%, rgba(201,168,76,0.18) 50%, rgba(28,16,48,0) 100%);
  border-top: 1px solid rgba(201,168,76,0.3);
  border-bottom: 1px solid rgba(201,168,76,0.3);
  padding: 5px 14px;
  text-align: center;
}
.hs-card__name {
  font-family: var(--font-fantasy);
  font-size: 12px;
  font-weight: 700;
  color: #f0d080;
  letter-spacing: 0.04em;
  text-shadow: 0 1px 6px rgba(0,0,0,0.8);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Body */
.hs-card__body {
  padding: 8px 12px 4px;
  min-height: 56px;
}
.hs-card__desc {
  font-family: var(--font-body);
  font-size: 11.5px;
  color: #c9b89a;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin-bottom: 6px;
}
.hs-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.hs-card__rarity-gem {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  box-shadow: 0 0 6px currentColor;
}

/* Actions */
.hs-card__actions {
  display: flex;
  justify-content: center;
  gap: 2px;
  padding: 2px 8px 6px;
  border-top: 1px solid rgba(201,168,76,0.15);
}
</style>
