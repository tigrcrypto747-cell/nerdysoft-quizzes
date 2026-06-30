import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';

import { TriviaApiService } from '../../services/trivia-api.service';
import { QuizStore } from '../../services/quiz.store';
import { Quiz } from '../../models/quiz.model';

@Component({
  selector: 'app-home',
  imports: [
    MatCardModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    MatChipsModule,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  private readonly api = inject(TriviaApiService);
  readonly store = inject(QuizStore);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.store.quizzes().length === 0) {
      this.api.fetchQuizzes();
    }
  }

  startQuiz(quiz: Quiz): void {
    this.store.startQuiz(quiz);
    this.router.navigate(['/play']);
  }

  feelingLucky(): void {
    const quizzes = this.store.quizzes();
    if (quizzes.length === 0) return;
    const random = quizzes[Math.floor(Math.random() * quizzes.length)];
    this.startQuiz(random);
  }
}
