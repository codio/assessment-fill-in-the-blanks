import React, {useEffect} from 'react'
import _ from 'lodash'
import Select from 'react-select'

import Markdown from '../../markdown'
import {isMarkdownImages} from '../helper'
import classNames from 'classnames'

const Dropdown = (props) => {
  const [options, setOptions] = React.useState(null)
  const [selectedOption, setSelectedOption] = React.useState(null)
  useEffect(() => {
    const options = getOptions()
    const selectedOption = props.value ? _.find(options, {value: props.value}) : null
    setOptions(options)
    setSelectedOption(selectedOption)
  }, [props.value])

  const onChange = (selectedOption) => {
    setSelectedOption(selectedOption)
    props.onChange(selectedOption.value)
  }

  const onBlur = () => {
    props.onBlur()
  }

  const getOptions = () => {
    const blanks = _.uniq(props.blanks)
    return _(blanks).flatMap(blank => {
      return blank.type && blank.type === 'oneOf' ? blank.value : [blank]
    }).map(val => ({value: val, label: val})).value()
  }

  const formatOptionLabel = ({value}) => {
    if (isMarkdownImages(value)) {
      return <Markdown source={value}/>
    }
    return value
  }
  const inputClasses = classNames(props.inputClassName, 'codio-fib-select')
  return (
    <Select
      className={inputClasses}
      classNamePrefix='fib-react-select'
      value={selectedOption}
      onChange={onChange}
      onBlur={onBlur}
      isDisabled={props.disabled}
      options={options}
      isSearchable={false}
      tabIndex={0}
      menuPortalTarget={document.body}
      menuShouldScrollIntoView={false}
      formatOptionLabel={formatOptionLabel}
      placeholder='Select an answer'
    />
  )
}

export default Dropdown
