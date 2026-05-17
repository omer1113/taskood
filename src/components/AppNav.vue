<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()

const navItems = [
  { to: '/',         icon: 'mdi-shield-sword',  label: 'Quests'   },
  { to: '/chat',     icon: 'mdi-chat-processing',label: 'Oracle'  },
  { to: '/settings', icon: 'mdi-cog',            label: 'Sanctum' },
]
</script>

<template>
  <nav class="hs-nav">
    <div class="hs-nav__inner">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="hs-nav__item"
        :class="{ active: route.path === item.to }"
      >
        <v-icon :icon="item.icon" size="24" />
        <span>{{ item.label }}</span>
      </router-link>
    </div>
  </nav>
</template>

<style scoped>
.hs-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(10, 8, 26, 0.92);
  backdrop-filter: blur(16px);
  border-top: 1px solid rgba(201, 168, 76, 0.25);
  padding-bottom: env(safe-area-inset-bottom, 0);
}

.hs-nav__inner {
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 60px;
  max-width: 480px;
  margin: 0 auto;
}

.hs-nav__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 16px;
  text-decoration: none;
  color: #5a4a7a;
  transition: color 0.2s, transform 0.2s;
  font-family: var(--font-fantasy);
  font-size: 9px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  border-radius: 12px;
}

.hs-nav__item:active { transform: scale(0.92); }

.hs-nav__item.active {
  color: var(--hs-gold);
  text-shadow: 0 0 8px rgba(201, 168, 76, 0.6);
}
.hs-nav__item.active .v-icon {
  filter: drop-shadow(0 0 6px rgba(201, 168, 76, 0.7));
}
</style>
