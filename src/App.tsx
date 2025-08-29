import React, { useState } from 'react';
import { CRMProvider, useCRM } from './context/CRMContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { EmployeeList } from './components/EmployeeList';
import { DisputePage } from './components/DisputePage';
import { LoginPage } from './components/LoginPage';

const AppContent: React.FC = () => {
  const { user } = useCRM();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!user?.isLoggedIn) {
    return <LoginPage />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <EmployeeList />;
      case 'disputes':
        return <DisputePage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

function App() {
  return (
    <CRMProvider>
      <AppContent />
    </CRMProvider>
  );
}

export default App;