<script setup lang="ts">
import Header from './components/Header.vue';

</script>

<template>
  <div class="app-wrapper">
    <div class="neon-bg"></div>
    <Header />
    <router-view />
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&display=swap');

html, body, #app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
}

.app-wrapper {
  position: relative;
  min-height: 100vh;
  width: 100%;
  overflow: hidden;
  z-index: 0;
}

/* 🌌 Неоновый фон */
.neon-bg {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: radial-gradient(circle at top left, #2a004f, #0c001f 70%);
  z-index: -1;
  pointer-events: none;
}
</style>
