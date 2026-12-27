let audioContext: AudioContext | null = null

/** Un seul « ding-dong » (Hz), joué une fois. */
const MELODY = [880, 660]
const NOTE_SPACING_S = 0.22
const NOTE_PEAK_GAIN = 0.9

/** Sonnerie générée par le navigateur (aucun fichier audio à héberger), volontairement forte. */
export function playBeep(): void {
  try {
    audioContext ??= new AudioContext()
    const context = audioContext
    void context.resume()

    // Le compresseur évite la saturation tout en gardant un volume élevé
    const compressor = context.createDynamicsCompressor()
    compressor.connect(context.destination)

    MELODY.forEach((frequency, index) => {
      const start = context.currentTime + index * NOTE_SPACING_S
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(NOTE_PEAK_GAIN, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.4)
      oscillator.connect(gain).connect(compressor)
      oscillator.start(start)
      oscillator.stop(start + 0.45)
    })
  } catch {
    // audio indisponible : l'alerte visuelle suffit
  }
}
