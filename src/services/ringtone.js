let context = null
let timer = null
let ringing = false
let activeTones = new Set()
let master = null

export async function unlockRingtone() {
  const AudioContext =
    window.AudioContext || window.webkitAudioContext

  if (!AudioContext) return false

  try {
    if (!context || context.state === 'closed') {
      context = new AudioContext()

      master = context.createDynamicsCompressor()
      master.threshold.value = -10
      master.knee.value = 10
      master.ratio.value = 4
      master.attack.value = 0.003
      master.release.value = 0.15
      master.connect(context.destination)
    }

    await context.resume()

    return context.state === 'running'
  } catch {
    return false
  }
}

function tone(frequency, start, duration, volume = 0.65) {
  if (!context || context.state !== 'running') return

  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = 'triangle'
  oscillator.frequency.value = frequency

  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + 0.025)
  gain.gain.setValueAtTime(volume, start + duration - 0.04)
  gain.gain.linearRampToValueAtTime(0, start + duration)

  oscillator.connect(gain)
  gain.connect(master || context.destination)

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

  const now = context.currentTime + 0.02

  const melody = [
    [659.25, 0.00, 0.22],
    [880.00, 0.25, 0.22],
    [1046.50, 0.50, 0.30],
    [880.00, 0.85, 0.22],
    [659.25, 1.10, 0.35],
  ]

  melody.forEach(([frequency, offset, duration]) => {
    tone(frequency, now + offset, duration, 0.65)
    tone(frequency * 0.5, now + offset, duration, 0.15)
  })

  try {
    navigator.vibrate?.([500, 200, 500])
  } catch {}
}

export function startRingtone() {
  stopRingtone()

  if (!context || context.state !== 'running') {
    return false
  }

  ringing = true
  ring()

  timer = setInterval(ring, 2300)

  return true
}

export function stopRingtone() {
  ringing = false

  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }

  activeTones.forEach(oscillator => {
    try { oscillator.stop() } catch {}
  })

  activeTones.clear()

  try {
    navigator.vibrate?.(0)
  } catch {}
}

export function playConnectedSound() {
  stopRingtone()

  if (!context || context.state !== 'running') return

  const now = context.currentTime + 0.02

  tone(523.25, now, 0.15, 0.3)
  tone(783.99, now + 0.18, 0.22, 0.3)
}

export function playEndedSound() {
  stopRingtone()

  if (!context || context.state !== 'running') return

  const now = context.currentTime + 0.02

  tone(659.25, now, 0.15, 0.3)
  tone(392.00, now + 0.18, 0.22, 0.3)
}
