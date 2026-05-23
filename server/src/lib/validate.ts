import { z } from "zod"
import { HttpError } from "./errors"

export function validate<T>(schema: z.ZodType<T>, data: unknown): T {
  const result = schema.safeParse(data)
  if (!result.success) {
    const message = result.error.issues.map((i) => i.message).join(", ")
    throw new HttpError(400, message)
  }
  return result.data
}
