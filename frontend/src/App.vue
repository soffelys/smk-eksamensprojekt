<template>
  <AppHeader />
  <qrscanner></qrscanner>
  <BottomNav />
</template>

<script>
import AppHeader from './components/AppHeader.vue'
import BottomNav from './components/BottomNav.vue'
import qrscanner from './views/qrscanner.vue';

export default {
  name: 'App',
  components: { AppHeader, BottomNav, qrscanner },
}
</script>
