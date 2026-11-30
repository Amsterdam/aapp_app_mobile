const items: Record<string, string> = {}

export const setItemAsync = (key: string, value: string) => {
  items[key] = value

  return Promise.resolve()
}

export const getItemAsync = (key: string) => Promise.resolve(items[key] ?? null)

export const deleteItemAsync = (key: string) => {
  delete items[key]

  return Promise.resolve()
}

export const ACCESSIBLE = 'accessible'
