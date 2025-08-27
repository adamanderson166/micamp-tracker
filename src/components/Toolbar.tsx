import React, { useState } from 'react';
import { FilterOptions, Owner, PartnerStatus, Source } from '../types';
import { Plus, Search, Download, Upload, RefreshCw, Filter, Calendar, TrendingUp, Users, MapPin, Eye } from 'lucide-react';

interface ToolbarProps {
  onAdd: () => void;
  onExport: () => void;
  onImport: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onClearData: () => void;
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  totalPartners: number;
  filteredCount: number;
}

const Toolbar: React.FC<ToolbarProps> = ({
  onAdd,
  onExport,
  onImport,
  onClearData,
  filters,
  onFiltersChange,
  totalPartners,
  filteredCount
}) => {
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const handleFilterChange = (key: keyof FilterOptions, value: string | boolean) => {
    onFiltersChange({
      ...filters,
      [key]: value
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      search: '',
      owner: '',
      status: '',
      source: '',
      onlyFollowUpsDue: false
    });
  };

  const hasActiveFilters = filters.search || filters.owner || filters.status || filters.source || filters.onlyFollowUpsDue;

  return (
    <div className="px-4 py-4 border-b border-gray-200 bg-gray-50">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        {/* Search and Basic Filters */}
        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 flex-1">
          {/* Search */}
          <div className="relative flex-1 max-w-lg">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search partners, contacts, notes, tags..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>

          {/* Owner Filter */}
          <select
            value={filters.owner}
            onChange={(e) => handleFilterChange('owner', e.target.value)}
            className="block w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">All Owners</option>
            {(['Adam', 'Micah', 'Mandi', 'Dante', 'Britt', 'Steph'] as Owner[]).map(owner => (
              <option key={owner} value={owner}>{owner}</option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="block w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">All Statuses</option>
            {(['Prospecting', 'Active', 'Training', 'Signed', 'Dormant', 'High Risk', 'Visiting', 'On Hold'] as PartnerStatus[]).map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          {/* Source Filter */}
          <select
            value={filters.source}
            onChange={(e) => handleFilterChange('source', e.target.value)}
            className="block w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
          >
            <option value="">All Sources</option>
            {(['MICAMP', 'SELF SOURCE', 'Referral', 'Unknown'] as Source[]).map(source => (
              <option key={source} value={source}>{source}</option>
            ))}
          </select>

          {/* Follow-up Due Filter */}
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={filters.onlyFollowUpsDue}
              onChange={(e) => handleFilterChange('onlyFollowUpsDue', e.target.checked)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">Follow-ups due</span>
          </label>

          {/* Advanced Filters Toggle */}
          <button
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md border ${
              showAdvancedFilters 
                ? 'border-blue-300 text-blue-700 bg-blue-50' 
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
          >
            <Filter className="h-4 w-4 mr-2" />
            Advanced
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={onAdd}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Partner
          </button>

          <button
            onClick={() => setShowQuickActions(!showQuickActions)}
            className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md border ${
              showQuickActions 
                ? 'border-green-300 text-green-700 bg-green-50' 
                : 'border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
            } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500`}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Quick Actions
          </button>

          <button
            onClick={onExport}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>

          <label className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 cursor-pointer">
            <Upload className="h-4 w-4 mr-2" />
            Import
            <input
              type="file"
              accept=".csv"
              onChange={onImport}
              className="hidden"
            />
          </label>

          <button
            onClick={onClearData}
            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Reset
          </button>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showAdvancedFilters && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="h-4 w-4 inline mr-2" />
                Date Range
              </label>
              <div className="flex space-x-2">
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="From"
                />
                <input
                  type="date"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                  placeholder="To"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <TrendingUp className="h-4 w-4 inline mr-2" />
                Probability Range
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Min %"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="Max %"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="h-4 w-4 inline mr-2" />
                Location
              </label>
              <input
                type="text"
                placeholder="Enter location"
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-gray-600">
                Active filters: {Object.values(filters).filter(Boolean).length}
              </span>
              <button
                onClick={clearAllFilters}
                className="text-sm text-red-600 hover:text-red-800 font-medium"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions Panel */}
      {showQuickActions && (
        <div className="mt-4 p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <button className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-300 transition-colors">
              <Users className="h-6 w-6 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">View Team</span>
              <span className="text-xs text-gray-500">By owner</span>
            </button>
            
            <button className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-green-300 transition-colors">
              <Calendar className="h-6 w-6 text-green-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">Today's Tasks</span>
              <span className="text-xs text-gray-500">Follow-ups</span>
            </button>
            
            <button className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-purple-300 transition-colors">
              <TrendingUp className="h-6 w-6 text-purple-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">High Value</span>
              <span className="text-xs text-gray-500">80%+ probability</span>
            </button>
            
            <button className="flex flex-col items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-orange-300 transition-colors">
              <Eye className="h-6 w-6 text-orange-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">Risk Alert</span>
              <span className="text-xs text-gray-500">High risk partners</span>
            </button>
          </div>
        </div>
      )}

      {/* Results Count and Filter Summary */}
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Showing <span className="font-medium text-gray-900">{filteredCount}</span> of{' '}
          <span className="font-medium text-gray-900">{totalPartners}</span> partners
          {hasActiveFilters && (
            <span className="ml-2 text-blue-600">
              (filtered)
            </span>
          )}
        </div>
        
        {hasActiveFilters && (
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <span>Filters:</span>
            {filters.search && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: "{filters.search}"
              </span>
            )}
            {filters.owner && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Owner: {filters.owner}
              </span>
            )}
            {filters.status && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Status: {filters.status}
              </span>
            )}
            {filters.source && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                Source: {filters.source}
              </span>
            )}
            {filters.onlyFollowUpsDue && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                Follow-ups Due
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Toolbar;
