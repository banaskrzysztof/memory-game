const React = require('react')
function SvgMock({ title, ...props }) {
  return React.createElement('svg', props, title ? React.createElement('title', null, title) : null)
}
module.exports = SvgMock
module.exports.default = SvgMock
module.exports.__esModule = true
