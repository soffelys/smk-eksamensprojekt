<template>
  <section class="home">
    <!-- Velkomst: billede som baggrund med en limegrøn ramme langs kanten, tekst i midten af rammen -->
    <div class="welcome">
      <div class="welcome-text">
        <h1>Velkommen til SMK</h1>
        <p>Oplev museet på din egen måde.</p>
      </div>
    </div>

    <!-- Scan QR: tekst til venstre, SMK-ramme med QR-ikon til højre, der går ud over kanten -->
    <div class="card-scan">
      <h2>Scan et værk</h2>
      <p>Læs om værket og se hvor du er.</p>
      <router-link to="/scan" class="button">Åbn scanner</router-link>

      <span class="scan-frame">
        <img :src="qrIcon" alt="" class="card-icon" />
      </span>
    </div>

    <h2>Find rundt på SMK</h2>

    <!-- Kort: kortbillede som baggrund, smal ramme til pynt til venstre, ikon og tekst til højre. Hele boksen er et link -->
    <router-link to="/kort" class="card-map">
      <span class="map-frame"></span>
      <div class="map-text">
        <img :src="mapIcon" alt="" class="card-icon" />
        <h2>Kort over museet</h2>
        <p>Find vej til rum og værker.</p>
        <!-- Ligner en knap. Det er en span, fordi hele boksen allerede er et link -->
        <span class="button map-button">Åbn kort</span>
      </div>
    </router-link>

    <!-- Søgefelt (virker ikke endnu) -->
    <input type="search" class="search" placeholder="Søg efter værk eller rum" />
  </section>
</template>

<script>
import qrIcon from '../assets/icons/qr-icon.svg'
import mapIcon from '../assets/icons/map-icon.svg'

export default {
  name: 'HomeView',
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

.card-icon {
  width: 40px;
  height: 40px;
}

/* Fælles for begge knapper – farven sættes længere nede ved hver boks */
.button {
  margin-top: 8px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 700;
  text-decoration: none;
}

/* ===== Velkomst ===== */
.welcome {
  display: flex;
  min-height: 230px;
  padding: 16px; /* afstanden fra billedets kant til rammen – ens hele vejen rundt */
  background-image: url('../assets/img/smk-baggrundsbillede-3.jpg');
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

/* ===== Scan ===== */
.card-scan {
  position: relative;      /* så rammen kan placeres i forhold til boksen */
  display: flex;
  flex-direction: column;
  align-items: flex-start; /* teksten står til venstre */
  gap: 8px;
  padding: 24px;
  padding-right: 40%;      /* plads til rammen i højre side */
  background: var(--color-lavender);
}

.card-scan p,
.map-text p {
  text-wrap: balance; /* fordeler teksten, så linjerne bliver omtrent lige lange */
}

.card-scan .button {
  background: var(--color-red);
  color: #fff; /* hvid tekst på den røde knap */
}

/* Rammen i højre side. right: -20px får den til at gå ud over boksen og helt ud til skærmens kant */
.scan-frame {
  position: absolute;
  top: 50%;
  transform: translateY(-50%); /* placerer rammen lodret i midten af boksen */
  right: -20px;
  width: calc(34% + 20px); /* 34% af boksen + de 20px ud til skærmkanten – bliver mindre på smalle skærme */
  height: 110px;
  display: flex;           /* ikonet i midten af rammen */
  align-items: center;
  justify-content: center;
  padding-right: 20px;     /* de 20px uden for boksen – holder ikonet i midten af den del, der er inde i boksen */
  border: 5px solid var(--color-red);
  border-right: none; /* ingen højre kant – rammen "fortsætter" ud af skærmen */
}

/* ===== Kort ===== */
.card-map {
  display: flex;
  align-items: center;
  gap: 20px;
  min-height: 200px;
  padding: 16px; /* afstanden fra kanten til rammen – samme som på velkomstbilledet */
  /* Et mørkt, halvgennemsigtigt natblåt lag lægges over kortbilledet, så teksten kan læses */
  background-image:
    linear-gradient(rgba(61, 56, 98, 0.88), rgba(61, 56, 98, 0.88)),
    url('../assets/img/map-placeholder.png'); /* midlertidigt billede, indtil kortet er lavet */
  background-size: cover;     /* kortbilledet fylder hele boksen */
  background-position: center;
  color: #fff; /* hvid tekst på det mørke lag */
  text-decoration: none;
}

/* Smal ramme i venstre side, ligesom på velkomstbilledet */
.map-frame {
  align-self: stretch; /* rammen går fra top til bund */
  width: 30%; /* smal ramme – kun til pynt */
  border: 5px solid var(--color-yellow);
}

/* Højre side: ikon og tekst */
.map-text {
  flex: 1; /* teksten fylder resten af pladsen */
  display: flex;
  flex-direction: column;
  align-items: center; /* ikon og tekst i midten */
  text-align: center;
}

.map-text .card-icon {
  filter: invert(1); /* vender det sorte ikon til hvidt */
}

.map-button {
  padding: 6px 14px; /* lavere end "Åbn scanner" – det er hele boksen, man trykker på */
  background: var(--color-yellow);
  color: var(--color-text); /* sort tekst på gul – høj kontrast */
}

/* ===== Søgefelt ===== */
.search {
  padding: 14px 16px;
  border: 3px solid var(--color-text);
  font-family: inherit;
  font-size: 18px;
}
</style>
