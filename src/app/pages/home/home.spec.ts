import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { signal } from '@angular/core';
import { vi } from 'vitest';

import { HomeComponent } from './home';
import { QuizStore } from '../../services/quiz.store';
import { TriviaApiService } from '../../services/trivia-api.service';
import { Quiz } from '../../models/quiz.model';

const mockQuizzes: Quiz[] = [
  {
    id: 1,
    title: 'Quiz 1',
    questions: [
      { question: 'Q?', options: ['A', 'B', 'C', 'D'], correctAnswer: 'A', category: 'Cat', difficulty: 'easy' },
    ],
  },
];

function makeStore(quizList: Quiz[]) {
  return {
    quizzes: signal(quizList),
    isLoading: signal(false),
    error: signal(null as string | null),
    startQuiz: vi.fn(),
    setQuizzes: vi.fn(),
  };
}

function makeApi() {
  return { fetchQuizzes: vi.fn() };
}

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;
  let component: HomeComponent;
  let storeSpy: ReturnType<typeof makeStore>;
  let apiSpy: ReturnType<typeof makeApi>;
  let router: Router;

  beforeEach(async () => {
    storeSpy = makeStore(mockQuizzes);
    apiSpy = makeApi();

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([{ path: 'play', component: HomeComponent }]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: storeSpy },
        { provide: TriviaApiService, useValue: apiSpy },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not fetch if quizzes already loaded', () => {
    expect(apiSpy.fetchQuizzes).not.toHaveBeenCalled();
  });

  it('startQuiz should call store.startQuiz and navigate', async () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.startQuiz(mockQuizzes[0]);
    expect(storeSpy.startQuiz).toHaveBeenCalledWith(mockQuizzes[0]);
    expect(navSpy).toHaveBeenCalledWith(['/play']);
  });

  it('feelingLucky should pick a random quiz and start it', () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    component.feelingLucky();
    expect(storeSpy.startQuiz).toHaveBeenCalled();
    expect(navSpy).toHaveBeenCalledWith(['/play']);
  });
});

describe('HomeComponent — empty store', () => {
  let apiSpy: ReturnType<typeof makeApi>;

  beforeEach(async () => {
    const storeSpy = makeStore([]);
    apiSpy = makeApi();

    await TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [
        provideRouter([]),
        provideAnimationsAsync(),
        { provide: QuizStore, useValue: storeSpy },
        { provide: TriviaApiService, useValue: apiSpy },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  it('should fetch quizzes when store is empty', () => {
    expect(apiSpy.fetchQuizzes).toHaveBeenCalledTimes(1);
  });
});
