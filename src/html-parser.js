import {Parser} from 'html-to-react'

import {makeNodeProcessor} from './html-parser/default-node-processor'

const htmlParser = Parser({
  lowerCaseTags: false,
  lowerCaseAttributeNames: false
})

const isValidNode = () => true

export default function parse (instructions, html) {
  const processNode = makeNodeProcessor()

  instructions.push({
    shouldProcessNode () {
      return true
    },
    processNode (node, children) {
      // Replace all p tags with divs as p tags do not allow nesting
      // resulting in very nasty issues.
      if (node.type === 'tag' && node.name === 'p') {
        node.name = 'div'

        node.attribs = node.attribs || {}

        if (!node.attribs.class) {
          node.attribs.class = 'p-tag'
        } else {
          node.attribs.class += ' p-tag'
        }
      }

      return processNode(node, children)
    }
  })

  return htmlParser.parseWithInstructions(
    `<div>${html}</div>`,
    isValidNode,
    instructions
  )
}
