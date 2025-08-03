import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { LayoutComponent } from './layout/layout';
import { DashboardComponent } from './dashboard/dashboard';
import { ArticlesComponent } from './articles/articles';
import { ArticleCategoriesComponent } from './article-categories/article-categories';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: '', 
    component: LayoutComponent,
    children: [
      { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'articles', component: ArticlesComponent },
      { path: 'categories', component: ArticleCategoriesComponent }
    ]
  },
  { path: '**', redirectTo: '/login' }
];

