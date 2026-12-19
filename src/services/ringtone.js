let context = null
let timer = null
let ringing = false
let activeTones = new Set()

export async function unlockRingtone() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext

  if (!AudioContext) return false

  if (!context || context.state === 'closed') {
    context = new AudioContext()
  }

  await context.resume()
  return context.state === 'running'
}

function tone(frequency, start, duration) {
  if (!context || context.state !== 'running') return

  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = 'sine'
  oscillator.frequency.value = frequency

  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.12, start + 0.04)
  gain.gain.setValueAtTime(0.12, start + duration - 0.05)
  gain.gain.linearRampToValueAtTime(0, start + duration)

  oscillator.connect(gain)
  gain.connect(context.destination)

  activeTones.add(oscillator)

  oscillator.onended = () => {
    activeTones.delete(oscillator)
    oscillator.disconnect()
    gain.disconnect()
  }

  oscillator.start(start)
  oscillator.stop(start + duration)
}

function ring() {
  if (!ringing || !context) return

  const now = context.currentTime

  tone(523.25, now, 0.35)
  tone(659.25, now + 0.4, 0.35)
  tone(783.99, now + 0.8, 0.45)
}

export function startRingtone() {
  stopRingtone()

  if (!context || context.state !== 'running') {
    return false
  }

  ringing = true
  ring()
  timer = setInterval(ring, 2800)

  return true
}

export function stopRingtone() {
  ringing = false

  if (timer) {
    clearInterval(timer)
    timer = null
  }

  activeTones.forEach(tone => {
    try { tone.stop() } catch {}
  })

  activeTones.clear()
}
