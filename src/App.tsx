import React from 'react';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ClientPortal } from './components/client/ClientPortal';
import { Navbar } from './components/Navbar';
import { CateringProvider, useCatering } from './context/CateringContext';

const AppContent: React.FC = () => {
  const { role } = useCatering();

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1B18]">
      <Navbar onNavigateSection={handleScrollTo} />
      {role === 'client' ? (
        <ClientPortal onScrollTo={handleScrollTo} />
      ) : (
        <AdminDashboard />
      )}
    </div>
  );
};

export function App() {
  return (
    <CateringProvider>
      <AppContent />
    </CateringProvider>
  );
}

export default App;
