import { VIZ_OPTIONS, articleScope, parseLoadingMetadata } from './components/loadingMetadata';
import LoadingDashboard from './components/LoadingDashboard';
import { ArticleLoading, fullAppHref } from './components/ArticlePresentation';
import { EMBED_PARAM, isEmbedParamOn } from './embed';
import React, { Suspense, lazy } from 'react';
import './App.css';
import { ThemeProvider } from './context/ThemeContext';
import SiteMasthead from './components/SiteMasthead';
import SponsorStrip from './components/SponsorStrip';
import SiteFooter from './components/SiteFooter';
import ErrorBoundary from './components/ErrorBoundary';
import EmbedFrameBridge from './components/EmbedFrameBridge';

const lazyWithRetry = (importer, key) => lazy(async () => {
  try {
    const module = await importer();
    try { sessionStorage.removeItem(key); } catch {}
    return module;
  } catch (error) {
    console.error(`Failed to load lazy chunk: ${key}`, error);
    try {
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      sessionStorage.removeItem(key);
    } catch {}
    throw error;
  }
});

const BettingVisualizations = lazyWithRetry(() => import('./components/BetCast'), 'betcast_chunk_retry');

const getEmbedMode = () => {
  if (typeof window === 'undefined') return false;
  const embedValue = new URLSearchParams(window.location.search).get(EMBED_PARAM);
  if (embedValue != null) return isEmbedParamOn(embedValue);
  return window.self !== window.top;
};

const getArticlePresentation = () => {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return isEmbedParamOn(params.get(EMBED_PARAM)) && params.get('presentation') === 'article';
};

function AppContent({ embedded, articlePresentation }) {
  return (
    <div className={`App${embedded ? ' App--embedded' : ''}`}>
      {!embedded && <SiteMasthead />}
      <EmbedFrameBridge embedded={embedded}>
        <ErrorBoundary articlePresentation={articlePresentation}>
          <Suspense fallback={<VisualizationFallback embedded={embedded} articlePresentation={articlePresentation} />}>
            <BettingVisualizations embedded={embedded} articlePresentation={articlePresentation} />
          </Suspense>
        </ErrorBoundary>
      </EmbedFrameBridge>
      {!embedded && <>
        <SponsorStrip />
        <SiteFooter />
      </>}
    </div>
  );
}

function VisualizationFallback({ embedded, articlePresentation }) {
  const metadata = parseLoadingMetadata(typeof window === 'undefined' ? '' : window.location.search);
  if (articlePresentation) {
    const title = VIZ_OPTIONS.find((option) => option.id === metadata.selectedViz).name;
    return <ArticleLoading title={title} scope={articleScope(metadata)} href={fullAppHref()} />;
  }
  return <LoadingDashboard embedded={embedded} {...metadata} />;
}

function App() {
  const embedded = getEmbedMode();
  const articlePresentation = embedded && getArticlePresentation();
  return (<ThemeProvider><AppContent embedded={embedded} articlePresentation={articlePresentation} /></ThemeProvider>);
}

export default App;
