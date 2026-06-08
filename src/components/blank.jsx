import React, {useEffect} from 'react'

const Blank = (props) => {
  const [value, setValue] = React.useState(props.value || '')

  useEffect(() => {
    if (props.value !== value) {
      setValue(props.value)
    }
  }, [props.value])

  const onChange = ({target: {value}}) => {
    setValue(value)
    props.onChange(value)
  }

  const onBlur = () => {
    props.onBlur()
  }

  const inputClasses = `${props.inputClassName || ''} codio-fib-simple-input`
  const classes = `${props.className || ''} codio-fib-simple-wrapper`
  return (
    <span className={classes}>
        <input
          type='text'
          className={inputClasses}
          value={value || ''}
          onChange={onChange}
          onBlur={onBlur}
          disabled={props.disabled}
        />
      </span>
  )
}

export default Blank
