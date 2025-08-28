import React from 'react';
import { Users, Bug, ChevronRight } from 'lucide-react';

interface SidebarProps {
  activeTab: 'partners' | 'bugs';
  onTabChange: (tab: 'partners' | 'bugs') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-6">
        <h1 className="text-xl font-bold text-gray-900 mb-6">MiCamp Tools</h1>
        
        <nav className="space-y-2">
          <button
            onClick={() => onTabChange('partners')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'partners'
                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <Users className="h-5 w-5 mr-3" />
              <span className="font-medium">Partner Tracker</span>
            </div>
            {activeTab === 'partners' && <ChevronRight className="h-4 w-4" />}
          </button>
          
          <button
            onClick={() => onTabChange('bugs')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'bugs'
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <Bug className="h-5 w-5 mr-3" />
              <span className="font-medium">Bug Tracker</span>
            </div>
            {activeTab === 'bugs' && <ChevronRight className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
