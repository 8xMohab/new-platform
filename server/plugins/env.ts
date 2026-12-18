import { getServerEnv } from '../utils/env'

export default defineNitroPlugin(() => {
  getServerEnv()
})
