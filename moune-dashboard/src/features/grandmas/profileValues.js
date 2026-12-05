export function profileValues(form) {
  const values = Object.fromEntries(form);
  return Object.fromEntries(['fullName', 'phone', 'caption', 'bio'].flatMap(key => {
    const value = values[key]?.trim();
    return value !== undefined && (key !== 'phone' || value) ? [[key, value]] : [];
  }));
}
