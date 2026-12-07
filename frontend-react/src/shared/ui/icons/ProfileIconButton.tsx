import Icon from '@mui/material/Icon'

interface Props {
  open: () => void
}

export const ProfileIconButton = (props: Props) => {
  return (
    <Icon
      fontSize={'large'}
      sx={{ color: 'white', cursor: 'pointer' }}
      onClick={() => props.open()}
    >
      account_circle
    </Icon>
  )
}
