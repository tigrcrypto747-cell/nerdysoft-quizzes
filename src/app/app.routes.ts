import { Routes } from '@angular/router';
import { quizActiveGuard } from './guards/quiz-active.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home').then(m => m.HomeComponent),
  },
  {
    path: 'play',
    loadComponent: () => import('./pages/play/play').then(m => m.PlayComponent),
    canActivate: [quizActiveGuard],
  },
  {
    path: 'finish',
    loadComponent: () => import('./pages/finish/finish').then(m => m.FinishComponent),
    canActivate: [quizActiveGuard],
  },
  { path: '**', redirectTo: 'home' },
];
