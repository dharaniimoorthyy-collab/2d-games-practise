import './StatusBar.css';

export function StatusBar({ label, value, max = 100, color = 'var(--accent-cyan)' }) {
  const percentage = Math.max(0, Math.min(100, (value / max) * 100));

  return (
    <div className="oz-status-bar">
      <div className="oz-status-bar__header">
        <span className="oz-status-bar__label">{label}</span>
        <span className="oz-status-bar__value">{Math.round(percentage)}%</span>
      </div>
      <div className="oz-status-bar__track">
        <div
          className="oz-status-bar__fill"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
