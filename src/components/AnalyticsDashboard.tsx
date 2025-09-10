import React, { useMemo } from 'react';
import { PipelineLead, DealAnalytics, PipelineStage, Owner } from '../types';
import { 
  TrendingUp, 
  Clock, 
  Target, 
  Users, 
  Calendar, 
  BarChart3, 
  PieChart,
  Activity,
  DollarSign,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface AnalyticsDashboardProps {
  leads: PipelineLead[];
}

const stageOrder: PipelineStage[] = ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];

const ownerColors: Record<Owner, string> = {
  'Adam': 'bg-blue-500',
  'Micah': 'bg-green-500',
  'Mandi': 'bg-purple-500',
  'Dante': 'bg-orange-500',
  'Britt': 'bg-pink-500',
  'Steph': 'bg-indigo-500'
};

export default function AnalyticsDashboard({ leads }: AnalyticsDashboardProps) {
  const analytics: DealAnalytics = useMemo(() => {
    const now = new Date();
    
    // Calculate average deal duration
    const closedDeals = leads.filter(lead => lead.stage === 'Closed Won' || lead.stage === 'Closed Lost');
    const averageDealDuration = closedDeals.length > 0 
      ? closedDeals.reduce((sum, lead) => {
          const created = new Date(lead.createdAt);
          const closed = new Date(lead.closedDate || lead.updatedAt);
          return sum + Math.ceil((closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
        }, 0) / closedDeals.length
      : 0;

    // Calculate average stage duration
    const averageStageDuration = stageOrder.reduce((acc, stage) => {
      const stageLeads = leads.filter(lead => lead.stageHistory.some(h => h.stage === stage));
      if (stageLeads.length === 0) {
        acc[stage] = 0;
        return acc;
      }
      
      const totalDays = stageLeads.reduce((sum, lead) => {
        const stageTransition = lead.stageHistory.find(h => h.stage === stage);
        return sum + (stageTransition?.daysInPreviousStage || 0);
      }, 0);
      
      acc[stage] = totalDays / stageLeads.length;
      return acc;
    }, {} as Record<PipelineStage, number>);

    // Calculate conversion rates
    const conversionRates = stageOrder.reduce((acc, stage) => {
      const stageLeads = leads.filter(lead => lead.stageHistory.some(h => h.stage === stage));
      const wonDeals = stageLeads.filter(lead => lead.stage === 'Closed Won').length;
      acc[stage] = stageLeads.length > 0 ? (wonDeals / stageLeads.length) * 100 : 0;
      return acc;
    }, {} as Record<PipelineStage, number>);

    // Calculate stage velocity (deals per month)
    const stageVelocity = stageOrder.reduce((acc, stage) => {
      const stageLeads = leads.filter(lead => lead.stage === stage);
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const recentStageLeads = stageLeads.filter(lead => new Date(lead.updatedAt) >= thirtyDaysAgo);
      acc[stage] = recentStageLeads.length;
      return acc;
    }, {} as Record<PipelineStage, number>);

    // Aging analysis
    const agingAnalysis = {
      under30Days: leads.filter(lead => lead.daysInPipeline < 30).length,
      days30to60: leads.filter(lead => lead.daysInPipeline >= 30 && lead.daysInPipeline < 60).length,
      days60to90: leads.filter(lead => lead.daysInPipeline >= 60 && lead.daysInPipeline < 90).length,
      over90Days: leads.filter(lead => lead.daysInPipeline >= 90).length
    };

    // Monthly trends (last 6 months)
    const monthlyTrends = Array.from({ length: 6 }, (_, i) => {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonth = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      const monthStr = month.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      
      const monthLeads = leads.filter(lead => {
        const created = new Date(lead.createdAt);
        return created >= month && created < nextMonth;
      });
      
      const closedThisMonth = monthLeads.filter(lead => 
        lead.stage === 'Closed Won' || lead.stage === 'Closed Lost'
      );
      
      const averageDuration = closedThisMonth.length > 0 
        ? closedThisMonth.reduce((sum, lead) => {
            const created = new Date(lead.createdAt);
            const closed = new Date(lead.closedDate || lead.updatedAt);
            return sum + Math.ceil((closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
          }, 0) / closedThisMonth.length
        : 0;
      
      const totalValue = closedThisMonth.reduce((sum, lead) => sum + lead.value, 0);
      
      return {
        month: monthStr,
        dealsCreated: monthLeads.length,
        dealsClosed: closedThisMonth.length,
        averageDuration,
        totalValue
      };
    }).reverse();

    // Owner performance
    const ownerPerformance = Object.keys(ownerColors).map(owner => {
      const ownerLeads = leads.filter(lead => lead.owner === owner);
      const closedLeads = ownerLeads.filter(lead => lead.stage === 'Closed Won' || lead.stage === 'Closed Lost');
      const wonLeads = ownerLeads.filter(lead => lead.stage === 'Closed Won');
      
      const averageDuration = closedLeads.length > 0 
        ? closedLeads.reduce((sum, lead) => {
            const created = new Date(lead.createdAt);
            const closed = new Date(lead.closedDate || lead.updatedAt);
            return sum + Math.ceil((closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
          }, 0) / closedLeads.length
        : 0;
      
      const totalValue = wonLeads.reduce((sum, lead) => sum + lead.value, 0);
      const conversionRate = ownerLeads.length > 0 ? (wonLeads.length / ownerLeads.length) * 100 : 0;
      
      return {
        owner: owner as Owner,
        dealsCreated: ownerLeads.length,
        dealsClosed: closedLeads.length,
        averageDuration,
        totalValue,
        conversionRate
      };
    }).sort((a, b) => b.totalValue - a.totalValue);

    return {
      averageDealDuration,
      averageStageDuration,
      conversionRates,
      stageVelocity,
      agingAnalysis,
      monthlyTrends,
      ownerPerformance
    };
  }, [leads]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDays = (days: number) => {
    if (days < 1) return '< 1 day';
    if (days === 1) return '1 day';
    return `${Math.round(days)} days`;
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-600 mt-1">Deal performance, timelines, and conversion metrics</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Deal Duration</p>
              <p className="text-2xl font-bold text-gray-900">{formatDays(analytics.averageDealDuration)}</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Pipeline Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(leads.reduce((sum, lead) => sum + lead.value, 0))}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {analytics.conversionRates['Lead']?.toFixed(1) || 0}%
              </p>
            </div>
            <Target className="w-8 h-8 text-purple-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Deals</p>
              <p className="text-2xl font-bold text-gray-900">
                {leads.filter(lead => lead.stage !== 'Closed Won' && lead.stage !== 'Closed Lost').length}
              </p>
            </div>
            <Activity className="w-8 h-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Deal Aging Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Deal Aging Analysis</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="font-medium text-gray-900">Under 30 days</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{analytics.agingAnalysis.under30Days}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span className="font-medium text-gray-900">30-60 days</span>
              </div>
              <span className="text-2xl font-bold text-yellow-600">{analytics.agingAnalysis.days30to60}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="font-medium text-gray-900">60-90 days</span>
              </div>
              <span className="text-2xl font-bold text-orange-600">{analytics.agingAnalysis.days60to90}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="font-medium text-gray-900">Over 90 days</span>
              </div>
              <span className="text-2xl font-bold text-red-600">{analytics.agingAnalysis.over90Days}</span>
            </div>
          </div>
        </div>

        {/* Stage Duration Analysis */}
        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Average Stage Duration</h3>
          <div className="space-y-3">
            {stageOrder.map(stage => (
              <div key={stage} className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{stage}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ 
                        width: `${Math.min(100, (analytics.averageStageDuration[stage] / 30) * 100)}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-16 text-right">
                    {formatDays(analytics.averageStageDuration[stage])}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Performance Trends</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">Month</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Deals Created</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Deals Closed</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Avg Duration</th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">Total Value</th>
              </tr>
            </thead>
            <tbody>
              {analytics.monthlyTrends.map((trend, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium text-gray-900">{trend.month}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{trend.dealsCreated}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{trend.dealsClosed}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{formatDays(trend.averageDuration)}</td>
                  <td className="py-3 px-4 text-right text-gray-600">{formatCurrency(trend.totalValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Owner Performance */}
      <div className="bg-white rounded-lg p-6 shadow-sm mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Performance</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {analytics.ownerPerformance.map((perf) => (
            <div key={perf.owner} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-8 h-8 rounded-full ${ownerColors[perf.owner]} flex items-center justify-center text-white text-sm font-medium`}>
                  {perf.owner.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{perf.owner}</h4>
                  <p className="text-sm text-gray-600">{perf.dealsCreated} deals created</p>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Closed:</span>
                  <span className="font-medium">{perf.dealsClosed}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg Duration:</span>
                  <span className="font-medium">{formatDays(perf.averageDuration)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Total Value:</span>
                  <span className="font-medium">{formatCurrency(perf.totalValue)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Conversion:</span>
                  <span className="font-medium">{perf.conversionRate.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stage Conversion Funnel */}
      <div className="bg-white rounded-lg p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Conversion Funnel</h3>
        <div className="space-y-4">
          {stageOrder.map((stage, index) => {
            const stageLeads = leads.filter(lead => lead.stageHistory.some(h => h.stage === stage));
            const nextStage = stageOrder[index + 1];
            const nextStageLeads = nextStage ? leads.filter(lead => lead.stageHistory.some(h => h.stage === nextStage)) : [];
            const conversionRate = stageLeads.length > 0 && nextStage ? (nextStageLeads.length / stageLeads.length) * 100 : 0;
            
            return (
              <div key={stage} className="flex items-center gap-4">
                <div className="w-32 text-sm font-medium text-gray-700">{stage}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-8 relative">
                  <div
                    className="bg-blue-600 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                    style={{ width: `${Math.min(100, (stageLeads.length / Math.max(...stageOrder.map(s => leads.filter(lead => lead.stageHistory.some(h => h.stage === s)).length))) * 100)}%` }}
                  >
                    {stageLeads.length}
                  </div>
                </div>
                {nextStage && (
                  <div className="w-20 text-sm text-gray-600 text-right">
                    {conversionRate.toFixed(1)}% →
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
