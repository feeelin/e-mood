import Icon from '@mui/material/Icon'
import Fab from '@mui/material/Fab'

export const PreviousButton = () => {
  return (
    <Fab sx={{ width: '8vh', height: '8vh' }}>
      <Icon fontSize={'large'}>skip_previous</Icon>
    </Fab>
  )
}
