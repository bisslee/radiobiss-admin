import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, ArticleCategory, AddArticleCategoryRequest, ChangeArticleCategoryRequest, ApiResponse, ArticleCategoryListApiDataResponse, ArticleCategoryApiDataResponse, ApiMetaDataResponse } from '../services/api';
import { ToastService } from '../services/toast.service';
import { ConfirmService } from '../services/confirm.service';
import { EntityListComponent, EntityItem, EntityAction } from '../components/entity-list/entity-list.component';

interface CategoryForm {
  title: string;
  logo: string;
}

interface Filters {
  title?: string;
  status?: string;
}

@Component({
  selector: 'app-article-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, EntityListComponent],
  templateUrl: './article-categories.html',
  styleUrls: ['./article-categories.scss']
})
export class ArticleCategoriesComponent implements OnInit {
  categories: ArticleCategory[] = [];
  loading = false;
  showForm = false;
  editingCategory: ArticleCategory | null = null;
  form: CategoryForm = { title: '', logo: '' };
  generatedLogo: string = '';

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
    this.loadCategories();
  }

  // Converter categorias para EntityItem
  getEntityItems(): EntityItem[] {
    const items = this.categories.map(category => ({
      id: category.id,
      title: category.title,
      content: {
        logo: category.logo
      },
      contentType: 'category',
      status: [],
      active: category.active || false
    }));
    
    console.log('Categories data:', this.categories);
    console.log('Entity items:', items);
    
    return items;
  }

  // Handler para ações do entity list
  onEntityAction(event: {item: EntityItem, action: string}): void {
    const category = this.categories.find(c => c.id === event.item.id);
    if (!category) return;

    switch (event.action) {
      case 'toggle':
        this.toggleStatus(category);
        break;
      case 'edit':
        this.openForm(category);
        break;
      case 'delete':
        this.deleteCategory(category);
        break;
    }
  }

  onCreateCategory(): void {
    this.openForm();
  }

  loadCategories(params?: any): void {
    this.loading = true;
    
    // Mapear filtros para os parâmetros da API
    const apiParams: any = {
      Page: this.currentPage,
      Offset: (this.currentPage - 1) * this.pageSize
    };

    // Mapear filtros
    if (this.filters.title) {
      apiParams.Title = this.filters.title;
    }
    if (this.filters.status !== undefined && this.filters.status !== '') {
      apiParams.Active = this.filters.status === 'true';
    }

    // Adicionar parâmetros extras
    if (params) {
      Object.assign(apiParams, params);
    }

    this.apiService.getArticleCategories(apiParams).subscribe({
      next: (response: ApiResponse<ArticleCategoryListApiDataResponse>) => {
        if (response.success && response.data.response) {
          this.categories = response.data.response;
          this.totalItems = response.metadata?.totalCount || this.categories.length;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar categorias:', error);
        this.loading = false;
      }
    });
  }

  // Método para forçar refresh dos dados
  refreshData(): void {
    console.log('Forçando refresh dos dados...');
    this.currentPage = 1;
    this.categories = []; // Limpar dados atuais
    this.loading = true;
    this.loadCategories();
  }

  // Método para limpar cache do navegador
  clearBrowserCache(): void {
    console.log('Tentando limpar cache do navegador...');
    
    // Forçar reload da página
    if (confirm('Deseja recarregar a página para limpar o cache?')) {
      window.location.reload();
    }
  }

  // Método para limpar cache e recarregar
  forceRefresh(): void {
    console.log('Forçando refresh completo...');
    this.categories = [];
    this.currentPage = 1;
    this.filters = {};
    this.loading = true;
    
    // Forçar nova requisição com timestamp único
    const timestamp = Date.now();
    const requestParams = {
      Page: this.currentPage,
      Offset: 0,
      _t: timestamp.toString()
    };

    this.apiService.getArticleCategories(requestParams).subscribe({
      next: (response: ApiResponse<ArticleCategoryListApiDataResponse>) => {
        console.log('Resposta da API (force refresh):', response);
        if (response.success && response.data.response) {
          this.categories = response.data.response;
          this.totalItems = response.metadata?.totalCount || this.categories.length;
          this.totalPages = Math.ceil(this.totalItems / this.pageSize);
          console.log('Categorias atualizadas:', this.categories);
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao forçar refresh:', error);
        this.loading = false;
      }
    });
  }

  openForm(category?: ArticleCategory): void {
    this.editingCategory = category || null;
    this.form = category 
      ? { title: category.title, logo: category.logo }
      : { title: '', logo: '' };
    this.generatedLogo = this.generateLogoFromTitle(this.form.title);
    this.showForm = true;
  }

  // Método chamado quando o título é alterado
  onTitleChange(): void {
    this.generatedLogo = this.generateLogoFromTitle(this.form.title);
  }

  // Função para gerar logo automaticamente baseado no título
  generateLogoFromTitle(title: string): string {
    if (!title) return '';
    
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .replace(/^-|-$/g, ''); // Remove hífens no início e fim
  }

  closeForm(): void {
    this.showForm = false;
    this.editingCategory = null;
    this.form = { title: '', logo: '' };
    this.generatedLogo = '';
  }

  onSubmit(): void {
    if (!this.form.title.trim()) {
      alert('Por favor, preencha o título da categoria.');
      return;
    }

    // Usar o logo gerado automaticamente
    const generatedLogo = this.generatedLogo;

    if (this.editingCategory) {
      // Atualizar categoria
      const updateData: ChangeArticleCategoryRequest = {
        title: this.form.title,
        logo: generatedLogo
      };

      this.apiService.updateArticleCategory(this.editingCategory.id, updateData).subscribe({
        next: (response: ApiResponse<ArticleCategoryApiDataResponse>) => {
          if (response.success) {
            this.closeForm();
            this.loadCategories();
            this.toastService.success('Categoria atualizada com sucesso!');
          }
        },
        error: (error) => {
          console.error('Erro ao atualizar categoria:', error);
          this.toastService.error('Erro ao atualizar categoria.');
        }
      });
    } else {
      // Criar nova categoria
      const newCategory: AddArticleCategoryRequest = {
        title: this.form.title,
        logo: generatedLogo
      };

      this.apiService.createArticleCategory(newCategory).subscribe({
        next: (response: ApiResponse<ArticleCategoryApiDataResponse>) => {
          if (response.success) {
            this.closeForm();
            this.loadCategories();
            this.toastService.success('Categoria criada com sucesso!');
          }
        },
        error: (error) => {
          console.error('Erro ao criar categoria:', error);
          this.toastService.error('Erro ao criar categoria.');
        }
      });
    }
  }

  deleteCategory(category: ArticleCategory): void {
    this.confirmService.confirm(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir a categoria "${category.title}"? Esta ação não pode ser desfeita.`,
      () => {
        // Callback de confirmação
        this.apiService.deleteArticleCategory(category.id).subscribe({
          next: (response: ApiResponse<any>) => {
            if (response.success) {
              this.loadCategories();
              this.toastService.success(`Categoria "${category.title}" foi excluída com sucesso!`);
            }
          },
          error: (error) => {
            console.error('Erro ao excluir categoria:', error);
            this.toastService.error('Erro ao excluir categoria.');
          }
        });
      },
      undefined, // Callback de cancelamento (opcional)
      'danger'
    );
  }

  toggleStatus(category: ArticleCategory): void {
    const newActiveStatus = !category.active;
    const action = category.active ? 'desativar' : 'ativar';
    
    this.confirmService.confirm(
      'Confirmação',
      `Tem certeza que deseja ${action} a categoria "${category.title}"?`,
      () => {
        // Callback de confirmação
        this.apiService.toggleArticleCategoryStatus(category.id, newActiveStatus).subscribe({
          next: (response: ApiResponse<ArticleCategoryApiDataResponse>) => {
            if (response.success) {
              this.loadCategories();
              const newStatus = newActiveStatus ? 'ativada' : 'desativada';
              this.toastService.success(`Categoria "${category.title}" foi ${newStatus} com sucesso!`);
            }
          },
          error: (error) => {
            console.error('Erro ao alterar status da categoria:', error);
            this.toastService.error('Erro ao alterar status da categoria.');
          }
        });
      },
      undefined, // Callback de cancelamento (opcional)
      'warning'
    );
  }

  // Filtros
  applyFilters(): void {
    this.currentPage = 1;
    this.loadCategories();
  }

  clearFilters(): void {
    this.filters = {};
    this.currentPage = 1;
    this.loadCategories();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  // Paginação
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadCategories();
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

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  truncateText(text: string, maxLength: number = 50): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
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