import { Box, Slider } from '@mui/material'
import classes from './TrackSlider.module.css'

interface Props {
  duration: number | null
}

const toSeconds = (milliseconds: number) => Math.floor(milliseconds / 1000)

const formatTime = (milliseconds: number) => {
  const totalSeconds = toSeconds(milliseconds)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export const TrackSlider = (props: Props) => {
  const duration = props.duration ?? 0
  const maxSeconds = toSeconds(duration)
  const marks =
    maxSeconds === 0
      ? [{ value: 0, label: formatTime(0) }]
      : [
          { value: 0, label: formatTime(0) },
          { value: maxSeconds, label: formatTime(duration) },
        ]

  return (
    <div className={classes.container}>
      <Box sx={{ width: '90%' }}>
        <Slider
          sx={{
            '& .MuiSlider-thumb': {
              borderRadius: '1px',
              width: '0px',
            },
          }}
          aria-label={'Позиция трека'}
          value={0}
          max={maxSeconds}
          marks={marks}
          color={'secondary'}
        />
      </Box>
    </div>
  )
}
