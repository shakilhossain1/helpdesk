import type { auth } from "./lib/auth"

declare global {
  namespace Express {
    interface Request {
      session: typeof auth.$Infer.Session
    }
  }
}

export {}
