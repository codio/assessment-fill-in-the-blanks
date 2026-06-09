import React from 'react'
import {MarkdownHooks} from 'react-markdown'
import rehypeStarryNight from 'rehype-starry-night'
import remarkMath from 'remark-math'
import remarkBreaks from 'remark-breaks'
import remarkTypograf from '@mavrin/remark-typograf'
import remarkGfm from 'remark-gfm'

const getRehypePlugins = () => {
  // rehypeMathjax is node module and can not be loaded as npm script
  const rehypePlugins = [rehypeStarryNight, window.rehypeMathjax]
  return rehypePlugins
}

const getRemarkPlugins = () => {
  return [
    [remarkTypograf, {locale: ['en-US']}],
    remarkGfm,
    remarkMath,
    remarkBreaks
  ]
}

const Markdown = ({source}) => {
  const rehypePlugins = getRehypePlugins()
  const remarkPlugins = getRemarkPlugins()
  return (
    <MarkdownHooks
      rehypePlugins={rehypePlugins}
      remarkPlugins={remarkPlugins}
    >
      {source}
    </MarkdownHooks>
  )
}

export default Markdown
