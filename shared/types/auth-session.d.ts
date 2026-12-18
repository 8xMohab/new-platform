import type { AuthUser } from './auth'

declare module '#auth-utils' {
  interface User extends AuthUser {
    /** Compile-time marker for the augmented session user. */
    readonly __authUser?: true
  }
}

export {}
