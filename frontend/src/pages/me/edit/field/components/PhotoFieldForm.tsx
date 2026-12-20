import { useState } from 'react';
import { useProfileFieldForm } from '../hooks/useProfileFieldForm';
import ProfileFieldForm from './ProfileFieldForm';
import { usePhotoUpload } from '@/hooks/queries/profile/usePhotoUpload';
import ProfilePhotoFields from '@/components/ProfilePhotoFields';

const PhotoFieldForm = ({
  initialPhotos,
  photoReviewReason,
}: {
  initialPhotos: string[];
  photoReviewReason?: string;
}) => {
  const [photos, setPhotos] = useState(initialPhotos);
  const uploadPhotos = usePhotoUpload(photos, setPhotos);
  const { formProps, setError } = useProfileFieldForm(
    'photos',
    () => photos,
    uploadPhotos.isPending,
  );
  return (
    <ProfileFieldForm {...formProps}>
      <p className="mb-2 text-sm text-fg-3">{photos.length} / 6장</p>
      {photoReviewReason && (
        <p className="mb-3 text-sm wrap-anywhere text-fg-3">
          <strong className="text-fg">검수 사유</strong> · {photoReviewReason}
        </p>
      )}
      <ProfilePhotoFields
        photos={photos}
        disabled={formProps.isPending}
        onChange={setPhotos}
        uploadPhotos={uploadPhotos}
        onError={setError}
      />
    </ProfileFieldForm>
  );
};
export default PhotoFieldForm;
