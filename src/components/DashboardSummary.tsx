import React from 'react';
import { Partner } from '../types';
import { Users, TrendingUp, AlertTriangle, Calendar, DollarSign, Target } from 'lucide-react';

interface DashboardSummaryProps {
  partners: Partner[];
}

const DashboardSummary: React.FC<DashboardSummaryProps> = ({ partners }) => {
  const totalPartners = partners.length;
  const activePartners = partners.filter(p => p.status === 'Active').length;
  const prospectingPartners = partners.filter(p => p.status === 'Prospecting').length;
  const signedPartners = partners.filter(p => p.status === 'Signed').length;
  const highRiskPartners = partners.filter(p => p.status === 'High Risk').length;
  
  const highValuePartners = partners.filter(p => p.probability >= 80).length;
  const mediumValuePartners = partners.filter(p => p.probability >= 50 && p.probability < 80).length;
  const lowValuePartners = partners.filter(p => p.probability < 50).length;

  const overdueFollowUps = partners.filter(p => {
    if (!p.nextFollowUp) return false;
    const followUpDate = new Date(p.nextFollowUp);
    const today = new Date();
    return followUpDate < today;
  }).length;

  // const dueTodayFollowUps = partners.filter(p => {
  //   if (!p.nextFollowUp) return false;
  //   const followUpDate = new Date(p.nextFollowUp);
  //   const today = new Date();
  //   return followUpDate.toDateString() === today.toDateString();
  // }).length;

  const totalProbability = partners.reduce((sum, p) => sum + p.probability, 0);
  const averageProbability = totalPartners > 0 ? Math.round(totalProbability / totalPartners) : 0;

  const getStatusColor = (status: string) => {
    const colors = {
      'Active': 'bg-green-100 text-green-800',
      'Prospecting': 'bg-yellow-100 text-yellow-800',
      'Signed': 'bg-purple-100 text-purple-800',
      'High Risk': 'bg-red-100 text-red-800',
      'Training': 'bg-blue-100 text-blue-800',
      'Dormant': 'bg-gray-100 text-gray-800',
      'Visiting': 'bg-indigo-100 text-indigo-800',
      'On Hold': 'bg-orange-100 text-orange-800'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getMetricIcon = (type: string) => {
    switch (type) {
      case 'total':
        return <Users className="h-6 w-6 text-blue-600" />;
      case 'active':
        return <TrendingUp className="h-6 w-6 text-green-600" />;
      case 'prospecting':
        return <Target className="h-6 w-6 text-yellow-600" />;
      case 'signed':
        return <DollarSign className="h-6 w-6 text-purple-600" />;
      case 'risk':
        return <AlertTriangle className="h-6 w-6 text-red-600" />;
      case 'followup':
        return <Calendar className="h-6 w-6 text-orange-600" />;
      default:
        return <Users className="h-6 w-6 text-gray-600" />;
    }
  };

  const metrics = [
    {
      label: 'Total Partners',
      value: totalPartners,
      icon: 'total',
      color: 'bg-blue-50 border-blue-200'
    },
    {
      label: 'Active Partners',
      value: activePartners,
      icon: 'active',
      color: 'bg-green-50 border-green-200'
    },
    {
      label: 'Prospecting',
      value: prospectingPartners,
      icon: 'prospecting',
      color: 'bg-yellow-50 border-yellow-200'
    },
    {
      label: 'Signed',
      value: signedPartners,
      icon: 'signed',
      color: 'bg-purple-50 border-purple-200'
    },
    {
      label: 'High Risk',
      value: highRiskPartners,
      icon: 'risk',
      color: 'bg-red-50 border-red-200'
    },
    {
      label: 'Overdue Follow-ups',
      value: overdueFollowUps,
      icon: 'followup',
      color: overdueFollowUps > 0 ? 'bg-red-50 border-red-200' : 'bg-gray-50 border-gray-200'
    }
  ];

  const probabilityBreakdown = [
    { label: 'High Value (80%+)', count: highValuePartners, color: 'bg-green-500' },
    { label: 'Medium Value (50-79%)', count: mediumValuePartners, color: 'bg-yellow-500' },
    { label: 'Low Value (<50%)', count: lowValuePartners, color: 'bg-red-500' }
  ];

  return (
          <div className="px-4 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
          {/* Key Metrics */}
          <div className="xl:col-span-3">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Key Metrics</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className={`p-4 rounded-lg border ${metric.color} hover:shadow-sm transition-shadow`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{metric.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                  </div>
                  <div className="p-2 bg-white rounded-full shadow-sm">
                    {getMetricIcon(metric.icon)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

                  {/* Probability Overview */}
          <div className="xl:col-span-1">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Probability Overview</h3>
            <div className="space-y-4">
              <div className="text-center p-3 bg-white rounded-lg border border-gray-200">
                <p className="text-sm text-gray-600">Average Probability</p>
                <p className="text-2xl font-bold text-blue-600">{averageProbability}%</p>
              </div>
              
              <div className="space-y-2">
                {probabilityBreakdown.map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{item.label}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{item.count}</span>
                      <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
      </div>

      {/* Status Distribution */}
      <div className="mt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Status Distribution</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(
            partners.reduce((acc, partner) => {
              acc[partner.status] = (acc[partner.status] || 0) + 1;
              return acc;
            }, {} as Record<string, number>)
          ).map(([status, count]) => (
            <div
              key={status}
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(status)}`}
            >
              <span className="mr-2">{status}</span>
              <span className="bg-white bg-opacity-50 px-2 py-0.5 rounded-full text-xs">
                {count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex flex-wrap gap-3">
        <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors">
          <Calendar className="h-4 w-4 mr-2" />
          Schedule Follow-ups
        </button>
        <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 transition-colors">
          <TrendingUp className="h-4 w-4 mr-2" />
          View High-Value
        </button>
        <button className="inline-flex items-center px-4 py-2 bg-yellow-600 text-white text-sm font-medium rounded-md hover:bg-yellow-700 transition-colors">
          <Target className="h-4 w-4 mr-2" />
          Prospecting List
        </button>
        <button className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors">
          <AlertTriangle className="h-4 w-4 mr-2" />
          Risk Management
        </button>
      </div>
    </div>
  );
};

export default DashboardSummary;
