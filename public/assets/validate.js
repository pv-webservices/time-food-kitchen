export function validate(data) {
  const name = (data.name || '').trim()
  if (name.length < 2 || name.length > 80 || !/\p{L}/u.test(name) || /[\r\n<>]/.test(name))
    return { field: 'name', message: 'Enter your full name.' }
  const phone = (data.phone || '').replace(/[\s()-]/g, '')
  if (data.phone?.length > 20 || !/^(?:\+?91|0)?[6-9]\d{9}$/.test(phone))
    return { field: 'phone', message: 'Enter a 10-digit Indian mobile number, with or without +91.' }
  const area = (data.area || '').trim()
  if (
    (area || data.message === undefined) &&
    (area.length < 2 ||
      area.length > 100 ||
      /[\r\n<>]/.test(area) ||
      !(/\p{L}/u.test(area) || /^[1-9]\d{5}$/.test(area)))
  )
    return { field: 'area', message: 'Enter a locality or a 6-digit PIN code.' }
  if (data.message !== undefined && (data.message.trim().length < 2 || data.message.length > 800))
    return { field: 'message', message: 'Enter your enquiry in 2 to 800 characters.' }
}
