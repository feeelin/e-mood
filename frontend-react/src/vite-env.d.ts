/// <reference types="vite/client" />

// use-sound 4.0.1 ships typings but omits them from package.json "exports".
// With moduleResolution "bundler" TypeScript cannot see them, so mirror the
// small part of the public contract this app uses.
declare module 'use-sound' {
  interface PlayOptions {
    id?: string
    forceSoundEnabled?: boolean
    playbackRate?: number
  }

  type PlayFunction = (options?: PlayOptions) => void

  interface ExposedData {
    sound: unknown
    stop: (id?: string) => void
    pause: (id?: string) => void
    duration: number | null
  }

  type ReturnedValue = [PlayFunction, ExposedData]

  export default function useSound(
    src: string | string[],
    options?: Record<string, unknown>,
  ): ReturnedValue
}
