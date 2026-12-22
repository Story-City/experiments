// A real phone: touch first, and no longer than a phone on its short side. Tablets and computers are not.
// ?phone=1 turns phone mode on anywhere, for testing; ?phone=0 turns it off.
const PHONE_MAX_PX = 500;

export function isPhone(search = location.search) {
  const ask = new URLSearchParams(search).get('phone');
  if (ask) return ask === '1';
  return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) <= PHONE_MAX_PX;
}
