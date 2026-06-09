import _ from 'lodash'
import {useEffect, useEffectEvent, useState} from "react";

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

export const mathjaxRefresh = window.codioAssessmentsHelper.debounce(() => {
  MathJax.typeset();
}, 50)

const FIB_TOKENS = {
  REG_EX: 'regEx',
  ONE_OF: 'oneOf'
}

function parseFibBlanks(blanks) {
  return blanks
    .map((blank) => {
      if (
        blank.startsWith('/') &&
        blank.endsWith('/') &&
        blank.length > 1
      ) {
        return {
          type: FIB_TOKENS.REG_EX,
          value: blank
        }
      } else if (
        blank.startsWith('"') &&
        blank.endsWith('"') &&
        blank.split(/",\s*"/).length > 1
      ) {
        return {
          type: FIB_TOKENS.ONE_OF,
          value: blank.substring(1, blank.length - 1).split(/",\s*"/)
        }
      }
      return blank
    })
}

const shuffle = (array) => {
  let currentIndex = array.length;

  // While there remain elements to shuffle...
  while (currentIndex !== 0) {

    // Pick a remaining element...
    let randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    // And swap it with the current element.
    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }
}

export const calculateTokesInfo = (settings, isStartedAssignment) => {
  const regexPositions = isStartedAssignment ? [] : settings.tokens.regexPositions
  if (!settings.showValues) {
    return {regexPositions}
  }
  const parsed = parseFibBlanks(settings.tokens.blank)
  let nonRegEx = parsed
    .flatMap((item, index) => {
      if (item.type === FIB_TOKENS.REG_EX) {
        if (!isStartedAssignment) {
          settings.tokens.regexPositions.push(index)
        }
        return []
      } else if (item.type === FIB_TOKENS.ONE_OF) {
        return item.value
      }
      return [item]
    })

  if (!isStartedAssignment) {
    const distractors = (settings.distractors || '').split('\n')
    nonRegEx = nonRegEx.concat(distractors).filter((value) => value)
    shuffle(nonRegEx)
  }
  return {blank: nonRegEx, regexPositions}
}
