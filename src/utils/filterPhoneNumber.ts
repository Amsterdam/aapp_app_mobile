export const filterPhoneNumber = (phone: string) =>
  (phone ?? '').replace(/[^0-9+]/g, '')
