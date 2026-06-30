import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TriviaApiResponse, TriviaQuestion, Quiz, QuizQuestion } from '../models/quiz.model';
import { QuizStore } from './quiz.store';

@Injectable({ providedIn: 'root' })
export class TriviaApiService {
  private readonly http = inject(HttpClient);
  private readonly store = inject(QuizStore);

  private readonly apiUrl = 'https://opentdb.com/api.php?amount=50&type=multiple';
  private readonly questionsPerQuiz = 5;

  fetchQuizzes(): void {
    this.store.setLoading(true);
    this.store.setError(null);

    this.http.get<TriviaApiResponse>(this.apiUrl).subscribe({
      next: response => {
        const quizzes = this.transformToQuizzes(response.results);
        this.store.setQuizzes(quizzes);
        this.store.setLoading(false);
      },
      error: () => {
        this.store.setError('Failed to load quizzes. Please try again.');
        this.store.setLoading(false);
      },
    });
  }

  private transformToQuizzes(raw: TriviaQuestion[]): Quiz[] {
    const quizzes: Quiz[] = [];

    for (let i = 0; i < raw.length; i += this.questionsPerQuiz) {
      const chunk = raw.slice(i, i + this.questionsPerQuiz);
      const questions: QuizQuestion[] = chunk.map(q => ({
        question: this.decodeHtml(q.question),
        correctAnswer: this.decodeHtml(q.correct_answer),
        options: this.shuffle([
          this.decodeHtml(q.correct_answer),
          ...q.incorrect_answers.map(a => this.decodeHtml(a)),
        ]),
        category: this.decodeHtml(q.category),
        difficulty: q.difficulty,
      }));

      quizzes.push({
        id: quizzes.length + 1,
        title: `Quiz ${quizzes.length + 1} · ${this.decodeHtml(chunk[0].category)}`,
        questions,
      });
    }

    return quizzes;
  }

  private decodeHtml(text: string): string {
    const doc = new DOMParser().parseFromString(text, 'text/html');
    return doc.body.textContent ?? text;
  }

  private shuffle<T>(arr: T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
}
