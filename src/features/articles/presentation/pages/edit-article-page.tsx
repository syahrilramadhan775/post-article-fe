import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FilePenLine } from 'lucide-react';
import { useApplicationServices } from '../../../../app/services-context';
import type { ArticleDTO, ArticleStatus } from '../../domain/article';
import { ArticleForm, type ArticleFormValues } from '../components/article-form';
import { ErrorState, LoadingState } from '../components/feedback-state';
import { PageHeading } from '../components/page-heading';

export function EditArticlePage() {
  const { Articles: ArticleService } = useApplicationServices();
  const { articleId: ArticleIdParameter } = useParams();
  const Navigate = useNavigate();
  const ArticleId = Number(ArticleIdParameter);
  const [Article, SetArticle] = useState<ArticleDTO | null>(null);
  const [IsLoading, SetIsLoading] = useState(true);
  const [IsSubmitting, SetIsSubmitting] = useState(false);
  const [LoadError, SetLoadError] = useState('');
  const [SubmitError, SetSubmitError] = useState('');

  const LoadArticle = useCallback(async () => {
    if (!Number.isInteger(ArticleId) || ArticleId <= 0) {
      SetLoadError('Article ID is invalid.');
      SetIsLoading(false);
      return;
    }
    SetIsLoading(true);
    SetLoadError('');
    try {
      const ArticleDetail = await ArticleService.getArticle(ArticleId);
      SetArticle(ArticleDetail);
    } catch (LoadErrorValue) {
      SetLoadError(LoadErrorValue instanceof Error ? LoadErrorValue.message : 'Could not load this article.');
    } finally {
      SetIsLoading(false);
    }
  }, [ArticleId, ArticleService]);

  useEffect(() => { void LoadArticle(); }, [LoadArticle]);

  async function handleUpdateArticle(ArticleStatusValue: ArticleStatus, ArticleFields: ArticleFormValues) {
    SetIsSubmitting(true);
    SetSubmitError('');
    try {
      await ArticleService.updateArticle(ArticleId, { ...ArticleFields, status: ArticleStatusValue });
      Navigate('/all-posts', { state: { message: ArticleStatusValue === 'publish' ? 'Your changes have been published.' : 'Your draft has been saved.' } });
    } catch (UpdateError) {
      SetSubmitError(UpdateError instanceof Error ? UpdateError.message : 'Could not update this article.');
    } finally {
      SetIsSubmitting(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="REFINE YOUR STORY" title="Edit article" description="Make the changes you need, then publish or save your progress." action={<Link to="/all-posts" className="button button-quiet"><ArrowLeft size={15} /> Back to posts</Link>} />
      {IsLoading ? <LoadingState label="Opening your article..." /> : LoadError ? <ErrorState message={LoadError} onRetry={() => void LoadArticle()} /> : Article ? (
        <>
          <div className="editor-intro"><div className="editor-intro-icon"><FilePenLine size={17} /></div><span>Editing <i>/</i> {Article.title}</span><span className="editor-intro-badge">#{Article.id}</span></div>
          <ArticleForm
            key={Article.id}
            initialValues={{ title: Article.title, content: Article.content, category: Article.category }}
            isSubmitting={IsSubmitting}
            submitError={SubmitError}
            onSubmit={handleUpdateArticle}
            onCancel={() => Navigate('/all-posts')}
          />
        </>
      ) : null}
    </>
  );
}
