import Icon from '@mui/material/Icon'
import Typography from '@mui/material/Typography'
import classes from './IconWithSubtitle.module.css'

interface Props {
  title: string
  subtitle: string
  icon: string
  onClick: () => void
  active: boolean
  expanded: boolean
}

export const IconWithSubtitle = (props: Props) => {
  return (
    <button
      type={'button'}
      className={
        props.active
          ? `${classes.container} ${classes.active}`
          : classes.container
      }
      aria-haspopup={'dialog'}
      aria-expanded={props.expanded}
      aria-label={`${props.title}. ${props.subtitle}`}
      onClick={props.onClick}
    >
      <Icon sx={{ color: '#FFFFFF' }} fontSize={'large'}>
        {props.icon}
      </Icon>
      <span className={classes.textContainer}>
        <Typography component={'span'} className={classes.firstSlide}>
          {props.title}
        </Typography>
        <Typography
          variant={'body2'}
          component={'span'}
          className={classes.subtitle}
        >
          {props.subtitle}
        </Typography>
      </span>
    </button>
  )
}
