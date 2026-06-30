import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { QuizStore } from '../services/quiz.store';

export const quizActiveGuard: CanActivateFn = () => {
  const store = inject(QuizStore);
  const router = inject(Router);

  if (!store.activeQuiz()) {
    router.navigate(['/home']);
    return false;
  }
  return true;
};
