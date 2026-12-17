import { REGIONS } from '@/data/options';
import type { Draft } from '@/types';

export default function LocationStep({
  city: selectedCity,
  district: selectedDistrict,
  onCity,
  onDistrict,
}: Pick<Draft, 'city' | 'district'> & {
  onCity: (city: string) => void;
  onDistrict: (district: string) => void;
}) {
  return (
    <>
      <p className="chip-label">시·도</p>
      <div className="pick-grid">
        {Object.keys(REGIONS).map((city) => (
          <button
            key={city}
            type="button"
            className="pick-chip"
            aria-pressed={selectedCity === city}
            onClick={() => onCity(city)}
          >
            {city}
          </button>
        ))}
      </div>
      {selectedCity && (
        <>
          <p className="chip-label mt-6">{selectedCity}의 구·시</p>
          <div className="pick-grid">
            {(REGIONS[selectedCity] ?? []).map((district) => (
              <button
                key={district}
                type="button"
                className="pick-chip"
                aria-pressed={selectedDistrict === district}
                onClick={() => onDistrict(district)}
              >
                {district}
              </button>
            ))}
          </div>
        </>
      )}
    </>
  );
}
