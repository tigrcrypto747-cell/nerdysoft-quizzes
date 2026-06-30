import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { QuizStore } from '../../services/quiz.store';

@Component({
  selector: 'app-finish',
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatDividerModule, MatProgressBarModule],
  templateUrl: './finish.html',
  styleUrl: './finish.scss',
})
export class FinishComponent {
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);

  readonly percentage = computed(() => {
    const total = this.store.totalQuestions();
    if (total === 0) return 0;
    return Math.round((this.store.score() / total) * 100);
  });

  readonly grade = computed(() => {
    const pct = this.percentage();
    if (pct >= 90) return { label: 'Excellent!', icon: 'emoji_events', color: 'gold' };
    if (pct >= 70) return { label: 'Good Job!', icon: 'thumb_up', color: '#2e7d32' };
    if (pct >= 50) return { label: 'Keep Practicing', icon: 'school', color: '#e65100' };
    return { label: 'Better Luck Next Time', icon: 'replay', color: '#c62828' };
  });

  readonly reviewItems = computed(() => {
    const quiz = this.store.activeQuiz();
    const answers = this.store.answers();
    if (!quiz) return [];

    return quiz.questions.map((q, i) => ({
      question: q.question,
      correctAnswer: q.correctAnswer,
      selectedAnswer: answers[i]?.selectedAnswer ?? '',
      isCorrect: answers[i]?.isCorrect ?? false,
    }));
  });

  formatMs(ms: number): string {
    const s = Math.round(ms / 1000);
    if (s < 60) return `${s}s`;
    return `${Math.floor(s / 60)}m ${s % 60}s`;
  }

  goHome(): void {
    this.store.resetQuiz();
    this.router.navigate(['/home']);
  }

  retry(): void {
    const quiz = this.store.activeQuiz();
    if (!quiz) {
      this.goHome();
      return;
    }
    this.store.startQuiz(quiz);
    this.router.navigate(['/play']);
  }
}
