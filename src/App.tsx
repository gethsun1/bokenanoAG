import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import DemoLandingPage from './components/Auth/DemoLandingPage';
import PasswordResetPage from './components/Auth/PasswordResetPage';
import AppLayout from './components/Layout/AppLayout';
import LoadingScreen from './components/UI/LoadingScreen';

// Lazy load components for better performance
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const AdminReports = React.lazy(() => import('./pages/AdminReports'));
const AdminClients = React.lazy(() => import('./pages/AdminClients'));
const ClientReports = React.lazy(() => import('./pages/ClientReports'));
const ClientSettings = React.lazy(() => import('./pages/ClientSettings'));
const ProjectDetailPage = React.lazy(() => import('./pages/ProjectDetailPage'));
const ReportCreationPage = React.lazy(() => import('./pages/ReportCreationPage'));
const AdminSettings = React.lazy(() => import('./pages/AdminSettings'));
const ClientDashboard = React.lazy(() => import('./pages/ClientDashboard'));
const SiteInfoForm = React.lazy(() => import('./pages/SiteInfoForm'));
const InvoiceGenerator = React.lazy(() => import('./pages/InvoiceGenerator'));
const ClientInvoices = React.lazy(() => import('./pages/ClientInvoices'));
const ReportViewer = React.lazy(() => import('./pages/ReportViewer'));
const AIAssistant = React.lazy(() => import('./components/AI/AIAssistant'));
const TourComponent = React.lazy(() => import('./components/Tour/TourComponent'));

const App: React.FC = () => {
  const { user, profile, isLoading } = useAuth();

  // Show loading while checking if onboarding is needed
  if (isLoading) {
    return (
      <LoadingScreen
        message="Initializing platform..."
        showProgress={true}
        user={user}
        profile={profile}
      />
    );
  }

  return (
    <>
      <TourComponent />
      <Routes>
        {/* Password Reset Route - accessible without authentication */}
        <Route path="/reset-password" element={<PasswordResetPage />} />

        {!user ? (
          <Route path="*" element={<DemoLandingPage />} />
        ) : profile?.role === 'admin' ? (
        // Admin Routes
        <>
          <Route path="/" element={
            <AppLayout loadingMessage="Loading dashboard...">
              <AdminDashboard />
            </AppLayout>
          } />
          <Route path="/reports" element={
            <AppLayout loadingMessage="Loading reports...">
              <AdminReports />
            </AppLayout>
          } />
          <Route path="/clients" element={
            <AppLayout loadingMessage="Loading clients...">
              <AdminClients />
            </AppLayout>
          } />
          <Route path="/settings" element={
            <AppLayout loadingMessage="Loading settings...">
              <AdminSettings />
            </AppLayout>
          } />
          <Route path="/invoices" element={
            <AppLayout loadingMessage="Loading invoices...">
              <InvoiceGenerator />
            </AppLayout>
          } />
          <Route path="/project/:id" element={
            <AppLayout loadingMessage="Loading project...">
              <ProjectDetailPage />
            </AppLayout>
          } />
          <Route path="/project/:projectId/report/:reportId" element={
            <AppLayout loadingMessage="Loading report editor...">
              <ReportCreationPage />
              <Suspense fallback={null}>
                <AIAssistant />
              </Suspense>
            </AppLayout>
          } />
          <Route path="/project/:projectId/report/new" element={
            <AppLayout loadingMessage="Creating new report...">
              <ReportCreationPage />
              <Suspense fallback={null}>
                <AIAssistant />
              </Suspense>
            </AppLayout>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      ) : (
        // Client Routes
        <>
          <Route path="/" element={
            <AppLayout loadingMessage="Loading client dashboard...">
              <ClientDashboard />
            </AppLayout>
          } />
          <Route path="/site-info" element={
            <AppLayout loadingMessage="Loading site information...">
              <SiteInfoForm />
            </AppLayout>
          } />
          <Route path="/invoices" element={
            <AppLayout loadingMessage="Loading invoices...">
              <ClientInvoices />
            </AppLayout>
          } />
          <Route path="/report-viewer" element={
            <AppLayout loadingMessage="Loading report viewer...">
              <ReportViewer />
            </AppLayout>
          } />
          <Route path="/reports" element={
            <AppLayout loadingMessage="Loading reports...">
              <ClientReports />
            </AppLayout>
          } />
          <Route path="/settings" element={
            <AppLayout loadingMessage="Loading settings...">
              <ClientSettings />
            </AppLayout>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </>
      )}
      </Routes>
    </>
  );
}

export default App;