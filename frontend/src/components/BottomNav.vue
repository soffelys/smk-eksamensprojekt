<template>
  <nav class="bottom-nav">
    <router-link to="/" class="nav-link" aria-label="Forside">
      <img :src="homeIcon" alt="" />
    </router-link>
    <router-link to="/kort" class="nav-link" aria-label="Kort over museet">
      <img :src="mapIcon" alt="" />
    </router-link>
    <router-link to="/scan" class="nav-link" aria-label="Scan QR-kode">
      <img :src="qrIcon" alt="" />
    </router-link>
  </nav>
</template>

<script>
import homeIcon from '../assets/icons/home-icon.svg'
import mapIcon from '../assets/icons/map-icon.svg'
import qrIcon from '../assets/icons/qr-icon.svg'

export default {
  name: 'BottomNav',
  data() {
    return { homeIcon, mapIcon, qrIcon }
  },
}
</script>

<style scoped>
/* Fast i bunden af skærmen, også når man scroller */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  padding: 10px 0;
  padding-bottom: calc(10px + env(safe-area-inset-bottom)); /* luft til iPhones "home-streg" */
  background: var(--color-background);
  border-top: 2px solid var(--color-text);
}

.nav-link {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 64px;
  height: 52px;
  border-bottom: 3px solid transparent;
}

.nav-link img {
  width: 34px;
  height: 34px;
}

/* Viser hvilken side man er på */
.router-link-exact-active {
  border-bottom-color: var(--color-text);
}
</style>
