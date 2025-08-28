import React, { useState, useEffect } from 'react';
import { Partner, FilterOptions, SortOptions } from './types';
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
  const [activeTab, setActiveTab] = useState<'partners' | 'bugs'>('partners');
  const [bugs, setBugs] = useState<Bug[]>([]);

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
        ) : (
          <div className="w-full px-2 sm:px-4 lg:px-6 py-4">
            <BugTracker
              bugs={bugs}
              onAddBug={handleAddBug}
              onDeleteBug={handleDeleteBug}
              onUpdateBug={handleUpdateBug}
            />
          </div>
        )}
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
