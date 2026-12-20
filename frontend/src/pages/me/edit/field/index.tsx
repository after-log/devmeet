import { Navigate, useParams } from 'react-router-dom';
import { useSessionUser } from '@/hooks/queries/session/useSessionUser';
import { useDemoStore } from '@/stores/demo';
import { Select } from '@/components/ui/select';
import {
  isEditableProfileField,
  profileEditFields,
  profilePhotos,
} from '../fields';
import PhotoFieldForm from './components/PhotoFieldForm';
import LocationFieldForm from './components/LocationFieldForm';
import ValueFieldForm from './components/ValueFieldForm';

export default function ProfileFieldPage() {
  const { field } = useParams();
  const user = useSessionUser();
  const demo = useDemoStore((s) => s.demo);
  if (demo || !user?.profile) return <Navigate to="/me" replace />;
  if (!field || !isEditableProfileField(field))
    return <Navigate to="/me/edit" replace />;

  const { profile } = user;
  const config = profileEditFields[field];
  const key = `${user.id}:${field}`;
  if (field === 'preference' && profile.role === 'non-developer')
    return (
      <>
        <label className="sr-only" htmlFor="edit-value">
          {config.label}
        </label>
        <Select id="edit-value" value="개발자" options={['개발자']} disabled />
        <p className="mt-2 text-sm text-fg-3">
          비개발자는 개발자를 추천받아요.
        </p>
      </>
    );

  switch (config.kind) {
    case 'photos':
      return (
        <PhotoFieldForm
          key={key}
          initialPhotos={profilePhotos(profile)}
          photoReviewReason={user.verification?.photoReviewReason}
        />
      );
    case 'location':
      return <LocationFieldForm key={key} initialLocation={profile.location} />;
    default:
      return (
        <ValueFieldForm
          key={key}
          field={field}
          config={config}
          initialValue={
            field === 'tags'
              ? profile.tags.join(', ')
              : String(profile[field] ?? '')
          }
        />
      );
  }
}
