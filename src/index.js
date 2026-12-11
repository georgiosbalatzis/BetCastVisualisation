import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './App.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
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

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();