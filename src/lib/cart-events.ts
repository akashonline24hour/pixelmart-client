const EVENT = "pixelmart:cart-changed";

export function notifyCartChanged() {
  window.dispatchEvent(new Event(EVENT));
}

export function onCartChanged(handler: () => void) {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
