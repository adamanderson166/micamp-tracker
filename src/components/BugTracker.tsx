import React, { useState } from 'react';
import { Bug, Plus, Edit, Trash2 } from 'lucide-react';

interface Bug {
  id: string;
  bugId: string;
  devPersonAssigned: string;
  title: string;
  dateReported: string;
  reportedBy: string;
  environment: string;
  severity: 'Critical' | 'Major' | 'Minor' | 'Low';
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  moduleFeature: string;
  stepsToReproduce: string;
  expectedResult: string;
  actualResult: string;
  status: 'Open' | 'In Progress' | 'Fixed' | 'Closed' | 'Cannot Fix';
  assignedTo: string;
  attachments: string;
  notesComments: string;
  testResult: string;
}

interface BugTrackerProps {
  bugs: Bug[];
  onAddBug: (bug: Bug) => void;
  onDeleteBug: (id: string) => void;
  onUpdateBug: (bug: Bug) => void;
}

const BugTracker: React.FC<BugTrackerProps> = ({
  bugs,
  onAddBug,
  onDeleteBug,
  onUpdateBug
}) => {
  const [editingBug, setEditingBug] = useState<Bug | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');
  const [assignedFilter, setAssignedFilter] = useState<string>('');

  const filteredBugs = bugs.filter(bug => {
    const matchesSearch = 
      bug.bugId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bug.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bug.reportedBy.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bug.moduleFeature.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || bug.status === statusFilter;
    const matchesSeverity = !severityFilter || bug.severity === severityFilter;
    const matchesPriority = !priorityFilter || bug.priority === priorityFilter;
    const matchesAssigned = !assignedFilter || bug.assignedTo === assignedFilter;

    return matchesSearch && matchesStatus && matchesSeverity && matchesPriority && matchesAssigned;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Open': return 'bg-red-100 text-red-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Fixed': return 'bg-green-100 text-green-800';
      case 'Closed': return 'bg-gray-100 text-gray-800';
      case 'Cannot Fix': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'Major': return 'bg-orange-100 text-orange-800';
      case 'Minor': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'P1': return 'bg-red-100 text-red-800';
      case 'P2': return 'bg-orange-100 text-orange-800';
      case 'P3': return 'bg-yellow-100 text-yellow-800';
      case 'P4': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBug) {
      onUpdateBug(editingBug);
      setEditingBug(null);
    } else {
      const newBug: Bug = {
        id: Date.now().toString(),
        bugId: (e.target as any).bugId.value,
        devPersonAssigned: (e.target as any).devPersonAssigned.value,
        title: (e.target as any).title.value,
        dateReported: (e.target as any).dateReported.value,
        reportedBy: (e.target as any).reportedBy.value,
        environment: (e.target as any).environment.value,
        severity: (e.target as any).severity.value,
        priority: (e.target as any).priority.value,
        moduleFeature: (e.target as any).moduleFeature.value,
        stepsToReproduce: (e.target as any).stepsToReproduce.value,
        expectedResult: (e.target as any).expectedResult.value,
        actualResult: (e.target as any).actualResult.value,
        status: (e.target as any).status.value,
        assignedTo: (e.target as any).assignedTo.value,
        attachments: (e.target as any).attachments.value,
        notesComments: (e.target as any).notesComments.value,
        testResult: (e.target as any).testResult.value,
      };
      onAddBug(newBug);
      setIsAddingNew(false);
    }
    (e.target as any).reset();
  };

  const openEditForm = (bug: Bug) => {
    setEditingBug(bug);
    setIsAddingNew(false);
  };

  const cancelEdit = () => {
    setEditingBug(null);
    setIsAddingNew(false);
  };

  const openAddForm = () => {
    setIsAddingNew(true);
    setEditingBug(null);
  };

  const stats = {
    total: bugs.length,
    open: bugs.filter(b => b.status === 'Open').length,
    inProgress: bugs.filter(b => b.status === 'In Progress').length,
    fixed: bugs.filter(b => b.status === 'Fixed').length,
    critical: bugs.filter(b => b.severity === 'Critical').length,
    major: bugs.filter(b => b.severity === 'Major').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Bug className="h-8 w-8 text-red-600 mr-3" />
            Bug Tracker
          </h2>
          <p className="text-gray-600">Track and manage software bugs and issues</p>
        </div>
        <button
          onClick={openAddForm}
          className="inline-flex items-center px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-md hover:bg-red-700 transition-colors"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Bug
        </button>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
          <div className="text-sm text-gray-600">Total Bugs</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{stats.open}</div>
          <div className="text-sm text-gray-600">Open</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
          <div className="text-sm text-gray-600">In Progress</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-green-600">{stats.fixed}</div>
          <div className="text-sm text-gray-600">Fixed</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
          <div className="text-sm text-gray-600">Critical</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-orange-600">{stats.major}</div>
          <div className="text-sm text-gray-600">Major</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <div>
            <input
              type="text"
              placeholder="Search bugs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Fixed">Fixed</option>
            <option value="Closed">Closed</option>
            <option value="Cannot Fix">Cannot Fix</option>
          </select>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="Major">Major</option>
            <option value="Minor">Minor</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="">All Priorities</option>
            <option value="P1">P1</option>
            <option value="P2">P2</option>
            <option value="P3">P3</option>
            <option value="P4">P4</option>
          </select>
          <select
            value={assignedFilter}
            onChange={(e) => setAssignedFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="">All Assignees</option>
            <option value="Dennis">Dennis</option>
            <option value="Hellyton">Hellyton</option>
            <option value="Kevin Casas">Kevin Casas</option>
            <option value="Unassigned">Unassigned</option>
          </select>
          <button
            onClick={() => {
              setSearchTerm('');
              setStatusFilter('');
              setSeverityFilter('');
              setPriorityFilter('');
              setAssignedFilter('');
            }}
            className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(isAddingNew || editingBug) && (
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingBug ? 'Edit Bug' : 'Add New Bug'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Bug ID</label>
                <input
                  type="text"
                  name="bugId"
                  defaultValue={editingBug?.bugId || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input
                  type="text"
                  name="title"
                  defaultValue={editingBug?.title || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Dev Person Assigned</label>
                <input
                  type="text"
                  name="devPersonAssigned"
                  defaultValue={editingBug?.devPersonAssigned || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date Reported</label>
                <input
                  type="date"
                  name="dateReported"
                  defaultValue={editingBug?.dateReported || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reported By</label>
                <input
                  type="text"
                  name="reportedBy"
                  defaultValue={editingBug?.reportedBy || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Environment</label>
                <input
                  type="text"
                  name="environment"
                  defaultValue={editingBug?.environment || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                <select
                  name="severity"
                  defaultValue={editingBug?.severity || 'Major'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                >
                  <option value="Critical">Critical</option>
                  <option value="Major">Major</option>
                  <option value="Minor">Minor</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                <select
                  name="priority"
                  defaultValue={editingBug?.priority || 'P2'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                >
                  <option value="P1">P1</option>
                  <option value="P2">P2</option>
                  <option value="P3">P3</option>
                  <option value="P4">P4</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Module/Feature</label>
                <input
                  type="text"
                  name="moduleFeature"
                  defaultValue={editingBug?.moduleFeature || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="status"
                  defaultValue={editingBug?.status || 'Open'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Fixed">Fixed</option>
                  <option value="Closed">Closed</option>
                  <option value="Cannot Fix">Cannot Fix</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assigned To</label>
                <input
                  type="text"
                  name="assignedTo"
                  defaultValue={editingBug?.assignedTo || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Steps to Reproduce</label>
              <textarea
                name="stepsToReproduce"
                defaultValue={editingBug?.stepsToReproduce || ''}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expected Result</label>
                <textarea
                  name="expectedResult"
                  defaultValue={editingBug?.expectedResult || ''}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Actual Result</label>
                <textarea
                  name="actualResult"
                  defaultValue={editingBug?.actualResult || ''}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Attachments</label>
                <input
                  type="text"
                  name="attachments"
                  defaultValue={editingBug?.attachments || ''}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                  placeholder="Loom Video, Screenshot, etc."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes/Comments</label>
                <textarea
                  name="notesComments"
                  defaultValue={editingBug?.notesComments || ''}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Test Result</label>
                <textarea
                  name="testResult"
                  defaultValue={editingBug?.testResult || ''}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={cancelEdit}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700"
              >
                {editingBug ? 'Update Bug' : 'Add Bug'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Bugs Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bug ID</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reported By</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredBugs.map((bug) => (
                <tr key={bug.id} className="hover:bg-gray-50">
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                    {bug.bugId}
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={bug.title}>
                    {bug.title}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(bug.status)}`}>
                      {bug.status}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getSeverityColor(bug.severity)}`}>
                      {bug.severity}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(bug.priority)}`}>
                      {bug.priority}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                    {bug.assignedTo || '-'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                    {bug.reportedBy}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                    {bug.dateReported}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openEditForm(bug)}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                        title="Edit Bug"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDeleteBug(bug.id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                        title="Delete Bug"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredBugs.length === 0 && (
          <div className="text-center py-12">
            <Bug className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No bugs found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter || severityFilter || priorityFilter || assignedFilter
                ? 'Try adjusting your filters or search terms.'
                : 'Get started by creating a new bug report.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BugTracker;
