export function validateName(name) {
  if (name.trim().length > 30) return 'Please keep your name under 30 characters.';
  return '';
}

export function validateGoal(value) {
  const n = Number(value);
  if (value === '' || !Number.isInteger(n)) return 'Enter a whole number of minutes.';
  if (n < 15 || n > 960) return 'Choose a goal between 15 and 960 minutes.';
  return '';
}
