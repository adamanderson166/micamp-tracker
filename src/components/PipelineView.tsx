import React, { useState, useMemo } from 'react';
import { PipelineLead, PipelineStage, PipelineMetrics, Owner, Source } from '../types';
import { Plus, TrendingUp, Users, DollarSign, Target, Calendar, Filter, Search } from 'lucide-react';

interface PipelineViewProps {
  leads: PipelineLead[];
  onLeadUpdate: (lead: PipelineLead) => void;
  onLeadAdd: (lead: Omit<PipelineLead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onLeadDelete: (leadId: string) => void;
}

const stageColors: Record<PipelineStage, string> = {
  'Lead': 'bg-gray-100 text-gray-800',
  'Qualified': 'bg-blue-100 text-blue-800',
  'Proposal': 'bg-yellow-100 text-yellow-800',
  'Negotiation': 'bg-orange-100 text-orange-800',
  'Closed Won': 'bg-green-100 text-green-800',
  'Closed Lost': 'bg-red-100 text-red-800'
};

const stageOrder: PipelineStage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

const ownerColors: Record<Owner, string> = {
  'Adam': 'bg-blue-500',
  'Micah': 'bg-green-500',
  'Mandi': 'bg-purple-500',
  'Dante': 'bg-orange-500',
  'Britt': 'bg-pink-500',
  'Steph': 'bg-indigo-500'
};

export default function PipelineView({ leads, onLeadUpdate, onLeadAdd, onLeadDelete }: PipelineViewProps) {
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    owner: '' as Owner | '',
    stage: '' as PipelineStage | '',
    source: '' as Source | ''
  });
  const [newLead, setNewLead] = useState({
    partnerId: '',
    stage: 'Lead' as PipelineStage,
    value: 0,
    probability: 0,
    expectedCloseDate: '',
    lastActivity: new Date().toISOString().split('T')[0], // Default to today
    nextAction: '',
    notes: '',
    owner: 'Adam' as Owner,
    tags: [] as string[],
    source: 'MICAMP' as Source,
    dealSize: 0,
    products: [] as string[]
  });

  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = !filters.search || 
        lead.notes.toLowerCase().includes(filters.search.toLowerCase()) ||
        lead.nextAction.toLowerCase().includes(filters.search.toLowerCase());
      const matchesOwner = !filters.owner || lead.owner === filters.owner;
      const matchesStage = !filters.stage || lead.stage === filters.stage;
      const matchesSource = !filters.source || lead.source === filters.source;
      
      return matchesSearch && matchesOwner && matchesStage && matchesSource;
    });
  }, [leads, filters]);

  const metrics: PipelineMetrics = useMemo(() => {
    const totalLeads = leads.length;
    const qualifiedLeads = leads.filter(lead => lead.stage !== 'Lead' && lead.stage !== 'Closed Lost').length;
    const conversionRate = totalLeads > 0 ? (qualifiedLeads / totalLeads) * 100 : 0;
    const averageDealSize = leads.length > 0 ? leads.reduce((sum, lead) => sum + lead.value, 0) / leads.length : 0;
    const totalPipelineValue = leads.reduce((sum, lead) => sum + (lead.value * lead.probability / 100), 0);
    
    const stageDistribution = stageOrder.reduce((acc, stage) => {
      acc[stage] = leads.filter(lead => lead.stage === stage).length;
      return acc;
    }, {} as Record<PipelineStage, number>);
    
    const ownerStats = leads.reduce((acc, lead) => {
      if (!acc[lead.owner]) {
        acc[lead.owner] = { deals: 0, value: 0 };
      }
      acc[lead.owner].deals += 1;
      acc[lead.owner].value += lead.value;
      return acc;
    }, {} as Record<Owner, { deals: number; value: number }>);
    
    const topPerformers = Object.entries(ownerStats)
      .map(([owner, stats]) => ({ owner: owner as Owner, ...stats }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3);

    return {
      totalLeads,
      qualifiedLeads,
      conversionRate,
      averageDealSize,
      totalPipelineValue,
      stageDistribution,
      monthlyTarget: 100000, // This could be configurable
      monthlyActual: leads.filter(lead => lead.stage === 'Closed Won').reduce((sum, lead) => sum + lead.value, 0),
      topPerformers
    };
  }, [leads]);

  const handleAddLead = () => {
    if (newLead.partnerId.trim()) {
      onLeadAdd({
        ...newLead,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setNewLead({
        partnerId: '',
        stage: 'Lead',
        value: 0,
        probability: 0,
        expectedCloseDate: '',
        lastActivity: '',
        nextAction: '',
        notes: '',
        owner: 'Adam',
        tags: [],
        source: 'MICAMP',
        dealSize: 0,
        products: []
      });
      setIsAddingLead(false);
    }
  };

  const handleStageChange = (lead: PipelineLead, newStage: PipelineStage) => {
    onLeadUpdate({
      ...lead,
      stage: newStage,
      updatedAt: new Date().toISOString()
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getLeadsByStage = (stage: PipelineStage) => {
    return filteredLeads.filter(lead => lead.stage === stage);
  };

  const getDealStatus = (lead: PipelineLead) => {
    const now = new Date();
    const createdDate = new Date(lead.createdAt);
    const expectedCloseDate = new Date(lead.expectedCloseDate);
    const lastActivityDate = new Date(lead.lastActivity);
    
    const daysInPipeline = Math.ceil((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysSinceLastActivity = Math.ceil((now.getTime() - lastActivityDate.getTime()) / (1000 * 60 * 60 * 24));
    const daysToClose = Math.ceil((expectedCloseDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    // Check if overdue
    if (expectedCloseDate < now && lead.stage !== 'Closed Won' && lead.stage !== 'Closed Lost') {
      return { status: 'overdue', color: 'bg-red-500', icon: '⚠️', text: 'Overdue' };
    }
    
    // Check if at risk (no activity in 7+ days or close to deadline)
    if (daysSinceLastActivity > 7 || (daysToClose < 7 && daysToClose > 0)) {
      return { status: 'at-risk', color: 'bg-yellow-500', icon: '⚡', text: 'At Risk' };
    }
    
    // Check if stale (no activity in 14+ days)
    if (daysSinceLastActivity > 14) {
      return { status: 'stale', color: 'bg-orange-500', icon: '⏰', text: 'Stale' };
    }
    
    // Check if very old (90+ days in pipeline)
    if (daysInPipeline > 90) {
      return { status: 'old', color: 'bg-purple-500', icon: '📅', text: 'Old Deal' };
    }
    
    // Check if recently active (activity in last 3 days)
    if (daysSinceLastActivity <= 3) {
      return { status: 'active', color: 'bg-green-500', icon: '✅', text: 'Active' };
    }
    
    // Default to up to date
    return { status: 'up-to-date', color: 'bg-blue-500', icon: '📋', text: 'Up to Date' };
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sales Pipeline</h1>
            <p className="text-gray-600 mt-1">Track leads through the sales process</p>
          </div>
          <button
            onClick={() => setIsAddingLead(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Leads</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.totalLeads}</p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pipeline Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalPipelineValue)}</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.conversionRate.toFixed(1)}%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Deal Size</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.averageDealSize)}</p>
            </div>
            <Target className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Status Legend */}
      <div className="bg-white rounded-lg p-4 shadow-sm mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Deal Status Indicators</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-xs text-gray-600">✅ Active</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span className="text-xs text-gray-600">📋 Up to Date</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-xs text-gray-600">⚡ At Risk</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
            <span className="text-xs text-gray-600">⏰ Stale</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
            <span className="text-xs text-gray-600">📅 Old Deal</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-xs text-gray-600">⚠️ Overdue</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search leads..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={filters.owner}
            onChange={(e) => setFilters({ ...filters, owner: e.target.value as Owner | '' })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Owners</option>
            <option value="Adam">Adam</option>
            <option value="Micah">Micah</option>
            <option value="Mandi">Mandi</option>
            <option value="Dante">Dante</option>
            <option value="Britt">Britt</option>
            <option value="Steph">Steph</option>
          </select>
          <select
            value={filters.stage}
            onChange={(e) => setFilters({ ...filters, stage: e.target.value as PipelineStage | '' })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Stages</option>
            {stageOrder.map(stage => (
              <option key={stage} value={stage}>{stage}</option>
            ))}
          </select>
          <select
            value={filters.source}
            onChange={(e) => setFilters({ ...filters, source: e.target.value as Source | '' })}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Sources</option>
            <option value="MICAMP">MICAMP</option>
            <option value="SELF SOURCE">Self Source</option>
            <option value="Referral">Referral</option>
            <option value="Unknown">Unknown</option>
          </select>
        </div>
      </div>

      {/* Pipeline Stages */}
      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stageOrder.map((stage) => (
          <div key={stage} className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">{stage}</h3>
              <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-sm">
                {getLeadsByStage(stage).length}
              </span>
            </div>
            
            <div className="space-y-3">
              {getLeadsByStage(stage).map((lead) => {
                const dealStatus = getDealStatus(lead);
                return (
                  <div
                    key={lead.id}
                    className={`border-2 rounded-lg p-3 hover:shadow-md transition-shadow relative ${
                      dealStatus.status === 'overdue' ? 'border-red-300 bg-red-50' :
                      dealStatus.status === 'at-risk' ? 'border-yellow-300 bg-yellow-50' :
                      dealStatus.status === 'stale' ? 'border-orange-300 bg-orange-50' :
                      dealStatus.status === 'old' ? 'border-purple-300 bg-purple-50' :
                      dealStatus.status === 'active' ? 'border-green-300 bg-green-50' :
                      'border-gray-200 bg-white'
                    }`}
                  >
                    {/* Status Indicator */}
                    <div className="absolute -top-1 -right-1 z-10">
                      <div className={`${dealStatus.color} text-white text-xs px-2 py-1 rounded-full flex items-center gap-1 shadow-lg`}>
                        <span className="text-xs">{dealStatus.icon}</span>
                        <span className="font-medium">{dealStatus.text}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 pr-16">
                        <h4 className="font-medium text-sm text-gray-900">Partner #{lead.partnerId}</h4>
                        <p className="text-xs text-gray-600">{formatCurrency(lead.value)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className={`w-6 h-6 rounded-full ${ownerColors[lead.owner]} flex items-center justify-center text-white text-xs font-medium`}>
                          {lead.owner.charAt(0)}
                        </div>
                        <button
                          onClick={() => onLeadDelete(lead.id)}
                          className="text-gray-400 hover:text-red-500 text-xs"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  
                  <div className="mb-2">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Probability</span>
                      <span>{lead.probability}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div
                        className="bg-blue-600 h-1 rounded-full"
                        style={{ width: `${lead.probability}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  {/* Timeline Information */}
                  <div className="mb-2 p-2 bg-gray-50 rounded text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-600">Days in Pipeline:</span>
                      <span className={`font-medium ${lead.daysInPipeline > 90 ? 'text-red-600' : lead.daysInPipeline > 60 ? 'text-orange-600' : 'text-green-600'}`}>
                        {lead.daysInPipeline} days
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">In {lead.stage}:</span>
                      <span className="font-medium">{lead.daysInCurrentStage} days</span>
                    </div>
                    <div className="text-gray-500 mt-1">
                      Created: {formatDate(lead.createdAt)}
                    </div>
                  </div>
                  
                  <div className="text-xs text-gray-500 space-y-1">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>Due: {formatDate(lead.expectedCloseDate)}</span>
                    </div>
                    {lead.nextAction && (
                      <p className="line-clamp-2">{lead.nextAction}</p>
                    )}
                  </div>
                  
                  {/* Stage progression buttons */}
                  <div className="mt-3 flex gap-1">
                    {stageOrder.map((nextStage, index) => {
                      const currentIndex = stageOrder.indexOf(stage);
                      if (index === currentIndex + 1 || (currentIndex === stageOrder.length - 1 && index === currentIndex - 1)) {
                        return (
                          <button
                            key={nextStage}
                            onClick={() => handleStageChange(lead, nextStage)}
                            className={`px-2 py-1 text-xs rounded ${
                              stageColors[nextStage]
                            } hover:opacity-80 transition-opacity`}
                          >
                            {nextStage}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Add Lead Modal */}
      {isAddingLead && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Add New Lead</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Partner ID</label>
                  <input
                    type="text"
                    value={newLead.partnerId}
                    onChange={(e) => setNewLead({ ...newLead, partnerId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Partner ID"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stage</label>
                  <select
                    value={newLead.stage}
                    onChange={(e) => setNewLead({ ...newLead, stage: e.target.value as PipelineStage })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {stageOrder.map(stage => (
                      <option key={stage} value={stage}>{stage}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Value ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={newLead.value}
                    onChange={(e) => setNewLead({ ...newLead, value: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Deal value"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Probability (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newLead.probability}
                    onChange={(e) => setNewLead({ ...newLead, probability: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Probability"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Owner</label>
                  <select
                    value={newLead.owner}
                    onChange={(e) => setNewLead({ ...newLead, owner: e.target.value as Owner })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Adam">Adam</option>
                    <option value="Micah">Micah</option>
                    <option value="Mandi">Mandi</option>
                    <option value="Dante">Dante</option>
                    <option value="Britt">Britt</option>
                    <option value="Steph">Steph</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
                  <select
                    value={newLead.source}
                    onChange={(e) => setNewLead({ ...newLead, source: e.target.value as Source })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="MICAMP">MICAMP</option>
                    <option value="SELF SOURCE">Self Source</option>
                    <option value="Referral">Referral</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expected Close Date</label>
                  <input
                    type="date"
                    value={newLead.expectedCloseDate}
                    onChange={(e) => setNewLead({ ...newLead, expectedCloseDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Activity Date</label>
                  <input
                    type="date"
                    value={newLead.lastActivity}
                    onChange={(e) => setNewLead({ ...newLead, lastActivity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Next Action</label>
                <input
                  type="text"
                  value={newLead.nextAction}
                  onChange={(e) => setNewLead({ ...newLead, nextAction: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Next action to take"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Additional notes"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAddLead}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Add Lead
              </button>
              <button
                onClick={() => setIsAddingLead(false)}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
