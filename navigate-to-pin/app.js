/** Host only: drive Everyday App’s real Path walk map via window.NavPin. */

const $ = (id) => document.getElementById(id);
const frame = $('frame');
const stateEl = $('debugState');

function api() {
  try {
    return frame.contentWindow && frame.contentWindow.NavPin;
  } catch (e) {
    return null;
  }
}

function setNote(msg) {
  if (stateEl) stateEl.textContent = msg;
}

function waitForApi(tries = 40) {
  const pin = api();
  if (pin && typeof pin.ready === 'function' ? pin.ready() : pin) {
    setNote(pin.status ? pin.status() : 'Path map ready · use Simulate near pin');
    pin.setVariant?.($('debugVariant')?.value || 'ftue');
    return;
  }
  if (tries <= 0) {
    setNote('Everyday App did not expose NavPin. Hard-refresh this page.');
    return;
  }
  window.setTimeout(() => waitForApi(tries - 1), 250);
}

$('debugNear')?.addEventListener('click', () => {
  const pin = api();
  if (!pin?.near) {
    setNote('Map not ready yet.');
    return;
  }
  pin.near();
  setNote(pin.status?.() || 'Near pin · tip should show');
});

$('debugReset')?.addEventListener('click', () => {
  const pin = api();
  if (!pin?.reset) {
    setNote('Map not ready yet.');
    return;
  }
  pin.reset();
  setNote(pin.status?.() || 'Reset');
});

$('debugVariant')?.addEventListener('change', (e) => {
  const pin = api();
  pin?.setVariant?.(e.target.value);
  setNote(`Variant · ${e.target.value}`);
});

frame?.addEventListener('load', () => waitForApi());
waitForApi();
