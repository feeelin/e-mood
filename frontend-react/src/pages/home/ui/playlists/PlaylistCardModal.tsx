import Avatar from '@mui/material/Avatar'
import Button from '@mui/material/Button'
import Modal from '@mui/material/Modal'
import Typography from '@mui/material/Typography'
import type { IPlaylist } from '@/shared/api'
import classes from './PlaylistCardModal.module.css'

interface Props {
  playlist?: IPlaylist
  open: boolean
  close: () => void
}

export const PlaylistCardModal = (props: Props) => {
  return (
    <Modal open={props.open} onClose={props.close}>
      <div className={classes.container}>
        <div className={classes.closeBtn}>
          <Button
            color="secondary"
            onClick={() => props.close()}
            variant="contained"
          >
            Закрыть
          </Button>
        </div>

        <div className={classes.contentContainer}>
          <Avatar src={props.playlist?.coverUrl} />
          <div className={classes.textContainer}>
            <Typography variant={'h3'} component={'h3'}>
              {props.playlist?.name}
            </Typography>
            <Typography variant={'body2'} component={'p'}>
              {props.playlist?.description}
            </Typography>
          </div>
        </div>
        <div className={classes.songsList}>
          <ol>
            {props.playlist?.tracks?.map((track, index) => (
              <Typography
                key={track.id ?? index}
                className={classes.song}
                variant={'body1'}
                component={'li'}
              >
                {index + 1}. {track.title} - {track.artist}
              </Typography>
            ))}
          </ol>
        </div>
        <div>
          <Button variant="contained" color="inherit">
            Добавить
          </Button>
        </div>
      </div>
    </Modal>
  )
}
