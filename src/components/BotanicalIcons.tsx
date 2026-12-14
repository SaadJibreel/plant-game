import type { PlantSpeciesId, ToolId, WeatherMood } from '../game/types';

export function ConservatoryEmblem({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Arched greenhouse frame */}
      <path
        d="M12 54V28C12 16.954 20.954 8 32 8C43.046 8 52 16.954 52 28V54"
        stroke="#E5A94C"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M8 54H56"
        stroke="#EFECE4"
        strokeOpacity="0.65"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M32 8V54"
        stroke="#EFECE4"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      <path
        d="M12 31H52"
        stroke="#EFECE4"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      {/* Botanical sprout & blossom inside arch */}
      <path
        d="M32 50V26"
        stroke="#7FB685"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M32 39C25 39 21 34 22 28C28 28 32 33 32 39Z"
        fill="#7FB685"
        fillOpacity="0.88"
      />
      <path
        d="M32 35C39 35 43 30 42 24C36 24 32 29 32 35Z"
        fill="#669C6D"
      />
      <circle cx="32" cy="21" r="4.2" fill="#E5A94C" />
    </svg>
  );
}

export function SpeciesGlyph({
  speciesId,
  className = 'w-4 h-4',
}: {
  speciesId: PlantSpeciesId;
  className?: string;
}) {
  switch (speciesId) {
    case 'chamomile':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="6.5" r="2.6" fill="#F6F0DF" />
          <circle cx="17.2" cy="10.2" r="2.6" fill="#F6F0DF" />
          <circle cx="15.2" cy="16.2" r="2.6" fill="#F6F0DF" />
          <circle cx="8.8" cy="16.2" r="2.6" fill="#F6F0DF" />
          <circle cx="6.8" cy="10.2" r="2.6" fill="#F6F0DF" />
          <circle cx="12" cy="11.8" r="3.4" fill="#E9B44C" />
        </svg>
      );
    case 'lavender':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V8" stroke="#7D9B84" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="10" cy="7" rx="2.2" ry="1.6" fill="#A992D8" />
          <ellipse cx="14" cy="8.5" rx="2.2" ry="1.6" fill="#9B82CE" />
          <ellipse cx="10" cy="10.8" rx="2.2" ry="1.6" fill="#A992D8" />
          <ellipse cx="14" cy="12.2" rx="2.2" ry="1.6" fill="#7C65B3" />
          <circle cx="12" cy="5" r="1.8" fill="#B9A6E2" />
        </svg>
      );
    case 'fern':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 19C8 12 11 7 17 5"
            stroke="#5B9A6B"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <ellipse cx="10" cy="14" rx="3" ry="1.3" transform="rotate(-25 10 14)" fill="#88C496" />
          <ellipse cx="12.5" cy="10.5" rx="3" ry="1.3" transform="rotate(-25 12.5 10.5)" fill="#88C496" />
          <ellipse cx="15" cy="7.5" rx="2.4" ry="1.2" transform="rotate(-25 15 7.5)" fill="#88C496" />
        </svg>
      );
    case 'poppy':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V13" stroke="#698F66" strokeWidth="2" strokeLinecap="round" />
          <circle cx="9.2" cy="10" r="3.6" fill="#E88B5D" />
          <circle cx="14.8" cy="10" r="3.6" fill="#E88B5D" />
          <circle cx="12" cy="7.5" r="3.6" fill="#F09A6E" />
          <circle cx="12" cy="10.4" r="2.1" fill="#3B2922" />
        </svg>
      );
    case 'succulent':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="12" rx="6.5" ry="3.2" fill="#5E987D" />
          <ellipse cx="12" cy="12" rx="3.2" ry="6.5" fill="#88BFA4" />
          <circle cx="12" cy="12" r="2.1" fill="#D67D84" />
        </svg>
      );
    case 'moonflower':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4L14.3 9.4L20 10L15.6 13.8L17 19.5L12 16.4L7 19.5L8.4 13.8L4 10L9.7 9.4L12 4Z"
            fill="#EAE8F5"
          />
          <circle cx="12" cy="12" r="2.2" fill="#98B2DC" />
        </svg>
      );
  }
}

export function ToolGlyph({
  toolId,
  className = 'w-4 h-4',
}: {
  toolId: ToolId;
  className?: string;
}) {
  switch (toolId) {
    case 'plant':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 20V11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path
            d="M12 13C8 13 6 10 6.5 6.5C10 6.5 12 9 12 13Z"
            fill="currentColor"
            fillOpacity="0.85"
          />
          <path
            d="M12 11C16 11 18 8 17.5 4.5C14 4.5 12 7 12 11Z"
            fill="currentColor"
            fillOpacity="0.65"
          />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4C12 4 6.5 10.5 6.5 14.5C6.5 17.538 8.962 20 12 20C15.038 20 17.5 17.538 17.5 14.5C17.5 10.5 12 4 12 4Z"
            stroke="currentColor"
            strokeWidth="2"
            fill="currentColor"
            fillOpacity="0.22"
          />
        </svg>
      );
    case 'move':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 9L4 12L7 15M17 9L20 12L17 15M4 12H20"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'harvest':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M5 12H19L17 19H7L5 12Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M8 12C8 8.686 9.791 6 12 6C14.209 6 16 8.686 16 12"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

export function WeatherGlyph({
  weather,
  className = 'w-4 h-4',
}: {
  weather: WeatherMood;
  className?: string;
}) {
  switch (weather) {
    case 'rain':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 14H17C18.657 14 20 12.657 20 11C20 9.48 18.87 8.22 17.4 8.03C16.82 5.71 14.72 4 12.2 4C9.27 4 6.9 6.32 6.82 9.22C5.23 9.57 4 10.99 4 12.7C4 13.42 5.34 14 7 14Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M9 17L8 20M13 17L12 20M17 17L16 20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'golden':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 3V5M12 19V21M3 12H5M19 12H21M5.6 5.6L7 7M17 17L18.4 18.4M18.4 5.6L17 7M7 17L5.6 18.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'mist':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 9H17M6 13H20M4 17H15"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'starlight':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M19 14.5A7.5 7.5 0 0 1 9.5 5C9.5 4.48 9.55 3.97 9.65 3.48A8.5 8.5 0 1 0 20.52 14.35C20.03 14.45 19.52 14.5 19 14.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
