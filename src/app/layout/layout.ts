import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../services/auth';
import { filter } from 'rxjs/operators';
import { ToastComponent } from '../components/toast/toast.component';
import { ConfirmComponent } from '../components/confirm/confirm.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, ToastComponent, ConfirmComponent],
  templateUrl: './layout.html',
  styleUrls: ['./layout.scss']
})
export class LayoutComponent implements OnInit {
  sidebarCollapsed = false;
  currentRoute = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    // Verificar se está autenticado
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
    }
  }

  ngOnInit(): void {
    // Monitorar mudanças de rota
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  logout(): void {
    this.authService.logout();
  }

  getUsername(): string {
    return this.authService.getUsername();
  }

  getInitials(): string {
    const username = this.getUsername();
    return username ? username.charAt(0).toUpperCase() : 'A';
  }

  getPageTitle(): string {
    switch (this.currentRoute) {
      case '/dashboard':
        return 'Dashboard';
      case '/articles':
        return 'Gestão de Artigos';
      case '/categories':
        return 'Gestão de Categorias';
      default:
        return 'RadioBiss Admin';
    }
  }
}

