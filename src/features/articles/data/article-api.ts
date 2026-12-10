import type { HttpClient } from '../../../core/http/http-client';
import type {
  ArticleDTO,
  ArticleListResponseDTO,
  ArticleResponseDTO,
  CreateArticleDTO,
  UpdateArticleDTO,
  UpdateArticleStatusDTO,
} from '../domain/article';

export interface ArticleApi {
  listArticles(Limit: number, Offset: number): Promise<ArticleListResponseDTO>;
  getArticle(ArticleId: number): Promise<ArticleDTO>;
  createArticle(Article: CreateArticleDTO): Promise<ArticleDTO>;
  updateArticle(ArticleId: number, Article: UpdateArticleDTO): Promise<void>;
  updateArticleStatus(ArticleId: number, ArticleStatus: UpdateArticleStatusDTO): Promise<void>;
  deleteArticle(ArticleId: number): Promise<void>;
}

export class ArticleHttpApi implements ArticleApi {
  constructor(private readonly HttpClient: HttpClient) {}

  async listArticles(Limit: number, Offset: number): Promise<ArticleListResponseDTO> {
    return this.HttpClient.request<ArticleListResponseDTO>(`/api/articles?limit=${Limit}&offset=${Offset}`);
  }

  async getArticle(ArticleId: number): Promise<ArticleDTO> {
    const ArticleResponse = await this.HttpClient.request<ArticleResponseDTO>(`/api/articles/${ArticleId}`);
    return ArticleResponse.data;
  }

  async createArticle(Article: CreateArticleDTO): Promise<ArticleDTO> {
    const ArticleResponse = await this.HttpClient.request<ArticleResponseDTO>('/api/articles', {
      method: 'POST',
      body: Article,
    });
    return ArticleResponse.data;
  }

  async updateArticle(ArticleId: number, Article: UpdateArticleDTO): Promise<void> {
    await this.HttpClient.request<{ message: string }>(`/api/articles/${ArticleId}`, {
      method: 'PUT',
      body: Article,
    });
  }

  async updateArticleStatus(ArticleId: number, ArticleStatus: UpdateArticleStatusDTO): Promise<void> {
    await this.HttpClient.request<{ message: string }>(`/api/articles/${ArticleId}/status`, {
      method: 'PATCH',
      body: ArticleStatus,
    });
  }

  async deleteArticle(ArticleId: number): Promise<void> {
    await this.HttpClient.request<{ message: string }>(`/api/articles/${ArticleId}`, {
      method: 'DELETE',
    });
  }
}
