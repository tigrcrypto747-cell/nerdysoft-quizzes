import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { computed, signal } from '@angular/core';
import { vi } from 'vitest';

import { FinishComponent } from './finish';
import { QuizStore } from '../../services/quiz.store';
import { Quiz, QuizAnswer } from '../../models/quiz.model';

const mockQuiz: Quiz = {
  id: 1,
  title: 'Test Quiz',
  questions: [
    { question: 'Q1?', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', category: 'Cat', difficulty: 'easy' },
    { question: 'Q2?', options: ['X', 'Y', 'Z', 'W'], correctAnswer: 'X', category: 'Cat', difficulty: 'hard' },
  ],
};

const mockAnswers: QuizAnswer[] = [
  { questionIndex: 0, selectedAnswer: 'A', isCorrect: true },
  { questionIndex: 1, selectedAnswer: 'Y', isCorrect: false },
];

function makeStore(
  score: number,
  total: number,
  quiz: Quiz | null = mockQuiz,
  answers = mockAnswers,
  totalTimeMs = 65000,
  fastestAnswerMs = 8000,
  averageTimeMs = 32500,
) {
  return {
    activeQuiz: signal<Quiz | null>(quiz),
    answers: signal<QuizAnswer[]>(answers),
    score: computed(() => score),
    totalQuestions: computed(() => total),
    totalTimeMs: computed(() => totalTimeMs),
    fastestAnswerMs: computed(() => fastestAnswerMs),
    averageTimeMs: computed(() => averageTimeMs),
    resetQuiz: vi.fn(),
    startQuiz: vi.fn(),
  };
}

describe('FinishComponent', () => {
  let fixture: ComponentFixture<FinishComponent>;
  let component: FinishComponent;
  let storeSpy: ReturnType<typeof makeStore>;
  let router: Router;

  beforeEach(async () => {
    storeSpy = makeStore(1, 2);

    await TestBed.configureTestingModule({
      imports: [FinishComponent],
      providers: [
        provideRouter([
          { path: 'home', component: FinishComponent },
          { path: 'play', component: FinishComponent },
        ]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: storeSpy },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(FinishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('percentage is calculated correctly (50%)', () => {
    expect(component.percentage()).toBe(50);
  });

  it('grade returns "Keep Practicing" for 50%', () => {
    expect(component.grade().label).toBe('Keep Practicing');
  });

  it('reviewItems maps questions to answers', () => {
    const items = component.reviewItems();
    expect(items).toHaveLength(2);
    expect(items[0].isCorrect).toBe(true);
    expect(items[1].isCorrect).toBe(false);
    expect(items[1].correctAnswer).toBe('X');
  });

  it('goHome resets quiz and navigates home', async () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.goHome();
    expect(storeSpy.resetQuiz).toHaveBeenCalled();
    expect(navSpy).toHaveBeenCalledWith(['/home']);
  });

  it('retry starts quiz again and navigates to /play', async () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.retry();
    expect(storeSpy.startQuiz).toHaveBeenCalledWith(mockQuiz);
    expect(navSpy).toHaveBeenCalledWith(['/play']);
  });

  describe('formatMs', () => {
    it('returns seconds-only when under a minute', () => {
      expect(component.formatMs(5000)).toBe('5s');
      expect(component.formatMs(59000)).toBe('59s');
    });

    it('returns Xm Ys format for >= 60 seconds', () => {
      expect(component.formatMs(65000)).toBe('1m 5s');
      expect(component.formatMs(120000)).toBe('2m 0s');
      expect(component.formatMs(3661000)).toBe('61m 1s');
    });

    it('handles 0 ms', () => {
      expect(component.formatMs(0)).toBe('0s');
    });
  });

  describe('timing stats displayed', () => {
    it('reads totalTimeMs from store', () => {
      expect(component.store.totalTimeMs()).toBe(65000);
    });

    it('reads fastestAnswerMs from store', () => {
      expect(component.store.fastestAnswerMs()).toBe(8000);
    });

    it('reads averageTimeMs from store', () => {
      expect(component.store.averageTimeMs()).toBe(32500);
    });
  });
});

describe('FinishComponent — perfect score', () => {
  it('grade returns "Excellent!" for 100%', async () => {
    const storeSpy = makeStore(2, 2);

    await TestBed.configureTestingModule({
      imports: [FinishComponent],
      providers: [
        provideRouter([]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: storeSpy },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(FinishComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.grade().label).toBe('Excellent!');
  });
});
