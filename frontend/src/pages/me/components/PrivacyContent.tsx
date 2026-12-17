import { DialogTitle, DialogDescription } from '@/components/ui/dialog';

const PrivacyContent = () => (
  <>
    <DialogTitle>개인정보 안내</DialogTitle>
    <DialogDescription>
      입력한 이름, 나이, 지역, 직업, 자기소개, 사진은 추천과 매칭 상대에게
      보여요.
    </DialogDescription>
    <p className="muted">
      가입 정보, 좋아요, 대화, 차단, 신고 기록은 서버에 저장돼요. 비밀번호는
      해시로 저장하며 비공개 가치관 답변과 신고자 정보는 다른 회원에게 공개하지
      않아요.
    </p>
  </>
);
export default PrivacyContent;
