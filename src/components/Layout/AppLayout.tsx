import React, { Suspense } from 'react';
import AdminHeader from './AdminHeader';
import ClientHeader from './ClientHeader';
import Footer from './Footer';
import CustomAlert from '../UI/CustomAlert';
import LoadingScreen from '../UI/LoadingScreen';
import { useAlert } from '../../hooks/useAlert';
import { useAuth } from '../../contexts/AuthContext';

interface AppLayoutProps {
  children: React.ReactNode;
  loadingMessage?: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ children, loadingMessage = "Loading..." }) => {
  const { alertState, hideAlert } = useAlert();
  const { profile } = useAuth();

  const HeaderComponent = profile?.role === 'admin' ? AdminHeader : ClientHeader;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 flex flex-col">
      <HeaderComponent />
      <main className="flex-1">
        <Suspense fallback={<LoadingScreen message={loadingMessage} />}>
          {children}
        </Suspense>
      </main>
      <Footer />
      <CustomAlert
        isOpen={alertState.isOpen}
        onClose={hideAlert}
        type={alertState.type}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        onConfirm={alertState.onConfirm}
        onCancel={alertState.onCancel}
      />
    </div>
  );
};

export default AppLayout;
