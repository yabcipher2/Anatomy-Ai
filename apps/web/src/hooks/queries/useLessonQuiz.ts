import { useMutation } from '@tanstack/react-query';
import api from '../../lib/api';
import type { ApiResponse, QuizResult } from '../../types';

export interface QuizAttempt {
  blockId: string;
  answers: Record<string, string[]>;
}

/**
 * Grade a quiz attempt on the server. The answer key is never sent to the
 * browser, so grading (and the explanations) can only come from this endpoint.
 */
export const useLessonQuiz = (topicSlug: string | undefined) =>
  useMutation({
    mutationFn: async ({ blockId, answers }: QuizAttempt) => {
      const response = await api.post<ApiResponse<QuizResult>>(
        `/topics/${encodeURIComponent(topicSlug ?? '')}/quiz/${encodeURIComponent(blockId)}/check`,
        { answers }
      );
      return response.data.data!;
    },
  });
