import { useEffect, useState } from 'react'
import Icon from '@mui/material/Icon'
import Typography from '@mui/material/Typography'
import classes from './IconWithSubtitle.module.css'

interface Props {
  title: string
  subtitle: string
  icon: string
  onClick?: () => void
  active: boolean
  setActive: (active: boolean) => void
}

export const IconWithSubtitle = (props: Props) => {
  const [style, setStyle] = useState([classes.container])

  useEffect(() => {
    if (props.active) {
      setStyle((current) => [...current, classes.active])
    } else {
      setStyle([classes.container])
    }
  }, [props.active])

  const clickHandler = () => {
    if (props.onClick) {
      props.onClick()
    }
  }

  return (
    <div className={style.join(' ')} onClick={clickHandler}>
      <Icon sx={{ color: '#FFFFFF' }} fontSize={'large'}>
        {props.icon}
      </Icon>
      <div className={classes.textContainer}>
        <Typography component={'h2'} className={classes.firstSlide}>
          {props.title}
        </Typography>
        <Typography variant={'body2'} className={classes.subtitle}>
          {props.subtitle}
        </Typography>
      </div>
    </div>
  )
}
