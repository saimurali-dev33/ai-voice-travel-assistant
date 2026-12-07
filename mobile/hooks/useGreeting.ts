export function greetingKey(d = new Date()): 'home.morning' | 'home.afternoon' | 'home.evening' | 'home.night' {
  const h = d.getHours();
  if (h >= 5 && h < 12) return 'home.morning';
  if (h >= 12 && h < 17) return 'home.afternoon';
  if (h >= 17 && h < 21) return 'home.evening';
  return 'home.night';
}
