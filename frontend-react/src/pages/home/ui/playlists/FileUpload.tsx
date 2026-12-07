import { useEffect, useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { uploadTrack } from '@/shared/api'
import classes from './FileUpload.module.css'

const isMp3 = (file: File) => file.name.toLowerCase().endsWith('.mp3')

export const FileUpload = () => {
  const id = useId()
  const abortRef = useRef<AbortController | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null
    if (selected && !isMp3(selected)) {
      event.target.value = ''
      setFile(null)
      setError('Можно загрузить только MP3-файл')
      return
    }

    setFile(selected)
    setError(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!file) {
      setError('Сначала выберите файл')
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setIsUploading(true)
    setError(null)

    void uploadTrack(file, controller.signal)
      .then(() => {
        if (!controller.signal.aborted) {
          setIsUploading(false)
        }
      })
      .catch(() => {
        if (controller.signal.aborted) {
          return
        }
        setError('Не удалось загрузить трек')
        setIsUploading(false)
      })
  }

  return (
    <form className={classes.form} id={'uploadForm'} onSubmit={handleSubmit}>
      <input
        id={id}
        className={classes.inputFile}
        type={'file'}
        accept={'.mp3,audio/mpeg'}
        onChange={handleFileChange}
        disabled={isUploading}
      />
      <label className={classes.inputFileBtn} htmlFor={id}>
        Загрузите свой трек
      </label>
      <button
        className={classes.submitButton}
        type={'submit'}
        disabled={isUploading}
      >
        {isUploading ? 'Загрузка…' : 'Загрузить'}
      </button>
      {file ? <span className={classes.fileName}>{file.name}</span> : null}
      {error ? (
        <p className={classes.error} role={'alert'}>
          {error}
        </p>
      ) : null}
    </form>
  )
}
