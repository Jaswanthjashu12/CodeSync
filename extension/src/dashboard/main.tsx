import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { TabErrorBoundary } from '../components/ui/ErrorBoundary';
import '../styles/index.css';
import { DashboardApp } from './DashboardApp';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <TabErrorBoundary resetKey="dashboard-root">
      <DashboardApp />
    </TabErrorBoundary>
  </StrictMode>
);
