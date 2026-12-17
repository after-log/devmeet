import PixelLoader from '@/components/pixel/PixelLoader';
import { Plus, X } from 'lucide-react';
import { useId } from 'react';
import { toast } from 'sonner';
import { formErrorMessage, parseForm } from '@/validation/forms';
import { photoUploadCountSchema } from '@/validation/profile';

export default function ProfilePhotoFields({
  photos,
  uploading,
  saving,
  onChange,
  uploadPhoto,
  onUploadingChange,
  onError,
  showHint = true,
}: {
  photos: string[];
  uploading: boolean;
  saving: boolean;
  onChange: (photos: string[]) => void;
  uploadPhoto: (file: File) => Promise<{ photo: string }>;
  onUploadingChange: (uploading: boolean) => void;
  onError: (message: string) => void;
  /** 위에서 이미 안내했으면 false로 안내 문장을 숨긴다 */
  showHint?: boolean;
}) {
  const inputId = useId();
  const busy = uploading || saving;

  const upload = async (files: File[]) => {
    if (!files.length) return;
    onError('');
    try {
      parseForm(photoUploadCountSchema, photos.length + files.length);
      onUploadingChange(true);
      const uploaded = [...photos];
      for (const file of files) {
        const { photo } = await uploadPhoto(file);
        uploaded.push(photo);
        onChange([...uploaded]);
      }
      toast('사진을 등록했어요. 저장하면 검수가 시작돼요.');
    } catch (error) {
      onError(formErrorMessage(error));
    } finally {
      onUploadingChange(false);
    }
  };

  const empty = Math.max(0, 6 - photos.length);
  return (
    <>
      {showHint && (
        <p className="mb-4 text-xs text-fg-3">
          얼굴이 잘 보이는 사진을 3장 이상 올려 주세요. 첫 번째 사진이 대표
          사진이에요.
        </p>
      )}
      {/* 6칸 사진 판: 채운 칸은 사진, 빈 칸은 눌러서 사진 고르기. 앞 3칸은 꼭 채워야 하는 칸 */}
      <div className="photo-grid">
        {photos.map((photo, index) => (
          <div key={photo} className="photo-slot filled">
            <img
              src={photo}
              alt={index === 0 ? '대표 사진' : `등록 사진 ${index + 1}`}
            />
            {index === 0 ? (
              <span className="photo-badge">대표</span>
            ) : (
              <button
                type="button"
                className="photo-make-main"
                disabled={busy}
                onClick={() =>
                  onChange([photo, ...photos.filter((item) => item !== photo)])
                }
              >
                대표로
              </button>
            )}
            <button
              type="button"
              className="photo-remove"
              disabled={busy}
              onClick={() => onChange(photos.filter((item) => item !== photo))}
              aria-label={`사진 ${index + 1} 지우기`}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
        {Array.from({ length: empty }, (_, k) => {
          const slot = photos.length + k;
          const first = k === 0;
          return (
            <label
              key={`empty-${slot}`}
              className={[
                'photo-slot empty',
                slot < 3 && 'required',
                busy && 'busy',
              ]
                .filter(Boolean)
                .join(' ')}
              htmlFor={first ? inputId : undefined}
              onClick={
                first
                  ? undefined
                  : () => document.getElementById(inputId)?.click()
              }
              aria-hidden={first ? undefined : true}
            >
              {first && uploading ? (
                <PixelLoader label="올리는 중" iconOnly />
              ) : (
                <Plus className="size-5" aria-hidden="true" />
              )}
              {first && (
                <span aria-hidden={uploading}>
                  {uploading ? '올리는 중' : '사진 추가'}
                </span>
              )}
            </label>
          );
        })}
      </div>
      <input
        className="sr-only"
        id={inputId}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        aria-label="사진 추가"
        disabled={busy || photos.length >= 6}
        onChange={(event) => {
          const files = Array.from(event.currentTarget.files ?? []);
          event.currentTarget.value = '';
          void upload(files);
        }}
      />
      <p className="footnote mt-3 text-left">
        사진은 모두 검수를 마친 뒤 공개돼요. 바꾸면 다시 검수를 받아요.
      </p>
    </>
  );
}
