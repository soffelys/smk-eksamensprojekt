<template>
  <section class="map-page">
    <h1>Find rundt på SMK</h1>

    <router-link to="/kort/museum" class="map-preview">
      <div class="map-preview-text">
        <img :src="mapIcon" alt="" class="map-icon" />
        <h2>Åbn kort</h2>
        <p>Tryk for at udforske museet.</p>
      </div>
    </router-link>

    <SearchBox />
  </section>
</template>

<script>
import mapIcon from '../assets/icons/map-icon.svg'
import SearchBox from '../components/SearchBox.vue'

export default {
  name: 'MapView',
  components: { SearchBox },
  data() {
    return { mapIcon }
  },
}
</script>

<style scoped>
.map-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 16px;
}

.map-page h1,
.map-page h2,
.map-page p {
  margin: 0;
}

.map-page h1 {
  text-align: center;
}

.map-preview {
  display: flex;
  min-height: 55vh;
  padding: 16px;
  background-image:
    linear-gradient(rgba(61, 56, 98, 0.88), rgba(61, 56, 98, 0.88)),
    url('../assets/img/kort-baggrund.png');
  background-size: cover;
  background-position: center;
  color: #fff;
  text-decoration: none;
}

.map-preview-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 5px solid var(--color-yellow);
  text-align: center;
}

.map-icon {
  width: 48px;
  height: 48px;
  filter: invert(1);
}
</style>
