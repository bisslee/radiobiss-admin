import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Interfaces
export interface ArticleCategory {
  id: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  active?: boolean;
  inactivatedAt?: string;
  title: string;
  logo: string;
  articles?: Article[];
}

export interface Author {
  id: string;
  fullName?: string;
  nickName?: string;
  email?: string;
  socialMedia?: SocialMedia[];
}

export interface SocialMedia {
  id: string;
  type: SocialMediaType;
  url: string;
}

export interface SocialMediaType {
  id: string;
  name: string;
  icon?: string;
}

export interface Article {
  id: string;
  createdBy?: string;
  createdAt?: string;
  updatedBy?: string;
  updatedAt?: string;
  active?: boolean;
  inactivatedAt?: string;
  status?: number; // 1=Open, 2=UnderReview, 3=Approved, 4=Rejected
  aprovador?: string;
  authorId?: string;
  author?: Author;
  source?: string;
  title: string;
  subTitle?: string;
  description?: string;
  link?: string;
  logo?: string;
  images?: string[];
  publicatedAt?: string;
  articleCategoryId?: string;
  articleCategory?: ArticleCategory;
}

// Request interfaces
export interface AddArticleRequest {
  title: string;
  subTitle?: string;
  authorId?: string;
  source?: string;
  link?: string;
  description?: string;
  logo?: string;
  publicatedAt?: string;
  articleCategoryId?: string;
}

export interface ChangeArticleRequest {
  title?: string;
  subTitle?: string;
  authorId?: string;
  source?: string;
  link?: string;
  description?: string;
  logo?: string;
  publicatedAt?: string;
  articleCategoryId?: string;
}

export interface AddArticleCategoryRequest {
  title: string;
  logo: string;
}

export interface ChangeArticleCategoryRequest {
  title?: string;
  logo?: string;
}

// API Response interfaces
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  metadata?: ApiMetaDataResponse;
  error?: ApiErrorResponse;
  statusCode: number;
}

export interface ApiMetaDataResponse {
  totalCount: number;
  page: number;
  offset: number;
  limit: number;
}

export interface ApiErrorResponse {
  message: string;
  details?: string;
}

export interface ArticleListApiDataResponse {
  response: Article[];
}

export interface ArticleApiDataResponse {
  response: Article;
}

export interface ArticleCategoryListApiDataResponse {
  response: ArticleCategory[];
}

export interface ArticleCategoryApiDataResponse {
  response: ArticleCategory;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // API URL - Local Docker
  private readonly baseUrl = 'http://localhost:5000/api/v1';

  constructor(private http: HttpClient) {}

  // Articles
  getArticles(params?: any): Observable<ApiResponse<ArticleListApiDataResponse>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }

    // Adicionar timestamp para evitar cache
    httpParams = httpParams.set('_t', Date.now().toString());

    return this.http.get<ApiResponse<ArticleListApiDataResponse>>(`${this.baseUrl}/articles`, { params: httpParams });
  }

  getArticleById(id: string): Observable<ApiResponse<ArticleApiDataResponse>> {
    return this.http.get<ApiResponse<ArticleApiDataResponse>>(`${this.baseUrl}/articles/${id}`);
  }

  createArticle(article: AddArticleRequest): Observable<ApiResponse<ArticleApiDataResponse>> {
    return this.http.post<ApiResponse<ArticleApiDataResponse>>(`${this.baseUrl}/articles`, article);
  }

  updateArticle(id: string, article: ChangeArticleRequest): Observable<ApiResponse<ArticleApiDataResponse>> {
    return this.http.put<ApiResponse<ArticleApiDataResponse>>(`${this.baseUrl}/articles/${id}`, article);
  }

  deleteArticle(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/articles/${id}`);
  }

  toggleArticleStatus(id: string, active: boolean): Observable<ApiResponse<ArticleApiDataResponse>> {
    return this.http.patch<ApiResponse<ArticleApiDataResponse>>(`${this.baseUrl}/articles/${id}/active`, active);
  }

  toggleArticleApproval(id: string, status: number, aprovador: string): Observable<ApiResponse<ArticleApiDataResponse>> {
    const payload = {
      status: status, // 1=Open, 2=UnderReview, 3=Approved, 4=Rejected
      aprovador: aprovador
    };
    return this.http.patch<ApiResponse<ArticleApiDataResponse>>(`${this.baseUrl}/articles/${id}/approve`, payload);
  }

  // Article Categories
  getArticleCategories(params?: any): Observable<ApiResponse<ArticleCategoryListApiDataResponse>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
          httpParams = httpParams.set(key, params[key]);
        }
      });
    }

    // Adicionar timestamp para evitar cache
    httpParams = httpParams.set('_t', Date.now().toString());

    return this.http.get<ApiResponse<ArticleCategoryListApiDataResponse>>(`${this.baseUrl}/article-categories`, { params: httpParams });
  }

  getArticleCategoryById(id: string): Observable<ApiResponse<ArticleCategoryApiDataResponse>> {
    return this.http.get<ApiResponse<ArticleCategoryApiDataResponse>>(`${this.baseUrl}/article-categories/${id}`);
  }

  createArticleCategory(category: AddArticleCategoryRequest): Observable<ApiResponse<ArticleCategoryApiDataResponse>> {
    return this.http.post<ApiResponse<ArticleCategoryApiDataResponse>>(`${this.baseUrl}/article-categories`, category);
  }

  updateArticleCategory(id: string, category: ChangeArticleCategoryRequest): Observable<ApiResponse<ArticleCategoryApiDataResponse>> {
    return this.http.put<ApiResponse<ArticleCategoryApiDataResponse>>(`${this.baseUrl}/article-categories/${id}`, category);
  }

  deleteArticleCategory(id: string): Observable<ApiResponse<any>> {
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/article-categories/${id}`);
  }

  toggleArticleCategoryStatus(id: string, active: boolean): Observable<ApiResponse<ArticleCategoryApiDataResponse>> {
    return this.http.patch<ApiResponse<ArticleCategoryApiDataResponse>>(`${this.baseUrl}/article-categories/${id}/active`, active);
  }

  // Authors
  getAuthors(): Observable<Author[]> {
    return this.http.get<Author[]>(`${this.baseUrl}/authors`);
  }

  // Social Media Types
  getSocialMediaTypes(): Observable<SocialMediaType[]> {
    return this.http.get<SocialMediaType[]>(`${this.baseUrl}/social-media-types`);
  }
}

