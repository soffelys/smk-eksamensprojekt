<template>
  <header class="app-header">
    <router-link to="/" class="logo-link">
      <img :src="logo" alt="SMK" class="logo" />
      <span class="title">Guide</span>
    </router-link>
  </header>
</template>

<script>
import logo from '../assets/img/SMK-Primary-logo-no-byline-Black-RGB.svg'

export default {
  name: 'AppHeader',
  data() {
    return { logo }
  },
}
</script>

<style scoped>
.app-header {
  padding: 24px 20px 8px;
}

.logo-link {
  display: flex;
  align-items: flex-end; /* logo og "Guide" står på samme linje i bunden */
  gap: 10px;
  color: inherit;
  text-decoration: none;
}

.logo {
  height: 36px;
}

.title {
  font-family: var(--font-heading);
  font-size: 44px;
  font-weight: 900;
  line-height: 0.8;
}
</style>
