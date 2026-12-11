<script>

export default {
  name: 'QRScanner',
  data() {
    return {
      isStarting: false,
      isScanning: false,
      scanResult: '',
      errorMessage: '',
      scannerControls: null,
      disposed: false,
    }
  },
  computed: {
    buttonLabel() {
      if (this.isStarting) return 'Starter kamera…'
      if (this.isScanning) return 'Stop scanning'
      return this.scanResult ? 'Scan igen' : 'Start scanning'
    },
  },
  methods: {
    async startScanner() {
      if (this.isStarting || this.isScanning) return

      this.errorMessage = ''
      this.scanResult = ''

      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        this.errorMessage = 'Kameraet kræver en sikker forbindelse (HTTPS).'
        return
      }

      this.isStarting = true
      this.isScanning = true

      try {
        const { BrowserQRCodeReader } = await import('@zxing/browser')
        const reader = new BrowserQRCodeReader()
        const controls = await reader.decodeFromVideoDevice(
          undefined,
          this.$refs.video,
          (result) => {
            if (!result || this.scanResult) return
            this.scanResult = result.getText()
            this.isScanning = false
            this.scannerControls?.stop()
            // QR-koden kan være et helt link (.../kort/museum/101) eller bare "101" – vi tager det sidste stykke
            const room = this.scanResult.split('/').pop()
            this.$router.push('/kort/museum/' + room)
          },
        )

        this.scannerControls = controls
        if (this.disposed || !this.isScanning) {
          controls.stop()
          this.scannerControls = null
        } else {
          this.isScanning = true
        }
      } catch (error) {
        this.isScanning = false
        this.errorMessage = error?.name === 'NotAllowedError'
          ? 'Kameraadgang blev afvist. Tillad kameraet i browserens indstillinger, og prøv igen.'
          : error?.name === 'NotFoundError'
            ? 'Der blev ikke fundet et kamera på denne enhed.'
            : 'Kameraet kunne ikke startes. Kontrollér kameraadgangen, og prøv igen.'
      } finally {
        this.isStarting = false
      }
    },
    stopScanner() {
      this.isScanning = false
      this.scannerControls?.stop()
      this.scannerControls = null
    },
  },
  beforeUnmount() {
    this.disposed = true
    this.stopScanner()
  },
}
</script>

<template>
  <section class="qr-scanner" aria-labelledby="scanner-title">
    <h1 id="scanner-title">Scan QR-kode</h1>
    <p class="intro">Hold kameraet hen over QR-koden ved kunstværket.</p>

    <div class="camera-view" :class="{ 'camera-view--active': isStarting || isScanning }">
      <video
        ref="video"
        class="camera-video"
        autoplay
        muted
        playsinline
        aria-label="Kameravisning til QR-scanning"
      ></video>
      <div class="scan-frame" aria-hidden="true">
        <span class="corner corner--top-left"></span>
        <span class="corner corner--top-right"></span>
        <span class="corner corner--bottom-left"></span>
        <span class="corner corner--bottom-right"></span>
        <span class="scan-line"></span>
      </div>
      <p v-if="isStarting" class="camera-placeholder">
        Venter på kameraadgang…
      </p>
      <p v-else-if="!isScanning && !scanResult" class="camera-placeholder">
        Kameraet vises her
      </p>
    </div>

    <p class="instruction">Når koden er scannet, vises information om kunstværket.</p>

    <p v-if="errorMessage" class="message message--error" role="alert">
      {{ errorMessage }}
    </p>

    <div v-if="scanResult" class="result" aria-live="polite">
      <h2>QR-kode fundet</h2>
      <p>{{ scanResult }}</p>
    </div>

    <button
      class="scan-button"
      type="button"
      :disabled="isStarting"
      @click="isScanning ? stopScanner() : startScanner()"
    >
      {{ buttonLabel }}
    </button>
  </section>
</template>

<style scoped>
.qr-scanner {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 16px;
}

.qr-scanner h1,
.qr-scanner h2,
.qr-scanner p {
  text-align: center;
  align-items: center;
  margin: 0;
}

.intro {
  margin-top: -8px !important;
}

.camera-view {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 4 / 5;
  max-height: min(52vh, 480px);
  overflow: hidden;
  background: #171717;
}

.camera-video {
  position: absolute;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
}

.camera-view--active .camera-video {
  opacity: 1;
}

.camera-placeholder {
  color: #fff;
  font-size: 16px;
}

.scan-frame {
  position: absolute;
  width: min(66vw, 260px);
  aspect-ratio: 1;
}

.corner {
  position: absolute;
  width: 36px;
  height: 36px;
  border-color: var(--color-yellow);
  border-style: solid;
}

.corner--top-left {
  top: 0;
  left: 0;
  border-width: 5px 0 0 5px;
}

.corner--top-right {
  top: 0;
  right: 0;
  border-width: 5px 5px 0 0;
}

.corner--bottom-left {
  bottom: 0;
  left: 0;
  border-width: 0 0 5px 5px;
}

.corner--bottom-right {
  right: 0;
  bottom: 0;
  border-width: 0 5px 5px 0;
}

.scan-line {
  position: absolute;
  top: 50%;
  right: 8px;
  left: 8px;
  height: 2px;
  background: var(--color-yellow);
  box-shadow: 0 0 10px var(--color-yellow);
}

.instruction {
  text-align: center;
}

.message {
  padding: 12px;
  font-size: 16px;
}

.message--error {
  border-left: 4px solid var(--color-red);
  background: #fff0f0;
}

.result {
  padding: 16px;
  overflow-wrap: anywhere;
  background: var(--color-lime);
}

.result h2 {
  margin-bottom: 4px;
  font-size: 22px;
}

.result p {
  font-size: 16px;
}

.scan-button {
  min-height: 54px;
  margin-top: 4px;
  padding: 12px 20px;
  border: 0;
  background: var(--color-yellow);
  color: var(--color-text);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.scan-button:disabled {
  cursor: wait;
}

@media (min-width: 700px) {
  .qr-scanner {
    max-width: 480px;
    margin: 0 auto;
  }
}
</style>
