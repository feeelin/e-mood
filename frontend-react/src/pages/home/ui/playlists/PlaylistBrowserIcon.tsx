import Icon from '@mui/material/Icon'
import IconButton from '@mui/material/IconButton'

interface Props {
  open: () => void
}

export const PlaylistBrowserIcon = (props: Props) => {
  return (
    <IconButton
      aria-label={'Открыть обзор плейлистов'}
      color={'inherit'}
      onClick={props.open}
    >
      <Icon fontSize={'large'} sx={{ color: 'white' }}>
        explore
      </Icon>
    </IconButton>
  )
}
