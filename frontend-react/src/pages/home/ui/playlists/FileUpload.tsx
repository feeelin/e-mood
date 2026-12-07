import { useId } from 'react'
import { UPLOAD_TRACK_URL } from '@/shared/config'
import classes from './FileUpload.module.css'

export const FileUpload = () => {
  const id = useId()

  const postSong = () => {
    fetch(UPLOAD_TRACK_URL, {
      method: 'POST',
    })
      .then((r) => r.json())
      .then((json) => console.log(json))
      .catch((e) => console.log(e))
  }

  return (
    <form
      className={classes.form}
      id={'uploadForm'}
      onSubmit={() => postSong()}
    >
      <label htmlFor={id}>
        <span className={classes.inputFileBtn}>Загрузите свой трек</span>
      </label>
    </form>
  )
}
