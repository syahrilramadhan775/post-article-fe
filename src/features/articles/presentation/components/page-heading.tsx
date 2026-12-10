import type { ReactNode } from 'react';

export function PageHeading({ eyebrow: Eyebrow, title: Title, description: Description, action: Action }: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{Eyebrow}</div>
        <h1>{Title}</h1>
        <p>{Description}</p>
      </div>
      {Action && <div className="page-heading-action">{Action}</div>}
    </div>
  );
}
