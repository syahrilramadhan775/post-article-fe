import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FilePlus2 } from 'lucide-react';
import { useApplicationServices } from '../../../../app/services-context';
import type { ArticleStatus, CreateArticleDTO } from '../../domain/article';
import { ArticleForm, type ArticleFormValues } from '../components/article-form';
import { PageHeading } from '../components/page-heading';

export function AddArticlePage() {
  const { Articles: ArticleService } = useApplicationServices();
  const Navigate = useNavigate();
  const [IsSubmitting, SetIsSubmitting] = useState(false);
  const [SubmitError, SetSubmitError] = useState('');

  async function handleCreateArticle(ArticleStatusValue: ArticleStatus, ArticleFields: ArticleFormValues) {
    SetIsSubmitting(true);
    SetSubmitError('');
    const NewArticle: CreateArticleDTO = { ...ArticleFields, status: ArticleStatusValue };
    try {
      await ArticleService.createArticle(NewArticle);
      Navigate('/all-posts', { state: { message: ArticleStatusValue === 'publish' ? 'Your article is now published.' : 'Your draft has been saved.' } });
    } catch (CreateError) {
      SetSubmitError(CreateError instanceof Error ? CreateError.message : 'Could not create this article.');
    } finally {
      SetIsSubmitting(false);
    }
  }

  return (
    <>
      <PageHeading eyebrow="NEW STORY" title="Add new article" description="Put your thoughts into words. You can publish now or keep a draft for later." />
      <div className="editor-intro"><div className="editor-intro-icon"><FilePlus2 size={17} /></div><span>New article <i>/</i> Untitled</span><span className="editor-intro-badge">Unsaved</span></div>
      <ArticleForm isSubmitting={IsSubmitting} submitError={SubmitError} onSubmit={handleCreateArticle} onCancel={() => Navigate('/all-posts')} />
    </>
  );
}
