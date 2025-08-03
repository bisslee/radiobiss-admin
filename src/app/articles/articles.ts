import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Article, ArticleCategory, AddArticleRequest, ChangeArticleRequest, ApiResponse, ArticleListApiDataResponse, ArticleApiDataResponse, ApiMetaDataResponse, ArticleCategoryListApiDataResponse } from '../services/api';
import { ToastService } from '../services/toast.service';
import { ConfirmService } from '../services/confirm.service';
import { EntityListComponent, EntityItem, EntityAction } from '../components/entity-list/entity-list.component';

interface ArticleForm {
  title: string;
  subTitle?: string;
  authorId?: string;
  source?: string;
  link?: string;
  articleCategoryId?: string;
  description?: string;
  logo?: string;
  publicatedAt?: string;
}

interface Filters {
  title?: string;
  subTitle?: string;
  authorName?: string;
  source?: string;
  articleCategoryId?: string;
  active?: boolean;
  status?: number;
  publicatedAtFrom?: string;
  publicatedAtTo?: string;
}

@Component({
  selector: 'app-articles',
  standalone: true,
  imports: [CommonModule, FormsModule, EntityListComponent],
  templateUrl: './articles.html',
  styleUrls: ['./articles.scss']
})
export class ArticlesComponent implements OnInit {
  articles: Article[] = [];
  categories: ArticleCategory[] = [];
  loading = false;
  showForm = false;
  editingArticle: Article | null = null;
  form: ArticleForm = {
    title: '',
    subTitle: '',
    authorId: '',
    source: '',
    link: '',
    articleCategoryId: '',
    description: '',
    logo: '',
    publicatedAt: ''
  };

  // Paginação
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  totalPages = 0;

  // Filtros
  showFilters = false;
  filters: Filters = {};

  // Entity List Actions
  entityActions: EntityAction[] = [
    {
      label: 'Alternar Status',
      icon: 'ri-toggle-line',
      action: 'toggle'
    },
    {
      label: 'Alternar Aprovação',
      icon: 'ri-check-double-line',
      action: 'approval'
    },
    {
      label: 'Ver Artigo',
      icon: 'ri-eye-line',
      action: 'view'
    },
    {
      label: 'Editar',
      icon: 'ri-edit-line',
      action: 'edit'
    },
    {
      label: 'Excluir',
      icon: 'ri-delete-bin-line',
      action: 'delete',
      danger: true
    }
  ];

  constructor(
    private apiService: ApiService,
    private toastService: ToastService,
    private confirmService: ConfirmService
  ) {}

  ngOnInit(): void {
    this.loadArticles();
    this.loadCategories();
  }

  // Converter artigos para EntityItem
  getEntityItems(): EntityItem[] {
    const items = this.articles.map(article => ({
      id: article.id,
      title: article.title,
      content: {
        subTitle: article.subTitle ? this.truncateText(article.subTitle, 50) : undefined,
        author: article.author?.fullName || article.author?.nickName || 'Não informado',
        description: this.truncateText(article.description || '', 100),
        source: article.source,
        link: article.link,
        publicatedAt: article.publicatedAt ? this.formatDate(article.publicatedAt) : undefined
      },
      contentType: 'article',
      status: [this.getApprovalText(article.status || 1)],
      active: article.active || false
    }));
    
    console.log('Articles data:', this.articles);
    console.log('Article entity items:', items);
    
    return items;
  }

  // Handler para ações do entity list
  onEntityAction(event: {item: EntityItem, action: string}): void {
    const article = this.articles.find(a => a.id === event.item.id);
    if (!article) return;

    switch (event.action) {
      case 'toggle':
        this.toggleStatus(article);
        break;
      case 'approval':
        this.toggleApproval(article);
        break;
      case 'view':
        this.viewArticle(article);
        break;
      case 'edit':
        this.openForm(article);
        break;
      case 'delete':
        this.deleteArticle(article);
        break;
    }
  }

  onCreateArticle(): void {
    this.openForm();
  }

