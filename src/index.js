import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { parseLoadingMetadata } from './components/loadingMetadata';
import { prefetchBettingData } from './services/googleSheetService';

// Start the sheet download now, in parallel with the lazy dashboard chunks; the dashboard's
// first load takes this request over instead of starting its own.
prefetchBettingData(parseLoadingMetadata(window.location.search).dataSource);

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
    <React.StrictMode>
        <App />
    </React.StrictMode>
);
