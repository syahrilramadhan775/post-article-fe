import { useState } from 'react';
import { ArrowLeft, Check, FileText, Save } from 'lucide-react';
import { ArticleStatuses, type ArticleStatus, type CreateArticleDTO } from '../../domain/article';

export type ArticleFormValues = Omit<CreateArticleDTO, 'status'>;

const EmptyArticleForm: ArticleFormValues = { title: '', content: '', category: '' };

function validateArticleForm(ArticleFields: ArticleFormValues): string {
  const TitleLength = ArticleFields.title.trim().length;
  const ContentLength = ArticleFields.content.trim().length;
  const CategoryLength = ArticleFields.category.trim().length;

  if (TitleLength < 20 || TitleLength > 200) return 'Title must contain 20 to 200 characters.';
  if (ContentLength < 200) return 'Content must contain at least 200 characters.';
  if (CategoryLength < 3 || CategoryLength > 100) return 'Category must contain 3 to 100 characters.';
  return '';
}

export function ArticleForm({
  initialValues: InitialValues = EmptyArticleForm,
  isSubmitting: IsSubmitting,
  submitError: SubmitError,
  onSubmit: OnSubmit,
  onCancel: OnCancel,
}: {
  initialValues?: ArticleFormValues;
  isSubmitting: boolean;
  submitError: string;
  onSubmit: (Status: ArticleStatus, Values: ArticleFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const [ArticleFields, SetArticleFields] = useState<ArticleFormValues>(InitialValues);
  const [ValidationMessage, SetValidationMessage] = useState('');

  function handleFieldChange(FieldName: keyof ArticleFormValues, FieldValue: string) {
    SetArticleFields((CurrentFields) => ({ ...CurrentFields, [FieldName]: FieldValue }));
    SetValidationMessage('');
  }

  async function handleStatusSubmit(ArticleStatusValue: ArticleStatus) {
    const ValidationError = validateArticleForm(ArticleFields);
    if (ValidationError) {
      SetValidationMessage(ValidationError);
      return;
    }
    await OnSubmit(ArticleStatusValue, ArticleFields);
  }

  return (
    <div className="editor-layout">
      <section className="content-card editor-card">
        <div className="editor-card-heading">
          <div className="editor-card-icon"><FileText size={17} /></div>
          <div><strong>Article details</strong><span>Give your story a clear title and a thoughtful body.</span></div>
        </div>

        <div className="form-field">
          <div className="field-label-row"><label htmlFor="article-title">Title <span className="required-mark">*</span></label><span className="field-counter">{ArticleFields.title.length}/200</span></div>
          <input id="article-title" className="text-input title-input" value={ArticleFields.title} maxLength={200} onChange={(Event) => handleFieldChange('title', Event.target.value)} placeholder="A title that makes people curious..." />
          <span className="field-hint">20–200 characters. Make it clear, specific, and memorable.</span>
        </div>

        <div className="form-field">
          <div className="field-label-row"><label htmlFor="article-category">Category <span className="required-mark">*</span></label><span className="field-counter">{ArticleFields.category.length}/100</span></div>
          <input id="article-category" className="text-input" value={ArticleFields.category} maxLength={100} onChange={(Event) => handleFieldChange('category', Event.target.value)} placeholder="e.g. Design, Technology, Culture" />
          <span className="field-hint">A short label that helps readers find your story.</span>
        </div>

        <div className="form-field content-field">
          <div className="field-label-row"><label htmlFor="article-content">Content <span className="required-mark">*</span></label><span className={`field-counter ${ArticleFields.content.trim().length < 200 ? 'counter-warning' : 'counter-valid'}`}>{ArticleFields.content.trim().length} characters</span></div>
          <textarea id="article-content" className="text-input content-input" value={ArticleFields.content} onChange={(Event) => handleFieldChange('content', Event.target.value)} placeholder="Start with an idea. Give it room to grow..." rows={14} />
          <span className="field-hint">At least 200 characters. Separate paragraphs with a blank line to make your article easier to read.</span>
        </div>

        {(ValidationMessage || SubmitError) && <div className="form-error-message">{ValidationMessage || SubmitError}</div>}

        <div className="form-actions">
          <button type="button" className="button button-quiet" onClick={OnCancel} disabled={IsSubmitting}><ArrowLeft size={15} /> Cancel</button>
          <div className="form-primary-actions">
            <button type="button" className="button button-secondary" onClick={() => void handleStatusSubmit(ArticleStatuses.Draft)} disabled={IsSubmitting}><Save size={15} /> Draft</button>
            <button type="button" className="button button-primary" onClick={() => void handleStatusSubmit(ArticleStatuses.Publish)} disabled={IsSubmitting}>{IsSubmitting ? <span className="button-spinner" /> : <Check size={15} />} Publish</button>
          </div>
        </div>
      </section>

      <aside className="editor-aside">
        <div className="aside-card">
          <div className="aside-card-icon"><span>✳</span></div>
          <strong>Write with intention.</strong>
          <p>One good idea, expressed clearly, can make someone's day a little better.</p>
          <div className="aside-divider" />
          <div className="writing-guideline"><span>01</span><p>Give your article a focused title.</p></div>
          <div className="writing-guideline"><span>02</span><p>Use paragraphs to create a natural rhythm.</p></div>
          <div className="writing-guideline"><span>03</span><p>Choose a category your readers understand.</p></div>
        </div>
        <div className="aside-caption"><span className="caption-dot" /> Your work is saved when you publish or save a draft.</div>
      </aside>
    </div>
  );
}
