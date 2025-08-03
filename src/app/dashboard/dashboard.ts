import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService, Article, ArticleCategory, ApiResponse, ArticleListApiDataResponse, ArticleCategoryListApiDataResponse } from '../services/api';

interface DashboardStats {
  totalArticles: number;
  activeArticles: number;
  totalCategories: number;
  activeCategories: number;
  recentArticles: Article[];
  recentCategories: ArticleCategory[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    totalArticles: 0,
    activeArticles: 0,
    totalCategories: 0,
    activeCategories: 0,
    recentArticles: [],
    recentCategories: []
  };

  loading = true;

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    
    // Carregar artigos
    this.apiService.getArticles().subscribe({
      next: (response: ApiResponse<ArticleListApiDataResponse>) => {
        if (response.success && response.data.response) {
          const articles = response.data.response;
          this.stats.totalArticles = response.metadata?.totalCount || articles.length;
          this.stats.activeArticles = articles.filter((article: Article) => article.active).length;
          this.stats.recentArticles = articles.slice(0, 5);
        }
        
        // Carregar categorias
        this.apiService.getArticleCategories().subscribe({
          next: (categoryResponse: ApiResponse<ArticleCategoryListApiDataResponse>) => {
            if (categoryResponse.success && categoryResponse.data.response) {
              const categories = categoryResponse.data.response;
              this.stats.totalCategories = categoryResponse.metadata?.totalCount || categories.length;
              this.stats.activeCategories = categories.filter((category: ArticleCategory) => category.active).length;
              this.stats.recentCategories = categories.slice(0, 5);
            }
            this.loading = false;
          },
          error: (error) => {
            console.error('Erro ao carregar categorias:', error);
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Erro ao carregar artigos:', error);
        this.loading = false;
      }
    });
  }

  getStatusColor(active: boolean): string {
    return active ? 'success' : 'warning';
  }

  getStatusText(active: boolean): string {
    return active ? 'Ativo' : 'Inativo';
  }

  formatDate(date: string | undefined): string {
    if (!date) return 'Data não informada';
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  onImageError(event: any): void {
    // Fallback para imagem padrão se a imagem não carregar
    const img = event.target as HTMLImageElement;
    const currentSrc = img.src;
    
    // Se já está tentando a imagem neutra, esconde a imagem
    if (currentSrc.includes('p-categoria-neutra')) {
      img.style.display = 'none';
      return;
    }
    
    // Tenta a imagem neutra thumb primeiro
    if (currentSrc.includes('-thumb.png')) {
      img.src = 'https://radiobiss.com.br/img/news/p-categoria-neutra-thumb.png';
    } else {
      // Se não for thumb, tenta a imagem normal
      img.src = 'https://radiobiss.com.br/img/news/p-categoria-neutra.png';
    }
  }
}