import { Routes } from '@angular/router';
import { ExercisesPage } from './pages/exercises';
import { Home } from './pages/home';
import { Remote } from './pages/remote';
import { Roster } from './pages/roster';
import { Tv } from './pages/tv';

export const routes: Routes = [
  { path: '', component: Home, title: 'HYROX TV · Active' },
  { path: 'tv', component: Tv, title: 'Schermo · HYROX TV' },
  { path: 'telecomando', component: Remote, title: 'Telecomando · HYROX TV' },
  { path: 'rubrica', component: Roster, title: 'Rubrica · HYROX TV' },
  { path: 'esercizi', component: ExercisesPage, title: 'Esercizi · HYROX TV' },
  { path: '**', redirectTo: '' },
];
