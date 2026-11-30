<template>
  <section class="home">
    <!-- Velkomst: billede som baggrund med en limegrøn ramme langs kanten, tekst i midten af rammen -->
    <div class="welcome" :style="{ backgroundImage: 'url(' + welcomeImage + ')' }">
      <div class="welcome-text">
        <h1>Velkommen til SMK</h1>
        <p>Se museet, som du vil.</p>
      </div>
    </div>

    <!-- Scan QR: tekst til venstre, SMK-ramme med QR-ikon til højre, der går ud over kanten -->
    <div class="card card-scan">
      <h2>Scan et værk</h2>
      <p>Læs om værket. Se hvor du er.</p>
      <router-link to="/scan" class="button">Åbn scanner</router-link>

      <span class="scan-frame">
        <img :src="qrIcon" alt="" class="card-icon" />
      </span>
    </div>

    <h2>Find rundt på SMK</h2>

    <!-- Kort: tyk petroleum ramme. Hele boksen er et link -->
    <router-link to="/kort" class="card card-map">
      <img :src="mapIcon" alt="" class="card-icon" />
      <h2>Kort over museet</h2>
      <p>Find vej til rum og værker.</p>
    </router-link>

    <!-- Søgefelt (virker ikke endnu) -->
    <input type="search" class="search" placeholder="Søg efter værk eller rum" />
  </section>
</template>

<script>
import qrIcon from '../assets/icons/qr-icon.svg'
import mapIcon from '../assets/icons/map-icon.svg'
import welcomeImage from '../assets/img/smk-baggrundsbillede-3.jpg'

export default {
  name: 'HomeView',
  data() {
    return { qrIcon, mapIcon, welcomeImage }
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

/* ===== Velkomst ===== */
.welcome {
  display: flex;
  min-height: 230px;
  padding: 16px; /* afstanden fra billedets kant til rammen – ens hele vejen rundt */
  background-size: cover;     /* billedet fylder hele boksen */
  background-position: center;
}

.welcome-text {
  flex: 1; /* rammen fylder hele billedet (minus afstanden ovenfor) */
  display: flex;
  flex-direction: column;
  justify-content: center; /* teksten står i midten af rammen (op/ned) */
  text-align: center;      /* og i midten fra side til side */
  border: 5px solid var(--color-lime);
  padding: 16px 20px;
  color: #fff;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.8); /* mørk skygge bag teksten, så den kan læses oven på billedet */
}

/* ===== Fælles for de to bokse ===== */
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 24px;
  text-align: center;
  color: inherit;
  text-decoration: none;
}

.card p {
  text-wrap: balance; /* fordeler teksten, så linjerne bliver omtrent lige lange */
}

.card-icon {
  width: 56px;
  height: 56px;
}

/* ===== Scan ===== */
.card-scan {
  position: relative;      /* så rammen kan placeres i forhold til boksen */
  align-items: flex-start; /* teksten står til venstre */
  text-align: left;
  padding-right: 40%;      /* plads til rammen i højre side */
  background: var(--color-lavender);
}

.card-scan h2 {
  font-size: 32px;
  line-height: 1.1;
}

.card-scan .button {
  width: auto;
  padding: 10px 20px; /* mindre knap end standard */
  border: none;       /* ingen ramme – knappen er fyldt, så rammen fylder bare ekstra */
  background: var(--color-red); /* fyldt knap */
  color: #fff;                  /* hvid tekst på den røde baggrund */
}

/* Rammen i højre side. right: -20px får den til at gå ud over boksen og helt ud til skærmens kant */
.scan-frame {
  position: absolute;
  top: 50%;
  transform: translateY(-50%); /* placerer rammen lodret i midten af boksen */
  right: -20px;
  width: 130px;
  padding-right: 20px; /* de 20px uden for boksen – holder ikonet i midten af den del, der er inde i boksen */
  height: 110px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 5px solid var(--color-red);
  border-right: none; /* ingen højre kant – rammen "fortsætter" ud af skærmen */
}

.scan-frame .card-icon {
  width: 52px;
  height: 52px;
}

/* ===== Kort ===== */
.card-map {
  border: 6px solid var(--color-petrol);
}

/* ===== Knap ===== */
.button {
  margin-top: 8px;
  padding: 12px 24px;
  width: 100%;
  border: 5px solid var(--color-text); /* kun en ramme, ingen fyld – samme tykkelse som velkomstrammen */
  color: var(--color-text);
  font-weight: 700;
  text-decoration: none;
}

/* ===== Søgefelt ===== */
.search {
  padding: 14px 16px;
  border: 3px solid var(--color-text);
  font-family: inherit;
  font-size: 18px;
}
</style>
