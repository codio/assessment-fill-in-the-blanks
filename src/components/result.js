import _ from 'lodash'

import {isRegExp} from '../helper'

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
