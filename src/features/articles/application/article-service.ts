import type { ArticleApi } from '../data/article-api';
import type {
  ArticleDTO,
  ArticleStatus,
  CreateArticleDTO,
  UpdateArticleDTO,
} from '../domain/article';

const ArticlePageSize = 100;

export class ArticleService {
  constructor(private readonly ArticleApi: ArticleApi) {}

  async getAllArticles(): Promise<ArticleDTO[]> {
    const FirstPage = await this.ArticleApi.listArticles(ArticlePageSize, 0);
    const AllArticles = [...FirstPage.data];
    const RemainingOffsets: number[] = [];

    for (let CurrentOffset = ArticlePageSize; CurrentOffset < FirstPage.pagination.total; CurrentOffset += ArticlePageSize) {
      RemainingOffsets.push(CurrentOffset);
    }

    const RemainingPages = await Promise.all(
      RemainingOffsets.map((CurrentOffset) => this.ArticleApi.listArticles(ArticlePageSize, CurrentOffset)),
    );

    RemainingPages.forEach((ArticlePage) => AllArticles.push(...ArticlePage.data));
    return AllArticles;
  }

  getArticle(ArticleId: number): Promise<ArticleDTO> {
    return this.ArticleApi.getArticle(ArticleId);
  }

  createArticle(Article: CreateArticleDTO): Promise<ArticleDTO> {
    return this.ArticleApi.createArticle(Article);
  }

  updateArticle(ArticleId: number, Article: UpdateArticleDTO): Promise<void> {
    return this.ArticleApi.updateArticle(ArticleId, Article);
  }

  updateArticleStatus(ArticleId: number, Status: ArticleStatus): Promise<void> {
    return this.ArticleApi.updateArticleStatus(ArticleId, { status: Status });
  }

  deleteArticle(ArticleId: number): Promise<void> {
    return this.ArticleApi.deleteArticle(ArticleId);
  }
}
