import React from 'react';
import { Users, Bug, ChevronRight, CheckSquare, Target, TrendingUp, BarChart3 } from 'lucide-react';

interface SidebarProps {
  activeTab: 'partners' | 'bugs' | 'tasks' | 'objectives' | 'pipeline' | 'analytics';
  onTabChange: (tab: 'partners' | 'bugs' | 'tasks' | 'objectives' | 'pipeline' | 'analytics') => void;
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

          <button
            onClick={() => onTabChange('pipeline')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'pipeline'
                ? 'bg-orange-50 text-orange-700 border border-orange-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-3" />
              <span className="font-medium">Sales Pipeline</span>
            </div>
            {activeTab === 'pipeline' && <ChevronRight className="h-4 w-4" />}
          </button>

          <button
            onClick={() => onTabChange('analytics')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'analytics'
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <BarChart3 className="h-5 w-5 mr-3" />
              <span className="font-medium">Analytics</span>
            </div>
            {activeTab === 'analytics' && <ChevronRight className="h-4 w-4" />}
          </button>

          <button
            onClick={() => onTabChange('tasks')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'tasks'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <CheckSquare className="h-5 w-5 mr-3" />
              <span className="font-medium">Task Board</span>
            </div>
            {activeTab === 'tasks' && <ChevronRight className="h-4 w-4" />}
          </button>

          <button
            onClick={() => onTabChange('objectives')}
            className={`w-full flex items-center justify-between px-4 py-3 text-left rounded-lg transition-colors ${
              activeTab === 'objectives'
                ? 'bg-purple-50 text-purple-700 border border-purple-200'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center">
              <Target className="h-5 w-5 mr-3" />
              <span className="font-medium">Objectives</span>
            </div>
            {activeTab === 'objectives' && <ChevronRight className="h-4 w-4" />}
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;

