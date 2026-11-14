// Input: on-screen buttons (touch / mouse) and keyboard share one small state object.

const MOVE_KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const PICK_KEYS = ['Space', 'ArrowDown', 'ArrowUp', 'KeyE'];

export function createInput(hooks) {
  const btn = { left: false, right: false };
  const key = { left: false, right: false };
  let pickQueued = false;

  const input = {
    left: false,
    right: false,
    /** True once per press of the "pick" button / key. */
    consumePick() { const p = pickQueued; pickQueued = false; return p; },
    releaseAll() {
      btn.left = btn.right = key.left = key.right = false;
      pickQueued = false;
      sync();
    },
    /** Button that acts while it is held down (walk left / right). */
    bindHold(el, name) {
      const down = (e) => {
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
        btn[name] = true; el.classList.add('is-down'); sync();
      };
      const up = () => { btn[name] = false; el.classList.remove('is-down'); sync(); };
      el.addEventListener('pointerdown', down);
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, up);
    },
    /** Button that acts the moment it is touched (pick a mushroom). */
    bindPress(el, fn) {
      el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.classList.add('is-down'); fn(); });
      for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
        el.addEventListener(type, () => el.classList.remove('is-down'));
      }
      el.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); // keyboard activation
    },
    queuePick() { pickQueued = true; },
  };

  function sync() {
    input.left = btn.left || key.left;
    input.right = btn.right || key.right;
  }

  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const move = MOVE_KEYS[e.code];
    if (move) { key[move] = true; sync(); e.preventDefault(); return; }
    const focused = document.activeElement;
    const onButton = focused && focused.tagName === 'BUTTON';
    if (e.code === 'Enter' || e.code === 'Space') {
      if (onButton) return;                       // let the focused button handle it
      e.preventDefault();
      if (e.repeat) return;
      if (!hooks.primary()) pickQueued = e.code === 'Space';
      return;
    }
    if (PICK_KEYS.includes(e.code)) { e.preventDefault(); if (!e.repeat) pickQueued = true; return; }
    if (e.repeat) return;
    if (e.code === 'KeyP' || e.code === 'Escape') hooks.pause();
    else if (e.code === 'KeyM') hooks.mute();
  });

  window.addEventListener('keyup', (e) => {
    const move = MOVE_KEYS[e.code];
    if (move) { key[move] = false; sync(); }
  });

  window.addEventListener('blur', () => input.releaseAll());

  return input;
}
