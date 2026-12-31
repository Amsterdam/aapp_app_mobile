export function debounce<T extends unknown[]>(
  fn: (...a: T) => unknown,
  ms: number,
) {
  let timeoutID: NodeJS.Timeout | null = null

  return (...args: T) => {
    if (timeoutID) {
      clearTimeout(timeoutID)
    }

    timeoutID = setTimeout(() => {
      // oxlint-disable-next-line typescript/ban-ts-comment
      // @ts-ignore
      fn.apply(this, args)
    }, ms)
  }
}
