import React, { ReactNode } from 'react';
import { Users, BarChart3, AlertTriangle, Home, LogOut } from 'lucide-react';
import { useCRM } from '../context/CRMContext';

interface LayoutProps {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  const { logout, getTotalSales } = useCRM();
  
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'disputes', label: 'Disputes', icon: AlertTriangle },
  ];

  const totalSales = getTotalSales();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 min-h-screen bg-black/50 backdrop-blur-md border-r border-purple-500/20">
          <div className="p-6">
            <div className="flex items-center space-x-2 mb-8">
              <BarChart3 className="h-8 w-8 text-purple-400" />
              <h1 className="text-xl font-bold text-white">Sales CRM</h1>
            </div>
            
            {/* Total Sales Display */}
            <div className="bg-purple-600/20 border border-purple-500/30 rounded-lg p-4 mb-6">
              <p className="text-gray-300 text-sm">Total Sales</p>
              <p className="text-2xl font-bold text-green-400">${totalSales.toLocaleString()}</p>
            </div>
            
            <nav className="space-y-2">
              {navItems.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => onTabChange(id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    activeTab === id
                      ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/25'
                      : 'text-gray-300 hover:bg-purple-600/20 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </nav>
            
            <div className="mt-auto pt-6">
              <button
                onClick={logout}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-600/20 hover:text-red-400 transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-screen">
          <div className="p-8">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};