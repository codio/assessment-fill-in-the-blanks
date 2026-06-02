import _ from 'lodash'

export const IMAGE_REG_EX = /^\!\[[^\]]*\]\([^\)]*\)/

export const isRegExp = (expected) => {
  if (!expected) {
    return false
  }
  expected = expected.trim()
  return _.startsWith(expected, "/")
    && _.endsWith(expected, "/")
    && expected.length > 1
}

export const isMarkdownImage = (str) => {
  return _.isString(str) && str.match(IMAGE_REG_EX) !== null
}

export const isMarkdownImages = (str) => {
  const splitted = _.map(
    str.split(/,\s*/),
    s => s.replace(/^['"]/, '').replace(/['"]$/, '')
  )
  return _.every(splitted, isMarkdownImage)
}

export const replaceLastSpaceWithNbsp = (str) => {
  return _.isString(str) ? str.replace(/ $/, '&nbsp;').replace(/^ /, '&nbsp;') : str
}
