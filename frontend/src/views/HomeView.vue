<template>
  <section class="home">
    <div class="welcome">
      <div class="welcome-text">
        <h1>Velkommen til SMK</h1>
        <p>Oplev museet på din egen måde.</p>
      </div>
    </div>

    <div class="card-scan">
      <h2>Scan et værk</h2>
      <p>Læs om værket og se hvor du er.</p>
      <router-link to="/scan" class="button">Åbn scanner</router-link>

      <span class="scan-frame">
        <img :src="qrIcon" alt="" class="card-icon" />
      </span>
    </div>

    <h2 class="section-title">Find rundt på SMK</h2>

    <router-link to="/kort" class="card-map">
      <span class="map-frame"></span>
      <div class="map-text">
        <img :src="mapIcon" alt="" class="card-icon" />
        <h2>Kort over museet</h2>
        <p>Find vej til rum og værker.</p>
        <!-- span, fordi hele boksen allerede er et link -->
        <span class="button map-button">Åbn kort</span>
      </div>
    </router-link>

    <SearchBox />
  </section>
</template>

<script>
import qrIcon from '../assets/icons/qr-icon.svg'
import mapIcon from '../assets/icons/map-icon.svg'
import SearchBox from '../components/SearchBox.vue'

export default {
  name: 'HomeView',
  components: { SearchBox },
  data() {
    return { qrIcon, mapIcon }
  },
}
</script>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 16px;
}

.home h1,
.home h2,
.home p {
  margin: 0;
}

/* Testperson kunne ikke se "i" i "Find" – større skrift og lidt luft hjælper */
.section-title {
  font-size: 32px;
  letter-spacing: 0.02em;
}

.card-icon {
  width: 40px;
  height: 40px;
}

.button {
  margin-top: 8px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
}

/* Velkomst */
.welcome {
  display: flex;
  min-height: 230px;
  padding: 16px;
  background-image: url('../assets/img/smk-baggrundsbillede-3.jpg');
  background-size: cover;
  background-position: center;
}

.welcome-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  border: 5px solid var(--color-lime);
  padding: 16px 20px;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8);
}

/* Scan */
.card-scan {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  padding: 24px;
  padding-right: 40%;
  background: var(--color-lavender);
}

.card-scan p,
.map-text p {
  text-wrap: balance;
}

.card-scan .button {
  background: var(--color-red);
  color: #fff;
}

/* right: -20px får rammen helt ud til skærmens kant */
.scan-frame {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  right: -20px;
  width: calc(34% + 20px);
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-right: 20px;
  border: 5px solid var(--color-red);
  border-right: none;
}

/* Kort */
.card-map {
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 200px;
  padding: 16px;
  background-image:
    linear-gradient(rgba(61, 56, 98, 0.88), rgba(61, 56, 98, 0.88)),
    url('../assets/img/kort-baggrund.png');
  background-size: cover;
  background-position: center;
  color: #fff;
  text-decoration: none;
}

.map-frame {
  align-self: stretch;
  width: 30%;
  border: 5px solid var(--color-yellow);
}

.map-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.map-text .card-icon {
  filter: invert(1);
}

.map-button {
  padding: 6px 14px;
  background: var(--color-yellow);
  color: var(--color-text);
}
</style>
