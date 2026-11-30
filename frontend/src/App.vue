<template>
  <AppHeader />
  <main>
    <router-view />
  </main>
  <BottomNav />
</template>

<script>
import AppHeader from './components/AppHeader.vue'
import BottomNav from './components/BottomNav.vue'

export default {
  name: 'App',
  components: { AppHeader, BottomNav },
}
</script>
