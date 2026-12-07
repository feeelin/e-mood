import Slider from '@mui/material/Slider'
import { Box } from '@mui/material'
import classes from './TrackSlider.module.css'

interface Props {
  duration: number | null
  currentDuration: number
}

export const TrackSlider = (props: Props) => {
  const duration = props.duration ?? 0
  const maxValue = Math.floor(duration / 1000)
  const marks = [
    {
      value: 0,
      label: '0:00',
    },
    {
      value: Math.floor(duration / 1000),
      label: `${Math.floor(duration / 60000)}:${Math.floor(duration % 60)}`,
    },
  ]

  console.log(marks)

  const sliderProps = { ...props, fullWidth: true }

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
          {...sliderProps}
          value={props.currentDuration}
          max={maxValue}
          marks={marks}
          color={'secondary'}
        />
      </Box>
    </div>
  )
}
