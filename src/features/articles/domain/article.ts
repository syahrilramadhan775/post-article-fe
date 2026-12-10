export const ArticleStatuses = {
  Publish: 'publish',
  Draft: 'draft',
  Thrash: 'thrash',
} as const;

export type ArticleStatus = (typeof ArticleStatuses)[keyof typeof ArticleStatuses];

export interface ArticleDTO {
  id: number;
  title: string;
  content: string;
  category: string;
  status: ArticleStatus;
  created_date: string;
  updated_date: string;
}

export interface CreateArticleDTO {
  title: string;
  content: string;
  category: string;
  status: ArticleStatus;
}

export interface UpdateArticleDTO extends CreateArticleDTO {}

export interface UpdateArticleStatusDTO {
  status: ArticleStatus;
}

export interface ArticlePaginationDTO {
  limit: number;
  offset: number;
  total: number;
}

export interface ArticleListResponseDTO {
  data: ArticleDTO[];
  pagination: ArticlePaginationDTO;
}

export interface ArticleResponseDTO {
  data: ArticleDTO;
}

export interface ApiErrorDTO {
  error?: {
    message?: string;
  };
  message?: string;
}

