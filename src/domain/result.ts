export interface TransformError {
  code: string
  message: string
  line?: number
  column?: number
}

export type TransformResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: TransformError }

export const success = <T>(value: T): TransformResult<T> => ({ ok: true, value })
export const failure = (error: TransformError): TransformResult<never> => ({ ok: false, error })
