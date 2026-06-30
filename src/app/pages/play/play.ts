import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';

import { QuizStore } from '../../services/quiz.store';

@Component({
  selector: 'app-play',
  imports: [MatCardModule, MatButtonModule, MatProgressBarModule, MatIconModule],
  templateUrl: './play.html',
  styleUrl: './play.scss',
})
export class PlayComponent {
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);

  readonly selectedAnswer = signal<string | null>(null);

  readonly isAnswered = computed(() => this.selectedAnswer() !== null);

  readonly isCorrect = computed(() => {
    const sel = this.selectedAnswer();
    const q = this.store.currentQuestion();
    return sel !== null && q !== null && sel === q.correctAnswer;
  });

  selectAnswer(option: string): void {
    if (this.isAnswered()) return;
    this.selectedAnswer.set(option);
    this.store.answerQuestion(option);
  }

  next(): void {
    if (!this.isAnswered()) return;

    if (this.store.isLastQuestion()) {
      this.router.navigate(['/finish']);
    } else {
      this.store.nextQuestion();
      this.selectedAnswer.set(null);
    }
  }

  cancelQuiz(): void {
    this.store.cancelQuiz();
    this.router.navigate(['/home']);
  }

  optionClass(option: string): string {
    if (!this.isAnswered()) return '';
    const q = this.store.currentQuestion();
    if (option === q?.correctAnswer) return 'option-correct';
    if (option === this.selectedAnswer()) return 'option-wrong';
    return 'option-muted';
  }
}
