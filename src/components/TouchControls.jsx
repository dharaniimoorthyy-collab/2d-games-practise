import './TouchControls.css';

function dispatchKey(code, type) {
  window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
}

export function TouchControls({ visible = true }) {
  if (!visible) return null;

  const bindKey = (code) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      dispatchKey(code, 'keydown');
    },
    onPointerUp: (e) => {
      e.preventDefault();
      dispatchKey(code, 'keyup');
    },
    onPointerLeave: () => dispatchKey(code, 'keyup'),
    onPointerCancel: () => dispatchKey(code, 'keyup'),
  });

  return (
    <div className="oz-touch" aria-label="Touch Controls">
      {/* Movement D-Pad */}
      <div className="oz-touch__pad">
        <button type="button" className="oz-touch__btn oz-touch__up" aria-label="Move Up" {...bindKey('KeyW')}>
          ▲
        </button>
        <div className="oz-touch__mid">
          <button type="button" className="oz-touch__btn" aria-label="Move Left" {...bindKey('KeyA')}>
            ◀
          </button>
          <button type="button" className="oz-touch__btn" aria-label="Move Right" {...bindKey('KeyD')}>
            ▶
          </button>
        </div>
        <button type="button" className="oz-touch__btn oz-touch__down" aria-label="Move Down" {...bindKey('KeyS')}>
          ▼
        </button>
      </div>

      {/* Action Buttons */}
      <div className="oz-touch__actions">
        <button type="button" className="oz-touch__action" aria-label="Sprint" {...bindKey('ShiftLeft')}>
          RUN
        </button>
        <button type="button" className="oz-touch__action oz-touch__action--cyan" aria-label="Interact" {...bindKey('KeyE')}>
          E
        </button>
        <button type="button" className="oz-touch__action oz-touch__action--amber" aria-label="Toggle Flashlight" {...bindKey('KeyF')}>
          F
        </button>
        <button type="button" className="oz-touch__action" aria-label="Inventory" {...bindKey('KeyI')}>
          I
        </button>
      </div>
    </div>
  );
}
