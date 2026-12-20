import { useEffect } from 'react'
import { unlockRingtone } from './ringtone'

export function useCallAudio() {
  useEffect(() => {
    let disposed = false

    const enableAudio = async () => {
      const ready = await unlockRingtone()

      if (ready && !disposed) {
        window.removeEventListener('pointerdown', enableAudio)
        window.removeEventListener('keydown', enableAudio)
      }
    }

    window.addEventListener('pointerdown', enableAudio)
    window.addEventListener('keydown', enableAudio)

    return () => {
      disposed = true
      window.removeEventListener('pointerdown', enableAudio)
      window.removeEventListener('keydown', enableAudio)
    }
  }, [])
}
