import _ from 'lodash'
import { cloneElement } from 'react'
import HtmlToReact from 'html-to-react'

const processNodeDefinitions = HtmlToReact.ProcessNodeDefinitions()

export function makeNodeProcessor (additionalProps = {}) {
  let nodeCounter = 0
  return (node, children) => {
    node.attribs = node.attribs || {}

    if (node.attribs.key == null) {
      node.attribs.key = `${node.type}-${nodeCounter}-${children.length}`
      nodeCounter++
    }

    const el = processNodeDefinitions.processDefaultNode(node, children, nodeCounter)
    if (_.isEmpty(additionalProps)) {
      return el
    }
    const props = el.props ? {...el.props, ...additionalProps} : el.props
    return cloneElement(el, props)
  }
}