  loadArticles(params?: any): void {
    this.loading = true;
    
    const apiParams: any = {
      Page: this.currentPage,
      Offset: (this.currentPage - 1) * this.pageSize
    };

    // Mapear filtros para parâmetros da API
    if (this.filters.title) {
      apiParams.Title = this.filters.title;
    }
    if (this.filters.subTitle) {
      apiParams.SubTitle = this.filters.subTitle;
    }
    if (this.filters.authorName) {
      apiParams.AuthorName = this.filters.authorName;
    }
    if (this.filters.source) {
      apiParams.Source = this.filters.source;
    }
    if (this.filters.articleCategoryId) {
      apiParams.ArticleCategoryId = this.filters.articleCategoryId;
    }
    if (this.filters.active !== undefined && this.filters.active !== null) {
      apiParams.Active = this.filters.active;
    }
    if (this.filters.status !== undefined && this.filters.status !== null) {
      apiParams.Status = this.filters.status;
    }
    if (this.filters.publicatedAtFrom) {
      apiParams.PublicatedAtFrom = this.filters.publicatedAtFrom;
    }
    if (this.filters.publicatedAtTo) {
      apiParams.PublicatedAtTo = this.filters.publicatedAtTo;
    }

    if (params) {
      Object.assign(apiParams, params);
    }

    this.apiService.getArticles(apiParams).subscribe({
      next: (response: ApiResponse<ArticleListApiDataResponse>) => {
        if (response.success && response.data.response) {
          this.articles = response.data.response;
          this.totalItems = response.metadata?.totalCount || this.articles.length;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar artigos:', error);
        this.loading = false;
      }
    });
  }

  loadCategories(): void {
    this.apiService.getArticleCategories().subscribe({
      next: (response: ApiResponse<ArticleCategoryListApiDataResponse>) => {
        if (response.success && response.data.response) {
          this.categories = response.data.response;
        }
      },
      error: (error) => {
        console.error('Erro ao carregar categorias:', error);
      }
    });
  }

  openForm(article?: Article): void {
    this.editingArticle = article || null;
    this.form = article 
      ? {
          title: article.title,
          subTitle: article.subTitle || '',
          authorId: article.authorId || '',
          source: article.source || '',
          link: article.link || '',
          articleCategoryId: article.articleCategoryId || '',
          description: article.description || '',
          logo: article.logo || '',
          publicatedAt: article.publicatedAt || ''
        }
      : {
          title: '',
          subTitle: '',
          authorId: '',
          source: '',
          link: '',
          articleCategoryId: '',
          description: '',
          logo: '',
          publicatedAt: ''
        };
    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingArticle = null;
    this.form = {
      title: '',
      subTitle: '',
      authorId: '',
      source: '',
      link: '',
      articleCategoryId: '',
      description: '',
      logo: '',
      publicatedAt: ''
    };
  }

  onSubmit(): void {
    if (!this.form.title.trim()) {
      alert('Por favor, preencha o título do artigo.');
      return;
    }

    if (this.editingArticle) {
      // Atualizar artigo
      const updateData: ChangeArticleRequest = {
        title: this.form.title,
        subTitle: this.form.subTitle,
        authorId: this.form.authorId,
        source: this.form.source,
        link: this.form.link,
        articleCategoryId: this.form.articleCategoryId,
        description: this.form.description,
        logo: this.form.logo,
        publicatedAt: this.form.publicatedAt
      };

      this.apiService.updateArticle(this.editingArticle.id, updateData).subscribe({
        next: (response: ApiResponse<ArticleApiDataResponse>) => {
          if (response.success) {
            this.closeForm();
            this.loadArticles();
          }
        },
        error: (error) => {
          console.error('Erro ao atualizar artigo:', error);
          alert('Erro ao atualizar artigo.');
        }
      });
    } else {
      // Criar novo artigo
      const newArticle: AddArticleRequest = {
        title: this.form.title,
        subTitle: this.form.subTitle,
        authorId: this.form.authorId,
        source: this.form.source,
        link: this.form.link,
        articleCategoryId: this.form.articleCategoryId,
        description: this.form.description,
        logo: this.form.logo,
        publicatedAt: this.form.publicatedAt
      };

      this.apiService.createArticle(newArticle).subscribe({
        next: (response: ApiResponse<ArticleApiDataResponse>) => {
          if (response.success) {
            this.closeForm();
            this.loadArticles();
          }
        },
        error: (error) => {
          console.error('Erro ao criar artigo:', error);
          alert('Erro ao criar artigo.');
        }
      });
    }
  }

  deleteArticle(article: Article): void {
    this.confirmService.confirm(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o artigo "${article.title}"? Esta ação não pode ser desfeita.`,
      () => {
        // Callback de confirmação
        this.apiService.deleteArticle(article.id).subscribe({
          next: (response: ApiResponse<any>) => {
            if (response.success) {
              this.loadArticles();
              this.toastService.success(`Artigo "${article.title}" foi excluído com sucesso!`);
            }
          },
          error: (error) => {
            console.error('Erro ao excluir artigo:', error);
            this.toastService.error('Erro ao excluir artigo.');
          }
        });
      },
      undefined, // Callback de cancelamento (opcional)
      'danger'
    );
  }

  toggleStatus(article: Article): void {
    const newActiveStatus = !article.active;
    const action = article.active ? 'desativar' : 'ativar';
    
    this.confirmService.confirm(
      'Confirmação',
      `Tem certeza que deseja ${action} o artigo "${article.title}"?`,
      () => {
        // Callback de confirmação
        this.apiService.toggleArticleStatus(article.id, newActiveStatus).subscribe({
          next: (response: ApiResponse<ArticleApiDataResponse>) => {
            if (response.success) {
              this.loadArticles();
              const newStatus = newActiveStatus ? 'ativado' : 'desativado';
              this.toastService.success(`Artigo "${article.title}" foi ${newStatus} com sucesso!`);
            }
          },
          error: (error) => {
            console.error('Erro ao alterar status do artigo:', error);
            this.toastService.error('Erro ao alterar status do artigo.');
          }
        });
      },
      undefined, // Callback de cancelamento (opcional)
      'warning'
    );
  }

  toggleApproval(article: Article): void {
    const currentStatus = article.status || 1;
    let newStatus: number;
    let action: string;
    
    // Lógica de transição de status
    if (currentStatus === 1) { // Open -> UnderReview
      newStatus = 2;
      action = 'enviar para revisão';
    } else if (currentStatus === 2) { // UnderReview -> Approved
      newStatus = 3;
      action = 'aprovar';
    } else if (currentStatus === 3) { // Approved -> Rejected
      newStatus = 4;
      action = 'rejeitar';
    } else { // Rejected -> Open
      newStatus = 1;
      action = 'reabrir';
    }
    
    this.confirmService.confirm(
      'Confirmação',
      `Tem certeza que deseja ${action} o artigo "${article.title}"?`,
      () => {
        // Callback de confirmação
        const aprovador = 'Admin'; // Pode ser dinâmico baseado no usuário logado
        this.apiService.toggleArticleApproval(article.id, newStatus, aprovador).subscribe({
          next: (response: ApiResponse<ArticleApiDataResponse>) => {
            if (response.success) {
              this.loadArticles();
              const statusText = this.getApprovalText(newStatus);
              this.toastService.success(`Artigo "${article.title}" foi ${action} com sucesso!`);
            }
          },
          error: (error) => {
            console.error('Erro ao alterar status do artigo:', error);
            this.toastService.error('Erro ao alterar status do artigo.');
          }
        });
      },
      undefined, // Callback de cancelamento (opcional)
      'warning'
    );
  }

  viewArticle(article: Article): void {
    // Abrir o artigo em uma nova aba
    if (article.link) {
      window.open(article.link, '_blank');
    } else {
      this.toastService.warning('Este artigo não possui link para visualização.');
    }
  }

  // Filtros
  applyFilters(): void {
    this.currentPage = 1;
    this.loadArticles();
  }

  clearFilters(): void {
    this.filters = {};
    this.currentPage = 1;
    this.loadArticles();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Paginação
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadArticles();
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end = Math.min(this.totalPages, this.currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  getCurrentPageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  // Utilitários
  getStatusColor(active: boolean): string {
    return active ? 'success' : 'warning';
  }

  getStatusText(active: boolean): string {
    return active ? 'Ativo' : 'Inativo';
  }

  getApprovalColor(status: number): string {
    switch (status) {
      case 3: return 'success'; // Approved
      case 4: return 'danger';   // Rejected
      case 2: return 'warning';  // UnderReview
      default: return 'info';    // Open
    }
  }

  getApprovalText(status: number): string {
    switch (status) {
      case 1: return 'Aberto';
      case 2: return 'Em Revisão';
      case 3: return 'Aprovado';
      case 4: return 'Rejeitado';
      default: return 'Aberto';
    }
  }

  isApproved(status: number): boolean {
    return status === 3;
  }

  getCategoryById(id: string): ArticleCategory | undefined {
    return this.categories.find(category => category.id === id);
  }

  getCategoryName(categoryId: string): string {
    const category = this.getCategoryById(categoryId);
    return category ? category.title : 'Sem categoria';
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

  truncateText(text: string, maxLength: number = 100): string {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  getArticleDescription(article: Article): string {
    if (article.description) {
      return this.truncateText(article.description, 100);
    }
    if (article.subTitle) {
      return this.truncateText(article.subTitle, 100);
    }
    return this.truncateText(article.title, 100);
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