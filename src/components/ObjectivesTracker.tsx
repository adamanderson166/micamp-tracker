import React, { useState } from 'react';
import { Objective, ObjectiveStatus, TaskPriority, Owner } from '../types';
import { Plus, Calendar, User, Target, CheckCircle, Clock, AlertTriangle, Edit, Trash2 } from 'lucide-react';

interface ObjectivesTrackerProps {
  objectives: Objective[];
  onObjectiveUpdate: (objective: Objective) => void;
  onObjectiveAdd: (objective: Omit<Objective, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onObjectiveDelete: (objectiveId: string) => void;
}

const statusColors: Record<ObjectiveStatus, string> = {
  'Not Started': 'bg-gray-100 text-gray-800',
  'In Progress': 'bg-blue-100 text-blue-800',
  'Completed': 'bg-green-100 text-green-800',
  'Overdue': 'bg-red-100 text-red-800'
};

const priorityColors: Record<TaskPriority, string> = {
  'Low': 'text-gray-500',
  'Medium': 'text-blue-500',
  'High': 'text-orange-500',
  'Urgent': 'text-red-500'
};

const ownerColors: Record<Owner, string> = {
  'Adam': 'bg-blue-500',
  'Micah': 'bg-green-500',
  'Mandi': 'bg-purple-500',
  'Dante': 'bg-orange-500',
  'Britt': 'bg-pink-500',
  'Steph': 'bg-indigo-500'
};

export default function ObjectivesTracker({ 
  objectives, 
  onObjectiveUpdate, 
  onObjectiveAdd, 
  onObjectiveDelete 
}: ObjectivesTrackerProps) {
  const [isAddingObjective, setIsAddingObjective] = useState(false);
  const [editingObjective, setEditingObjective] = useState<Objective | null>(null);
  const [newObjective, setNewObjective] = useState({
    title: '',
    description: '',
    priority: 'Medium' as TaskPriority,
    assignee: 'Adam' as Owner,
    startDate: '',
    dueDate: '',
    progress: 0,
    tags: [] as string[],
    targetValue: 0,
    currentValue: 0
  });

  const handleAddObjective = () => {
    if (newObjective.title.trim()) {
      onObjectiveAdd({
        ...newObjective,
        status: 'Not Started',
        tasks: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      setNewObjective({
        title: '',
        description: '',
        priority: 'Medium',
        assignee: 'Adam',
        startDate: '',
        dueDate: '',
        progress: 0,
        tags: [],
        targetValue: 0,
        currentValue: 0
      });
      setIsAddingObjective(false);
    }
  };

  const handleUpdateProgress = (objective: Objective, newProgress: number) => {
    const updatedObjective = {
      ...objective,
      progress: Math.max(0, Math.min(100, newProgress)),
      status: newProgress === 100 ? 'Completed' as ObjectiveStatus : 
              newProgress > 0 ? 'In Progress' as ObjectiveStatus : 'Not Started' as ObjectiveStatus,
      completedDate: newProgress === 100 ? new Date().toISOString() : undefined,
      updatedAt: new Date().toISOString()
    };
    onObjectiveUpdate(updatedObjective);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const isOverdue = (dueDate: string, status: ObjectiveStatus) => {
    return new Date(dueDate) < new Date() && status !== 'Completed';
  };

  const getStatusIcon = (status: ObjectiveStatus) => {
    switch (status) {
      case 'Completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'In Progress':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'Overdue':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Target className="w-4 h-4 text-gray-500" />;
    }
  };

  const getObjectivesByStatus = (status: ObjectiveStatus) => {
    return objectives.filter(obj => {
      if (status === 'Overdue') {
        return isOverdue(obj.dueDate, obj.status);
      }
      return obj.status === status;
    });
  };

  const totalObjectives = objectives.length;
  const completedObjectives = objectives.filter(obj => obj.status === 'Completed').length;
  const overdueObjectives = objectives.filter(obj => isOverdue(obj.dueDate, obj.status)).length;
  const completionRate = totalObjectives > 0 ? Math.round((completedObjectives / totalObjectives) * 100) : 0;

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Objectives Tracker</h1>
            <p className="text-gray-600 mt-1">Track goals and measure progress</p>
          </div>
          <button
            onClick={() => setIsAddingObjective(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Objective
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Objectives</p>
              <p className="text-2xl font-bold text-gray-900">{totalObjectives}</p>
            </div>
            <Target className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completed</p>
              <p className="text-2xl font-bold text-green-600">{completedObjectives}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Overdue</p>
              <p className="text-2xl font-bold text-red-600">{overdueObjectives}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-blue-600">{completionRate}%</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-bold text-sm">{completionRate}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Objective Modal */}
      {(isAddingObjective || editingObjective) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingObjective ? 'Edit Objective' : 'Add New Objective'}
            </h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={editingObjective ? editingObjective.title : newObjective.title}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, title: e.target.value})
                      : setNewObjective({ ...newObjective, title: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Objective title"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={editingObjective ? editingObjective.priority : newObjective.priority}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, priority: e.target.value as TaskPriority})
                      : setNewObjective({ ...newObjective, priority: e.target.value as TaskPriority })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editingObjective ? editingObjective.description : newObjective.description}
                  onChange={(e) => editingObjective 
                    ? setEditingObjective({...editingObjective, description: e.target.value})
                    : setNewObjective({ ...newObjective, description: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="Objective description"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                  <select
                    value={editingObjective ? editingObjective.assignee : newObjective.assignee}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, assignee: e.target.value as Owner})
                      : setNewObjective({ ...newObjective, assignee: e.target.value as Owner })
                    }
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Progress (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editingObjective ? editingObjective.progress : newObjective.progress}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, progress: parseInt(e.target.value) || 0})
                      : setNewObjective({ ...newObjective, progress: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                  <input
                    type="date"
                    value={editingObjective ? editingObjective.startDate : newObjective.startDate}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, startDate: e.target.value})
                      : setNewObjective({ ...newObjective, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={editingObjective ? editingObjective.dueDate : newObjective.dueDate}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, dueDate: e.target.value})
                      : setNewObjective({ ...newObjective, dueDate: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Target Value</label>
                  <input
                    type="number"
                    min="0"
                    value={editingObjective ? editingObjective.targetValue || 0 : newObjective.targetValue}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, targetValue: parseInt(e.target.value) || 0})
                      : setNewObjective({ ...newObjective, targetValue: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Target value (optional)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Value</label>
                  <input
                    type="number"
                    min="0"
                    value={editingObjective ? editingObjective.currentValue || 0 : newObjective.currentValue}
                    onChange={(e) => editingObjective 
                      ? setEditingObjective({...editingObjective, currentValue: parseInt(e.target.value) || 0})
                      : setNewObjective({ ...newObjective, currentValue: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Current value (optional)"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => editingObjective ? onObjectiveUpdate(editingObjective) : handleAddObjective()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                {editingObjective ? 'Update Objective' : 'Add Objective'}
              </button>
              <button
                onClick={() => {
                  setIsAddingObjective(false);
                  setEditingObjective(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Objectives Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {objectives.map((objective) => (
          <div key={objective.id} className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-2">{objective.title}</h3>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[objective.status]}`}>
                    {objective.status}
                  </span>
                  <span className={`text-xs ${priorityColors[objective.priority]}`}>
                    {objective.priority}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingObjective(objective)}
                  className="p-1 text-gray-400 hover:text-blue-500"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onObjectiveDelete(objective.id)}
                  className="p-1 text-gray-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            
            {objective.description && (
              <p className="text-sm text-gray-600 mb-4 line-clamp-3">{objective.description}</p>
            )}
            
            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Progress</span>
                <span className="text-sm text-gray-500">{objective.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${objective.progress}%` }}
                ></div>
              </div>
            </div>
            
            {/* Progress Slider */}
            <div className="mb-4">
              <input
                type="range"
                min="0"
                max="100"
                value={objective.progress}
                onChange={(e) => handleUpdateProgress(objective, parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
            </div>
            
            {/* Assignee and Dates */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full ${ownerColors[objective.assignee]} flex items-center justify-center text-white text-xs font-medium`}>
                  {objective.assignee.charAt(0)}
                </div>
                <span className="text-sm text-gray-600">{objective.assignee}</span>
              </div>
              
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>Start: {formatDate(objective.startDate)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span className={isOverdue(objective.dueDate, objective.status) ? 'text-red-500' : ''}>
                    Due: {formatDate(objective.dueDate)}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Value Tracking */}
            {(objective.targetValue && objective.targetValue > 0) && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Value Progress</span>
                  <span className="text-sm text-gray-500">
                    ${objective.currentValue || 0} / ${objective.targetValue}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, ((objective.currentValue || 0) / objective.targetValue) * 100)}%` }}
                  ></div>
                </div>
              </div>
            )}
            
            {/* Tags */}
            {objective.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {objective.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {objectives.length === 0 && (
        <div className="text-center py-12">
          <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No objectives yet</h3>
          <p className="text-gray-500 mb-4">Create your first objective to start tracking progress</p>
          <button
            onClick={() => setIsAddingObjective(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Objective
          </button>
        </div>
      )}
    </div>
  );
}
