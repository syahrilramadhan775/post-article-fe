import { FetchHttpClient } from '../core/http/http-client';
import { ArticleHttpApi } from '../features/articles/data/article-api';
import { ArticleService } from '../features/articles/application/article-service';

const HttpClient = new FetchHttpClient();
const ArticleApi = new ArticleHttpApi(HttpClient);

export const ApplicationServices = {
  Articles: new ArticleService(ArticleApi),
};

export type ApplicationServicesType = typeof ApplicationServices;
