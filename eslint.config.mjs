// @ts-check
import prettierRecommended from 'eslint-plugin-prettier/recommended'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(prettierRecommended, {
  ignores: ['.agents/**'],
})
