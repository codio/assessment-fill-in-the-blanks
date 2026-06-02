import _ from 'lodash'

import {isMarkdownImages, isRegExp} from '../helper'

const normalizeAnswer = (answer) => answer?.trim().toLowerCase()

const compareRegExp = (answer, expected) => {
  expected = expected.trim()
  const regExp = new RegExp(expected.substring(1, expected.length - 1))
  return answer.match(regExp) != null
}

const isOneOf = (expected) => {
  if (!expected) {
    return false
  }
  expected = expected.trim()
  return _.startsWith(expected, '"')
    && _.endsWith(expected, '"')
    && expected.split(/",\s*"/).length > 1
}

const compareOneOf = (answer, expected) => {
  expected = expected.trim()
  const arr =  expected
    .substring(1, expected.length - 1)
    .split(/",\s*"/)
  return arr.includes(answer)
}

export const isCorrectAnswer = (current, right) => {
  if (isOneOf(right)) {
    return compareOneOf(current, right)
  }
  if (isRegExp(right)) {
    return compareRegExp(current, right)
  }
  return normalizeAnswer(current) === normalizeAnswer(right)
}

const Result = (props) => {
  const formatOption = (value) => {
    if (isMarkdownImages(value)) {
      value = _.map(
        value.split(/,\s*/),
        s => s.replace(/^['"]/, '').replace(/['"]$/, '')
      ).join(' ')
      return <Markdown source={value} />
    }
    return value
  }
  const {current, right} = props
  if (right === null) {
    return (
      <span className='codio-fib-simple-wrapper'>
          <span className='codio-fib-simple-input'>
            {formatOption(current)}
          </span>
        </span>
    )
  }

  const isCorrect = isCorrectAnswer(current, right)
  let wrong = null

  if (!isCorrect) {
    wrong = (
      <span className='codio-assessment-fib-wrong'>
          {formatOption(current)}
        </span>
    )
  }

  const ok = isCorrect ? current : right
  const extraFeedbackFullClass = props.extraFeedbackClass
    ? props.extraFeedbackClass + (isCorrect ? '-correct' : '-wrong') : ''
  const extraFeedbackFull = extraFeedbackFullClass ? <i className={extraFeedbackFullClass}></i> : ''

  return (
    <span className='codio-fib-simple-wrapper'>
        {wrong}
      <span className='codio-assessment-fib-ok'>
          {formatOption(ok)}
        </span>
      {extraFeedbackFull}
      </span>
  )
}

export default Result

