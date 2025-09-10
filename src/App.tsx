import React, { useState, useEffect } from 'react';
import { Partner, FilterOptions, SortOptions, Task, Objective, PipelineLead } from './types';
import { Bug } from './data/bugData';
import { seedData } from './data/seedData';
import { seedBugData } from './data/bugData';
import { savePartners, loadPartners } from './utils/storageUtils';
import { exportToCSV, importFromCSV } from './utils/csvUtils';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import PartnerTable from './components/PartnerTable';
import PartnerModal from './components/PartnerModal';
import NotificationCenter from './components/NotificationCenter';
import DashboardSummary from './components/DashboardSummary';
import BugTracker from './components/BugTracker';
import KanbanBoard from './components/KanbanBoard';
import ObjectivesTracker from './components/ObjectivesTracker';
import PipelineView from './components/PipelineView';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import './App.css';

function App() {
  const [partners, setPartners] = useState<Partner[]>([]);
  const [filteredPartners, setFilteredPartners] = useState<Partner[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    search: '',
    owner: '',
    status: '',
    source: '',
    onlyFollowUpsDue: false
  });
  const [sortOptions, setSortOptions] = useState<SortOptions>({
    field: 'partnerName',
    direction: 'asc'
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [activeTab, setActiveTab] = useState<'partners' | 'bugs' | 'tasks' | 'objectives' | 'pipeline' | 'analytics'>('partners');
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [objectives, setObjectives] = useState<Objective[]>([]);
  const [leads, setLeads] = useState<PipelineLead[]>([]);

  // Load partners from localStorage or seed data on component mount
  useEffect(() => {
    const storedPartners = loadPartners();
    if (storedPartners.length > 0) {
      setPartners(storedPartners);
    } else {
      setPartners(seedData);
      savePartners(seedData);
    }
  }, []);

  // Load bugs from localStorage or seed data on component mount
  useEffect(() => {
    const storedBugs = localStorage.getItem('micamp-bugs');
    if (storedBugs) {
      setBugs(JSON.parse(storedBugs));
    } else {
      setBugs(seedBugData);
      localStorage.setItem('micamp-bugs', JSON.stringify(seedBugData));
    }
  }, []);

  // Load tasks from localStorage
  useEffect(() => {
    const storedTasks = localStorage.getItem('micamp-tasks');
    if (storedTasks) {
      setTasks(JSON.parse(storedTasks));
    }
  }, []);

  // Load objectives from localStorage
  useEffect(() => {
    const storedObjectives = localStorage.getItem('micamp-objectives');
    if (storedObjectives) {
      setObjectives(JSON.parse(storedObjectives));
    }
  }, []);

  // Load leads from localStorage
  useEffect(() => {
    const storedLeads = localStorage.getItem('micamp-leads');
    if (storedLeads) {
      setLeads(JSON.parse(storedLeads));
    }
  }, []);

  // Apply filters and sorting whenever partners, filters, or sort options change
  useEffect(() => {
    let filtered = [...partners];

    // Apply search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(partner =>
        partner.partnerName.toLowerCase().includes(searchLower) ||
        partner.contact.toLowerCase().includes(searchLower) ||
        partner.notes.toLowerCase().includes(searchLower) ||
        partner.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }

    // Apply owner filter
    if (filters.owner) {
      filtered = filtered.filter(partner => partner.owner === filters.owner);
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(partner => partner.status === filters.status);
    }

    // Apply source filter
    if (filters.source) {
      filtered = filtered.filter(partner => partner.source === filters.source);
    }

    // Apply follow-up due filter
    if (filters.onlyFollowUpsDue) {
      const today = new Date();
      filtered = filtered.filter(partner => {
        if (!partner.nextFollowUp) return false;
        const followUpDate = new Date(partner.nextFollowUp);
        return followUpDate <= today;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aValue = a[sortOptions.field];
      const bValue = b[sortOptions.field];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortOptions.direction === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortOptions.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      return 0;
    });

    setFilteredPartners(filtered);
  }, [partners, filters, sortOptions]);

  const handleAddPartner = () => {
    setIsAddingNew(true);
    setEditingPartner(null);
    setIsModalOpen(true);
  };

  const handleEditPartner = (partner: Partner) => {
    setEditingPartner(partner);
    setIsAddingNew(false);
    setIsModalOpen(true);
  };

  const handleDuplicatePartner = (partner: Partner) => {
    const duplicatedPartner = {
      ...partner,
      id: Date.now().toString(),
      partnerName: `${partner.partnerName} (Copy)`,
      status: 'Prospecting' as const,
      isoAgreement: 'Not Sent' as const,
      probability: 50
    };
    setPartners(prev => [...prev, duplicatedPartner]);
  };

  const handleDeletePartner = (id: string) => {
    if (window.confirm('Are you sure you want to delete this partner?')) {
      setPartners(prev => prev.filter(partner => partner.id !== id));
    }
  };

  const handleSavePartner = (partner: Partner) => {
    if (isAddingNew) {
      setPartners(prev => [...prev, { ...partner, id: Date.now().toString() }]);
    } else {
      setPartners(prev => prev.map(p => p.id === partner.id ? partner : p));
    }
    setIsModalOpen(false);
    setEditingPartner(null);
    setIsAddingNew(false);
  };

  const handleExport = () => {
    exportToCSV(partners);
  };

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const importedPartners = await importFromCSV(file);
        setPartners(importedPartners);
        savePartners(importedPartners);
        alert(`Successfully imported ${importedPartners.length} partners`);
      } catch (error) {
        alert('Error importing CSV file');
        console.error(error);
      }
    }
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all data and reset to seed data?')) {
      setPartners(seedData);
      savePartners(seedData);
    }
  };

  // Bug management functions
  const handleAddBug = (bug: Bug) => {
    setBugs(prev => [...prev, bug]);
  };



  const handleDeleteBug = (id: string) => {
    if (window.confirm('Are you sure you want to delete this bug?')) {
      setBugs(prev => prev.filter(bug => bug.id !== id));
    }
  };

  const handleUpdateBug = (bug: Bug) => {
    setBugs(prev => prev.map(b => b.id === bug.id ? bug : b));
  };

  // Task management functions
  const handleAddTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setTasks(prev => [...prev, newTask]);
  };

  const handleUpdateTask = (task: Task) => {
    setTasks(prev => prev.map(t => t.id === task.id ? task : t));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // Objective management functions
  const handleAddObjective = (objective: Omit<Objective, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newObjective: Objective = {
      ...objective,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setObjectives(prev => [...prev, newObjective]);
  };

  const handleUpdateObjective = (objective: Objective) => {
    setObjectives(prev => prev.map(o => o.id === objective.id ? objective : o));
  };

  const handleDeleteObjective = (objectiveId: string) => {
    setObjectives(prev => prev.filter(o => o.id !== objectiveId));
  };

  // Lead management functions
  const handleAddLead = (lead: Omit<PipelineLead, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    const newLead: PipelineLead = {
      ...lead,
      id: Date.now().toString(),
      createdAt: now,
      updatedAt: now,
      stageHistory: [{
        stage: lead.stage,
        timestamp: now,
        daysInPreviousStage: 0
      }],
      daysInPipeline: 0,
      daysInCurrentStage: 0,
      firstContactDate: now,
      lastContactDate: now
    };
    setLeads(prev => [...prev, newLead]);
  };

  const handleUpdateLead = (lead: PipelineLead) => {
    setLeads(prev => prev.map(l => l.id === lead.id ? lead : l));
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads(prev => prev.filter(l => l.id !== leadId));
  };

  // Save to localStorage whenever partners change
  useEffect(() => {
    if (partners.length > 0) {
      savePartners(partners);
    }
  }, [partners]);

  // Save to localStorage whenever bugs change
  useEffect(() => {
    if (bugs.length > 0) {
      localStorage.setItem('micamp-bugs', JSON.stringify(bugs));
    }
  }, [bugs]);

  // Save to localStorage whenever tasks change
  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem('micamp-tasks', JSON.stringify(tasks));
    }
  }, [tasks]);

  // Save to localStorage whenever objectives change
  useEffect(() => {
    if (objectives.length > 0) {
      localStorage.setItem('micamp-objectives', JSON.stringify(objectives));
    }
  }, [objectives]);

  // Save to localStorage whenever leads change
  useEffect(() => {
    if (leads.length > 0) {
      localStorage.setItem('micamp-leads', JSON.stringify(leads));
    }
  }, [leads]);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      
      <div className="flex-1">
        {activeTab === 'partners' ? (
          <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                      MiCamp Partner/ISO Tracker
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                      Track partners, agreements, deals, and follow-ups
                    </p>
                  </div>
                  <NotificationCenter partners={partners} />
                </div>
              </div>
              
              <DashboardSummary partners={partners} />
              
              <Toolbar
                onAdd={handleAddPartner}
                onExport={handleExport}
                onImport={handleImport}
                onClearData={handleClearData}
                filters={filters}
                onFiltersChange={setFilters}
                totalPartners={partners.length}
                filteredCount={filteredPartners.length}
              />
              
              <PartnerTable
                partners={filteredPartners}
                onEdit={handleEditPartner}
                onDuplicate={handleDuplicatePartner}
                onDelete={handleDeletePartner}
                onUpdate={handleSavePartner}
                sortOptions={sortOptions}
                onSort={setSortOptions}
              />
            </div>
          </div>
        ) : activeTab === 'bugs' ? (
          <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
            <BugTracker
              bugs={bugs}
              onAddBug={handleAddBug}
              onDeleteBug={handleDeleteBug}
              onUpdateBug={handleUpdateBug}
            />
          </div>
        ) : activeTab === 'tasks' ? (
          <div className="w-full">
            <KanbanBoard
              tasks={tasks}
              onTaskUpdate={handleUpdateTask}
              onTaskAdd={handleAddTask}
              onTaskDelete={handleDeleteTask}
            />
          </div>
        ) : activeTab === 'objectives' ? (
          <div className="w-full">
            <ObjectivesTracker
              objectives={objectives}
              onObjectiveUpdate={handleUpdateObjective}
              onObjectiveAdd={handleAddObjective}
              onObjectiveDelete={handleDeleteObjective}
            />
          </div>
        ) : activeTab === 'pipeline' ? (
          <div className="w-full">
            <PipelineView
              leads={leads}
              onLeadUpdate={handleUpdateLead}
              onLeadAdd={handleAddLead}
              onLeadDelete={handleDeleteLead}
            />
          </div>
        ) : activeTab === 'analytics' ? (
          <div className="w-full">
            <AnalyticsDashboard leads={leads} />
          </div>
        ) : null}
      </div>

      {isModalOpen && (
        <PartnerModal
          partner={editingPartner}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditingPartner(null);
            setIsAddingNew(false);
          }}
          onSave={handleSavePartner}
          isAddingNew={isAddingNew}
        />
      )}
    </div>
  );
}

export default App;
