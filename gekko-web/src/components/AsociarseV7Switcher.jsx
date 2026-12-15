import { Link, useLocation } from 'react-router-dom';
import './AsociarseV7Switcher.css';

const VARIANTS = [
  { id: 'v1', short: 'V1', label: 'Ficha', to: '/v7/asociarse-v1' },
  { id: 'v2', short: 'V2', label: 'Tarjeta', to: '/v7/asociarse-v2' },
  { id: 'v3', short: 'V3', label: 'Frasco', to: '/v7/asociarse-v3' },
  { id: 'v4', short: 'V4', label: 'Focus', to: '/v7/asociarse-v4' },
  { id: 'v5', short: 'V5', label: 'Ciclo', to: '/v7/asociarse-v5' },
  { id: 'v6', short: 'V6', label: 'Carta', to: '/v7/asociarse-v6' },
  { id: 'v7', short: 'V7', label: 'Terpenos', to: '/v7/asociarse-v7' },
  { id: 'v8', short: 'V8', label: 'Lupa', to: '/v7/asociarse-v8' },
];

export default function AsociarseV7Switcher({ active }) {
  const location = useLocation();
  const suffix = location.search || '';

  return (
    <nav className="av7-switcher" aria-label="Selector temporal de variantes de admisión">
      <span className="av7-switcher-eyebrow">Versión</span>
      <div className="av7-switcher-pills">
        {VARIANTS.map((variant) => {
          const isCurrent = active === variant.id;
          return (
            <Link
              key={variant.id}
              to={`${variant.to}${suffix}`}
              state={location.state}
              className={`av7-switcher-pill ${isCurrent ? 'is-active' : ''}`}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <strong>{variant.short}</strong>
              <span className="av7-switcher-desc">{variant.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
