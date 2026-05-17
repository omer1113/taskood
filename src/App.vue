<script setup>
import { RouterView } from 'vue-router'
import AppNav from '@/components/AppNav.vue'
import HomeArrivalDialog from '@/components/HomeArrivalDialog.vue'
</script>

<template>
  <v-app class="hs-app">
    <div class="hs-bg-stars" aria-hidden="true" />
    <RouterView />
    <AppNav />
    <HomeArrivalDialog />
  </v-app>
</template>

<style>
/* ── Global resets ─────────────────────────────────────────── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

/* ── Fonts ─────────────────────────────────────────────────── */
:root {
  --font-fantasy: 'Cinzel', serif;
  --font-body: 'Crimson Text', Georgia, serif;

  /* Hearthstone palette */
  --hs-gold:       #c9a84c;
  --hs-gold-light: #f0d080;
  --hs-gold-dark:  #7a5c14;
  --hs-purple:     #6a3fa0;
  --hs-ember:      #ff6b35;
  --hs-bg:         #0a0a1a;
  --hs-surface:    #12102a;
  --hs-text:       #e8d5a3;
  --hs-text-dim:   #a08060;

  /* Card difficulty glow colors */
  --diff-1: #81c784;
  --diff-2: #4fc3f7;
  --diff-3: #7986cb;
  --diff-4: #ba68c8;
  --diff-5: #f06292;
}

html, body {
  background: var(--hs-bg);
  color: var(--hs-text);
  font-family: var(--font-body);
  font-size: 16px;
  overscroll-behavior: none;
  -webkit-tap-highlight-color: transparent;
}

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--hs-gold-dark); border-radius: 2px; }

/* ── App shell ─────────────────────────────────────────────── */
.hs-app {
  background: var(--hs-bg) !important;
  min-height: 100dvh;
}

/* Star-field background (CSS-only, lightweight) */
.hs-bg-stars {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(ellipse 80% 60% at 50% 0%, rgba(106,63,160,0.25) 0%, transparent 70%),
    radial-gradient(ellipse 50% 40% at 80% 80%, rgba(201,168,76,0.08) 0%, transparent 60%),
    radial-gradient(1px 1px at 20% 15%, rgba(255,255,255,0.6) 0%, transparent 100%),
    radial-gradient(1px 1px at 40% 45%, rgba(255,255,255,0.4) 0%, transparent 100%),
    radial-gradient(1px 1px at 60% 25%, rgba(255,255,255,0.5) 0%, transparent 100%),
    radial-gradient(1px 1px at 80% 60%, rgba(255,255,255,0.3) 0%, transparent 100%),
    radial-gradient(1px 1px at 10% 70%, rgba(255,255,255,0.4) 0%, transparent 100%),
    radial-gradient(1px 1px at 90% 10%, rgba(255,255,255,0.5) 0%, transparent 100%),
    radial-gradient(1px 1px at 55% 85%, rgba(255,255,255,0.3) 0%, transparent 100%),
    radial-gradient(1px 1px at 30% 90%, rgba(255,255,255,0.2) 0%, transparent 100%);
}

/* ── Typography helpers ────────────────────────────────────── */
.font-fantasy  { font-family: var(--font-fantasy) !important; }
.font-body     { font-family: var(--font-body) !important; }
.text-gold     { color: var(--hs-gold) !important; }
.text-parchment { color: var(--hs-text) !important; }
.text-dim      { color: var(--hs-text-dim) !important; }

/* ── Component overrides ───────────────────────────────────── */
.v-application__wrap { position: relative; z-index: 1; }

.v-card {
  border: 1px solid rgba(201, 168, 76, 0.2) !important;
}

.v-btn.hs-btn-gold {
  background: linear-gradient(135deg, #c9a84c, #f0d080, #c9a84c) !important;
  color: #1a0a00 !important;
  font-family: var(--font-fantasy);
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  box-shadow: 0 2px 12px rgba(201, 168, 76, 0.4) !important;
}
.v-btn.hs-btn-gold:hover {
  box-shadow: 0 4px 20px rgba(201, 168, 76, 0.7) !important;
}

/* Page content area (above bottom nav) */
.page-content {
  padding-bottom: 72px; /* height of bottom nav */
}
</style>
