import Icon from '@mui/material/Icon'
import IconButton from '@mui/material/IconButton'

interface Props {
  open: () => void
}

export const ProfileIconButton = (props: Props) => {
  return (
    <IconButton
      aria-label={'Открыть профиль'}
      color={'inherit'}
      onClick={props.open}
    >
      <Icon fontSize={'large'} sx={{ color: 'white' }}>
        account_circle
      </Icon>
    </IconButton>
  )
}
