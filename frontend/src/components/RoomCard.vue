<template>
  <div class="room-card">
    <button class="close-button" aria-label="Luk" @click="$emit('close')">×</button>
    <p v-if="isHere" class="you-are-here">Du er her</p>
    <p class="room-level">Etage {{ room.levels[0] }}</p>
    <h2>{{ title }}</h2>

    <!-- Knapperne står øverst, så man kan lytte i stedet for at læse listen -->
    <div class="card-buttons">
      <button class="read-button" @click="readAloud">
        <img :src="speakerIcon" alt="" />
        Læs højt
      </button>
      <button v-if="hasRoute && !route" class="route-button" @click="$emit('start-route')">Vis vej hertil</button>
    </div>

    <ol v-if="route" class="route-steps">
      <li
        v-for="(step, index) in route.steps"
        :key="index"
        :class="{ active: step.level === currentLevel }"
        @click="$emit('show-step', step)"
      >
        <span class="step-level">Etage {{ step.level }}</span>
        {{ step.text }}
      </li>
    </ol>

    <ul v-else-if="artworks.length > 0" class="artwork-list">
      <li v-for="artwork in artworks" :key="artwork.id">
        <strong>{{ artwork.title }}</strong>
        <span>{{ artwork.artist }}, {{ artwork.artwork_year }}</span>
      </li>
    </ul>
    <!-- Kun ved udstillingssale – ikke ved toilet, café osv. -->
    <p v-else-if="!room.icon" class="no-artworks">Der er ingen værker i rummet.</p>
  </div>
</template>

<script>
import speakerIcon from '../assets/icons/speaker-icon.svg'

export default {
  name: 'RoomCard',
  props: {
    room: Object,
    title: String,
    artworks: Array,
    route: Object,
    hasRoute: Boolean,
    currentLevel: Number,
    isHere: Boolean,
  },
  emits: ['close', 'start-route', 'show-step'],
  data() {
    return {
      speakerIcon,
    }
  },
  beforeUnmount() {
    speechSynthesis.cancel()
  },
  methods: {
    readAloud() {
      let text = this.title + '. '
      if (this.route) {
        text += 'Vejen herhen: '
        this.route.steps.forEach((step) => {
          text += step.text + ' '
        })
      } else if (this.artworks.length === 0) {
        text += 'Der er ingen værker i rummet.'
      } else {
        text += 'Værker i rummet: '
        this.artworks.forEach((artwork) => {
          text += artwork.title + ', af ' + artwork.artist + '. '
        })
      }

      const speech = new SpeechSynthesisUtterance(text)
      speech.lang = 'da-DK'
      speechSynthesis.cancel()
      speechSynthesis.speak(speech)
    },
  },
}
</script>

<style scoped>
h2,
p {
  margin: 0;
}

.room-card {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  padding: 20px;
  background: #fff;
  border-top: 8px solid var(--color-yellow);
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.15);
}

.close-button {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 44px;
  height: 44px;
  border: none;
  background: none;
  color: var(--color-text);
  font-size: 30px;
}

.you-are-here {
  display: inline-block;
  margin-bottom: 6px;
  padding: 2px 8px;
  background: var(--color-red);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.room-level {
  font-size: 16px;
}

.artwork-list {
  max-height: 25vh; /* kun listen scroller, så knapperne altid kan ses */
  overflow-y: auto;
  margin: 16px 0 0;
  padding: 16px 0 0;
  border-top: 1px solid #ddd;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.artwork-list li {
  display: flex;
  flex-direction: column;
}

.artwork-list span {
  font-size: 16px;
  color: #555;
}

.no-artworks {
  margin-top: 16px;
}

.card-buttons {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.read-button,
.route-button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border: none;
  background: var(--color-navy);
  color: #fff;
  font-family: inherit;
  font-size: 16px;
  font-weight: 700;
}

.route-button {
  background: var(--color-red);
}

.read-button img {
  width: 22px;
  height: 22px;
  filter: invert(1);
}

/* Vejens trin */
.route-steps {
  margin: 16px 0 0;
  padding: 16px 0 0;
  border-top: 1px solid #ddd;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.route-steps li {
  padding: 10px 12px;
  border-left: 6px solid #ddd;
  cursor: pointer;
}

.route-steps li.active {
  border-left-color: var(--color-red);
  background: #f7f5f0;
}

.step-level {
  display: block;
  font-size: 14px;
  font-weight: 700;
}
</style>
