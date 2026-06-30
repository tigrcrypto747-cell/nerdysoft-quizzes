import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { computed, signal } from '@angular/core';
import { vi } from 'vitest';

import { PlayComponent } from './play';
import { QuizStore } from '../../services/quiz.store';
import { Quiz, QuizQuestion } from '../../models/quiz.model';

const mockQuestion: QuizQuestion = {
  question: 'What is 2+2?',
  options: ['3', '4', '5', '6'],
  correctAnswer: '4',
  category: 'Math',
  difficulty: 'easy',
};

const mockQuiz: Quiz = {
  id: 1,
  title: 'Test Quiz',
  questions: [mockQuestion, { ...mockQuestion, question: 'Q2?' }],
};

function makeStore(isLast = false) {
  const currentQuestion = mockQuestion;
  return {
    activeQuiz: signal<Quiz | null>(mockQuiz),
    currentQuestion: computed(() => currentQuestion),
    currentQuestionIndex: signal(0),
    isLastQuestion: computed(() => isLast),
    totalQuestions: computed(() => 2),
    progressPercent: computed(() => 50),
    answerQuestion: vi.fn(),
    nextQuestion: vi.fn(),
    resetQuiz: vi.fn(),
    cancelQuiz: vi.fn(),
  };
}

describe('PlayComponent', () => {
  let fixture: ComponentFixture<PlayComponent>;
  let component: PlayComponent;
  let storeSpy: ReturnType<typeof makeStore>;
  let router: Router;

  beforeEach(async () => {
    storeSpy = makeStore();

    await TestBed.configureTestingModule({
      imports: [PlayComponent],
      providers: [
        provideRouter([
          { path: 'finish', component: PlayComponent },
          { path: 'home', component: PlayComponent },
        ]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: storeSpy },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(PlayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('selectedAnswer starts as null', () => {
    expect(component.selectedAnswer()).toBeNull();
  });

  it('isAnswered is false initially', () => {
    expect(component.isAnswered()).toBe(false);
  });

  describe('selectAnswer', () => {
    it('records the selected answer', () => {
      component.selectAnswer('4');
      expect(component.selectedAnswer()).toBe('4');
      expect(storeSpy.answerQuestion).toHaveBeenCalledWith('4');
    });

    it('ignores second selection after answering', () => {
      component.selectAnswer('4');
      component.selectAnswer('3');
      expect(component.selectedAnswer()).toBe('4');
      expect(storeSpy.answerQuestion).toHaveBeenCalledTimes(1);
    });

    it('isCorrect is true when correct answer selected', () => {
      component.selectAnswer('4');
      expect(component.isCorrect()).toBe(true);
    });

    it('isCorrect is false when wrong answer selected', () => {
      component.selectAnswer('3');
      expect(component.isCorrect()).toBe(false);
    });
  });

  describe('next', () => {
    it('does nothing if not answered', () => {
      component.next();
      expect(storeSpy.nextQuestion).not.toHaveBeenCalled();
    });

    it('calls nextQuestion when not last question', () => {
      component.selectAnswer('4');
      component.next();
      expect(storeSpy.nextQuestion).toHaveBeenCalled();
    });
  });

  describe('cancelQuiz', () => {
    it('calls store.cancelQuiz and navigates to /home', () => {
      const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
      component.cancelQuiz();
      expect(storeSpy.cancelQuiz).toHaveBeenCalled();
      expect(navSpy).toHaveBeenCalledWith(['/home']);
    });
  });

  describe('optionClass', () => {
    it('returns empty string before answering', () => {
      expect(component.optionClass('4')).toBe('');
    });

    it('marks correct answer as option-correct', () => {
      component.selectAnswer('3');
      expect(component.optionClass('4')).toBe('option-correct');
    });

    it('marks selected wrong answer as option-wrong', () => {
      component.selectAnswer('3');
      expect(component.optionClass('3')).toBe('option-wrong');
    });

    it('marks other options as option-muted', () => {
      component.selectAnswer('3');
      expect(component.optionClass('5')).toBe('option-muted');
    });
  });
});

describe('PlayComponent — last question', () => {
  it('navigates to /finish on last question', async () => {
    const lastStore = makeStore(true);

    await TestBed.configureTestingModule({
      imports: [PlayComponent],
      providers: [
        provideRouter([
          { path: 'finish', component: PlayComponent },
          { path: 'home', component: PlayComponent },
        ]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: lastStore },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const f = TestBed.createComponent(PlayComponent);
    const c = f.componentInstance;
    f.detectChanges();

    c.selectAnswer('4');
    c.next();
    expect(navSpy).toHaveBeenCalledWith(['/finish']);
  });
});
