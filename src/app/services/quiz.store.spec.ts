import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { QuizStore } from './quiz.store';
import { Quiz } from '../models/quiz.model';

const mockQuiz: Quiz = {
  id: 1,
  title: 'Test Quiz',
  questions: [
    {
      question: 'Q1?',
      options: ['A', 'B', 'C', 'D'],
      correctAnswer: 'A',
      category: 'Test',
      difficulty: 'easy',
    },
    {
      question: 'Q2?',
      options: ['X', 'Y', 'Z', 'W'],
      correctAnswer: 'X',
      category: 'Test',
      difficulty: 'medium',
    },
  ],
};

describe('QuizStore', () => {
  let store: QuizStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(QuizStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  it('should initialise with empty state', () => {
    expect(store.quizzes()).toEqual([]);
    expect(store.activeQuiz()).toBeNull();
    expect(store.currentQuestionIndex()).toBe(0);
    expect(store.answers()).toEqual([]);
    expect(store.isLoading()).toBe(false);
    expect(store.error()).toBeNull();
    expect(store.quizStartTime()).toBeNull();
    expect(store.answerTimestamps()).toEqual([]);
  });

  it('setQuizzes should update the quizzes signal', () => {
    store.setQuizzes([mockQuiz]);
    expect(store.quizzes()).toHaveLength(1);
    expect(store.quizzes()[0].id).toBe(1);
  });

  it('setLoading should toggle loading state', () => {
    store.setLoading(true);
    expect(store.isLoading()).toBe(true);
    store.setLoading(false);
    expect(store.isLoading()).toBe(false);
  });

  it('setError should update error state', () => {
    store.setError('Something went wrong');
    expect(store.error()).toBe('Something went wrong');
    store.setError(null);
    expect(store.error()).toBeNull();
  });

  describe('startQuiz', () => {
    beforeEach(() => store.startQuiz(mockQuiz));

    it('sets activeQuiz', () => {
      expect(store.activeQuiz()).toEqual(mockQuiz);
    });

    it('resets currentQuestionIndex to 0', () => {
      expect(store.currentQuestionIndex()).toBe(0);
    });

    it('clears previous answers', () => {
      store.answerQuestion('A');
      store.startQuiz(mockQuiz);
      expect(store.answers()).toHaveLength(0);
    });

    it('sets quizStartTime', () => {
      expect(store.quizStartTime()).toBeGreaterThan(0);
    });

    it('clears answerTimestamps', () => {
      store.answerQuestion('A');
      store.startQuiz(mockQuiz);
      expect(store.answerTimestamps()).toHaveLength(0);
    });
  });

  describe('currentQuestion', () => {
    it('returns null when no active quiz', () => {
      expect(store.currentQuestion()).toBeNull();
    });

    it('returns the first question after starting', () => {
      store.startQuiz(mockQuiz);
      expect(store.currentQuestion()?.question).toBe('Q1?');
    });
  });

  describe('answerQuestion', () => {
    beforeEach(() => store.startQuiz(mockQuiz));

    it('records a correct answer', () => {
      store.answerQuestion('A');
      expect(store.answers()[0].isCorrect).toBe(true);
      expect(store.answers()[0].selectedAnswer).toBe('A');
    });

    it('records a wrong answer', () => {
      store.answerQuestion('B');
      expect(store.answers()[0].isCorrect).toBe(false);
    });

    it('pushes a timestamp for each answer', () => {
      store.answerQuestion('A');
      store.nextQuestion();
      store.answerQuestion('X');
      expect(store.answerTimestamps()).toHaveLength(2);
    });

    it('does not record if no current question', () => {
      store.resetQuiz();
      store.answerQuestion('A');
      expect(store.answers()).toHaveLength(0);
      expect(store.answerTimestamps()).toHaveLength(0);
    });
  });

  describe('nextQuestion', () => {
    it('increments currentQuestionIndex', () => {
      store.startQuiz(mockQuiz);
      store.nextQuestion();
      expect(store.currentQuestionIndex()).toBe(1);
    });
  });

  describe('computed signals', () => {
    beforeEach(() => {
      store.startQuiz(mockQuiz);
      store.answerQuestion('A'); // correct
      store.nextQuestion();
      store.answerQuestion('Y'); // wrong
    });

    it('score counts only correct answers', () => {
      expect(store.score()).toBe(1);
    });

    it('totalQuestions returns quiz length', () => {
      expect(store.totalQuestions()).toBe(2);
    });

    it('isLastQuestion is true on last question', () => {
      expect(store.isLastQuestion()).toBe(true);
    });

    it('progressPercent is 100 on last question', () => {
      expect(store.progressPercent()).toBe(100);
    });
  });

  describe('timing signals', () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('startQuiz records the start timestamp', () => {
      vi.setSystemTime(1000);
      store.startQuiz(mockQuiz);
      expect(store.quizStartTime()).toBe(1000);
    });

    it('answerQuestion records each answer timestamp', () => {
      vi.setSystemTime(0);
      store.startQuiz(mockQuiz);
      vi.setSystemTime(3000);
      store.answerQuestion('A');
      expect(store.answerTimestamps()[0]).toBe(3000);
    });

    it('totalTimeMs is last answer minus start', () => {
      vi.setSystemTime(0);
      store.startQuiz(mockQuiz);
      vi.setSystemTime(5000);
      store.answerQuestion('A');
      store.nextQuestion();
      vi.setSystemTime(8000);
      store.answerQuestion('X');
      expect(store.totalTimeMs()).toBe(8000);
    });

    it('fastestAnswerMs is the minimum per-question time', () => {
      vi.setSystemTime(0);
      store.startQuiz(mockQuiz);
      vi.setSystemTime(3000); // 3 s for Q1
      store.answerQuestion('A');
      store.nextQuestion();
      vi.setSystemTime(5000); // 2 s for Q2
      store.answerQuestion('X');
      expect(store.fastestAnswerMs()).toBe(2000);
    });

    it('averageTimeMs is the mean per-question time', () => {
      vi.setSystemTime(0);
      store.startQuiz(mockQuiz);
      vi.setSystemTime(3000);
      store.answerQuestion('A');
      store.nextQuestion();
      vi.setSystemTime(5000);
      store.answerQuestion('X');
      // total 5 000 ms / 2 questions = 2 500 ms
      expect(store.averageTimeMs()).toBe(2500);
    });

    it('totalTimeMs is 0 before any answer', () => {
      store.startQuiz(mockQuiz);
      expect(store.totalTimeMs()).toBe(0);
    });
  });

  describe('resetQuiz', () => {
    it('clears active quiz, answers and timing', () => {
      store.startQuiz(mockQuiz);
      store.answerQuestion('A');
      store.resetQuiz();
      expect(store.activeQuiz()).toBeNull();
      expect(store.answers()).toHaveLength(0);
      expect(store.currentQuestionIndex()).toBe(0);
      expect(store.quizStartTime()).toBeNull();
      expect(store.answerTimestamps()).toHaveLength(0);
    });
  });

  describe('cancelQuiz', () => {
    it('clears active quiz and timing (same effect as resetQuiz)', () => {
      store.startQuiz(mockQuiz);
      store.answerQuestion('A');
      store.cancelQuiz();
      expect(store.activeQuiz()).toBeNull();
      expect(store.answers()).toHaveLength(0);
      expect(store.currentQuestionIndex()).toBe(0);
      expect(store.quizStartTime()).toBeNull();
      expect(store.answerTimestamps()).toHaveLength(0);
    });
  });
});
