import { adminApi } from './api';
import type {
  Member,
  Question,
  QuestionDraft,
  Report,
  ReviewStatus,
} from './types';

export const adminActions = (
  run: (request: () => Promise<unknown>, message: string) => Promise<void>,
) => ({
  reviewProfile: (member: Member, status: ReviewStatus, reason: string) =>
    run(
      () => adminApi.reviewProfile(member, status, reason),
      `${member.name}님의 프로필 검수를 저장했어요.`,
    ),
  reviewReport: (report: Report, status: 'VALID' | 'DISMISSED', note: string) =>
    run(
      () => adminApi.reviewReport(report, status, note),
      '신고 검토 결과를 저장했어요.',
    ),
  toggleSuspension: (member: Member, reason: string) =>
    run(
      () => adminApi.suspend(member, reason),
      member.suspended
        ? '이용 제한을 해제했어요.'
        : '회원의 이용을 제한했어요.',
    ),
  toggleQuestion: (question: Question) =>
    run(
      () => adminApi.activateQuestion(question),
      `${question.id} 문항을 ${question.active ? '비활성화' : '활성화'}했어요.`,
    ),
  addQuestion: (draft: QuestionDraft) =>
    run(() => adminApi.addQuestion(draft), '새 가치관 문항을 추가했어요.'),
});
