import { Button } from '../ui/Button';

const CREDITS = [
  { role: 'Concept & Direction', name: 'OXYGEN ZERO Team' },
  { role: 'Engineering', name: 'React + Vite + HTML5 Canvas' },
  { role: 'UI & Atmosphere', name: 'Sector G0154 Design Systems' },
  { role: 'Build Version', name: 'v0.1.0 Foundation' },
];

export function CreditsPanel({ onBack }) {
  return (
    <section className="oz-subpanel" aria-label="Credits">
      <div className="oz-subpanel__header">
        <div>
          <span className="oz-subpanel__eyebrow">TRANSMISSION LOG // G0154</span>
          <h2 className="oz-subpanel__title">Credits</h2>
        </div>
        <Button variant="secondary" onClick={onBack}>
          Back
        </Button>
      </div>

      <div className="oz-credits-list">
        {CREDITS.map((entry) => (
          <div key={entry.role} className="oz-credit-row">
            <span className="oz-credit-row__role">{entry.role}</span>
            <span className="oz-credit-row__name">{entry.name}</span>
          </div>
        ))}
      </div>

      <p className="oz-credits-note">
        Thank you for playing OXYGEN ZERO [G0154]. Stay pressurized.
      </p>
    </section>
  );
}
