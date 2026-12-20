import { useState } from 'react';
import { useProfileFieldForm } from '../hooks/useProfileFieldForm';
import ProfileFieldForm from './ProfileFieldForm';
import { REGIONS, splitLocation } from '@/data/options';
import { Select } from '@/components/ui/select';

const LocationFieldForm = ({
  initialLocation,
}: {
  initialLocation: string;
}) => {
  const [location, setLocation] = useState(() =>
    splitLocation(initialLocation),
  );
  const { formProps } = useProfileFieldForm('location', () => {
    if (!location.city || !location.district)
      throw new Error('시·도와 시·군·구를 선택해 주세요.');
    return `${location.city} ${location.district}`;
  });
  return (
    <ProfileFieldForm {...formProps}>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="formlabel" htmlFor="edit-city">
            시·도
          </label>
          <Select
            id="edit-city"
            value={location.city}
            placeholder="시·도 선택"
            options={Object.keys(REGIONS)}
            onValueChange={(city) => setLocation({ city, district: '' })}
            disabled={formProps.isPending}
          />
        </div>
        <div>
          <label className="formlabel" htmlFor="edit-district">
            시·군·구
          </label>
          <Select
            id="edit-district"
            value={location.district}
            placeholder="시·군·구 선택"
            options={REGIONS[location.city] ?? []}
            onValueChange={(district) => setLocation({ ...location, district })}
            disabled={formProps.isPending || !location.city}
          />
        </div>
      </div>
    </ProfileFieldForm>
  );
};
export default LocationFieldForm;
