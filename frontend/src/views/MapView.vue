<template>
  <section class="map-page">
    <h1>Find rundt på SMK</h1>

    <!-- Stor boks med kortbillede. Hele boksen er et link til det rigtige kort -->
    <router-link to="/kort/museum" class="map-preview">
      <div class="map-preview-text">
        <img :src="mapIcon" alt="" class="map-icon" />
        <h2>Åbn kort</h2>
        <p>Tryk for at udforske museet.</p>
      </div>
    </router-link>

    <!-- Søgefelt (virker ikke endnu) -->
    <input type="search" class="search" placeholder="Søg efter værk eller rum" />
  </section>
</template>

<script>
import mapIcon from '../assets/icons/map-icon.svg'

export default {
  name: 'MapView',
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

/* Kortbilledet som baggrund med et mørkt lag over, så teksten kan læses – ligesom på forsiden */
.map-preview {
  display: flex;
  min-height: 55vh; /* 55% af skærmens højde – boksen bliver højere på høje skærme, så der ikke er tomt i bunden */
  padding: 16px; /* afstanden fra kanten til rammen */
  background-image:
    linear-gradient(rgba(61, 56, 98, 0.88), rgba(61, 56, 98, 0.88)),
    url('../assets/img/kort-baggrund.png'); /* billede af vores eget kort (taget fra /kort/museum) */
  background-size: cover;
  background-position: center;
  color: #fff;
  text-decoration: none; /* ingen understregning, selvom det er et link */
}

/* Gul ramme langs kanten med teksten i midten – samme idé som velkomstboksen */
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
  filter: invert(1); /* vender det sorte ikon til hvidt */
}
</style>
