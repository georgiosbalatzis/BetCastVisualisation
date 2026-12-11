import React from 'react';
import { EMBED_PARAM } from '../embed';

// The compact shell of an article embed (?embed=1&presentation=article), shared by the loading
// fallback, the dashboard and the error boundary so all of them look the same.

/** This page's URL without the embed-only parameters: the full BetCast view of the same selection. */
export const fullAppHref = () => {
  const url = new URL(window.location.href);
  [EMBED_PARAM, 'presentation', 'theme'].forEach((key) => url.searchParams.delete(key));
  return `${url.pathname}${url.search}`;
};

export const ArticleHeader = ({ title, scope }) => (
  <header className="article-presentation__header">
    <p className="article-presentation__brand">BETCAST <span aria-hidden="true">·</span> F1 STORIES</p>
    <h1>{title}</h1>
    {scope && <p className="article-presentation__scope">{scope}</p>}
  </header>
);

export const ArticleLoading = ({ title, scope, href, focusRef }) => (
  <main ref={focusRef} tabIndex={focusRef ? -1 : undefined} className="main-content main-content--article-presentation" aria-busy="true">
    <ArticleHeader title={title} scope={scope} />
    <p role="status" className="state-copy">Φόρτωση στοιχημάτων…</p>
    <div className="skeleton skeleton-chart" />
    <footer className="article-presentation__footer"><a href={href} target="_blank" rel="noopener noreferrer">Άνοιγμα BetCast ↗</a></footer>
  </main>
);
