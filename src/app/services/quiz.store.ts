import { Injectable, computed, signal } from '@angular/core';
import { Quiz, QuizAnswer, QuizQuestion } from '../models/quiz.model';

@Injectable({ providedIn: 'root' })
export class QuizStore {
  private readonly _quizzes = signal<Quiz[]>([]);
  private readonly _activeQuiz = signal<Quiz | null>(null);
  private readonly _currentQuestionIndex = signal<number>(0);
  private readonly _answers = signal<QuizAnswer[]>([]);
  private readonly _isLoading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _quizStartTime = signal<number | null>(null);
  private readonly _answerTimestamps = signal<number[]>([]);

  readonly quizzes = this._quizzes.asReadonly();
  readonly activeQuiz = this._activeQuiz.asReadonly();
  readonly currentQuestionIndex = this._currentQuestionIndex.asReadonly();
  readonly answers = this._answers.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly quizStartTime = this._quizStartTime.asReadonly();
  readonly answerTimestamps = this._answerTimestamps.asReadonly();

  readonly currentQuestion = computed<QuizQuestion | null>(() => {
    const quiz = this._activeQuiz();
    const index = this._currentQuestionIndex();
    return quiz?.questions[index] ?? null;
  });

  readonly isLastQuestion = computed<boolean>(() => {
    const quiz = this._activeQuiz();
    if (!quiz) return false;
    return this._currentQuestionIndex() === quiz.questions.length - 1;
  });

  readonly score = computed<number>(() =>
    this._answers().filter(a => a.isCorrect).length
  );

  readonly totalQuestions = computed<number>(() =>
    this._activeQuiz()?.questions.length ?? 0
  );

  readonly progressPercent = computed<number>(() => {
    const total = this.totalQuestions();
    if (total === 0) return 0;
    return Math.round(((this._currentQuestionIndex() + 1) / total) * 100);
  });

  /** Milliseconds from quiz start to the last submitted answer. */
  readonly totalTimeMs = computed<number>(() => {
    const start = this._quizStartTime();
    const ts = this._answerTimestamps();
    if (start === null || ts.length === 0) return 0;
    return ts[ts.length - 1] - start;
  });

  /** Milliseconds of the single fastest per-question response. */
  readonly fastestAnswerMs = computed<number>(() => {
    const start = this._quizStartTime();
    const ts = this._answerTimestamps();
    if (start === null || ts.length === 0) return 0;
    let prev = start;
    let fastest = Infinity;
    for (const t of ts) {
      fastest = Math.min(fastest, t - prev);
      prev = t;
    }
    return fastest === Infinity ? 0 : fastest;
  });

  /** Mean milliseconds spent per question across the whole quiz. */
  readonly averageTimeMs = computed<number>(() => {
    const count = this._answerTimestamps().length;
    return count === 0 ? 0 : Math.round(this.totalTimeMs() / count);
  });

  setQuizzes(quizzes: Quiz[]): void {
    this._quizzes.set(quizzes);
  }

  setLoading(loading: boolean): void {
    this._isLoading.set(loading);
  }

  setError(error: string | null): void {
    this._error.set(error);
  }

  startQuiz(quiz: Quiz): void {
    this._activeQuiz.set(quiz);
    this._currentQuestionIndex.set(0);
    this._answers.set([]);
    this._quizStartTime.set(Date.now());
    this._answerTimestamps.set([]);
  }

  answerQuestion(selectedAnswer: string): void {
    const question = this.currentQuestion();
    if (!question) return;

    const answer: QuizAnswer = {
      questionIndex: this._currentQuestionIndex(),
      selectedAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
    };

    this._answers.update(answers => [...answers, answer]);
    this._answerTimestamps.update(ts => [...ts, Date.now()]);
  }

  nextQuestion(): void {
    this._currentQuestionIndex.update(i => i + 1);
  }

  resetQuiz(): void {
    this._activeQuiz.set(null);
    this._currentQuestionIndex.set(0);
    this._answers.set([]);
    this._quizStartTime.set(null);
    this._answerTimestamps.set([]);
  }

  cancelQuiz(): void {
    this.resetQuiz();
  }
}
