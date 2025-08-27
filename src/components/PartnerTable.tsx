import React, { useState, useEffect, useCallback } from 'react';
import { Partner, SortOptions, Owner, PartnerStatus, ISOAgreementStatus, Source } from '../types';
import { Edit, Copy, Trash2, ChevronUp, ChevronDown, Check, X, Calendar, TrendingUp } from 'lucide-react';

interface PartnerTableProps {
  partners: Partner[];
  onEdit: (partner: Partner) => void;
  onDuplicate: (partner: Partner) => void;
  onDelete: (id: string) => void;
  onUpdate: (partner: Partner) => void;
  sortOptions: SortOptions;
  onSort: (sortOptions: SortOptions) => void;
}

interface ContextMenu {
  x: number;
  y: number;
  partner: Partner;
}

const PartnerTable: React.FC<PartnerTableProps> = ({
  partners,
  onEdit,
  onDuplicate,
  onDelete,
  onUpdate,
  sortOptions,
  onSort
}) => {
  const [editingCell, setEditingCell] = useState<{ id: string; field: keyof Partner } | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [selectedPartners, setSelectedPartners] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [focusedRow, setFocusedRow] = useState<string | null>(null);

  const handleSort = (field: keyof Partner) => {
    const direction = sortOptions.field === field && sortOptions.direction === 'asc' ? 'desc' : 'asc';
    onSort({ field, direction });
  };

  const getSortIcon = (field: keyof Partner) => {
    if (sortOptions.field !== field) {
      return null;
    }
    return sortOptions.direction === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />;
  };

  const getStatusColor = (status: PartnerStatus) => {
    const colors = {
      'Prospecting': 'bg-yellow-100 text-yellow-800',
      'Active': 'bg-green-100 text-green-800',
      'Training': 'bg-blue-100 text-blue-800',
      'Signed': 'bg-purple-100 text-purple-800',
      'Dormant': 'bg-gray-100 text-gray-800',
      'High Risk': 'bg-red-100 text-red-800',
      'Visiting': 'bg-indigo-100 text-indigo-800',
      'On Hold': 'bg-orange-100 text-orange-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getAgreementColor = (agreement: ISOAgreementStatus) => {
    const colors = {
      'Not Sent': 'bg-gray-100 text-gray-800',
      'Sent': 'bg-yellow-100 text-yellow-800',
      'Signed': 'bg-green-100 text-green-800',
      'N/A': 'bg-gray-100 text-gray-800'
    };
    return colors[agreement] || 'bg-gray-100 text-gray-800';
  };

  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'text-green-600';
    if (probability >= 60) return 'text-yellow-600';
    if (probability >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const isFollowUpOverdue = (dateString: string) => {
    if (!dateString) return false;
    try {
      const followUpDate = new Date(dateString);
      const today = new Date();
      return followUpDate < today;
    } catch {
      return false;
    }
  };

  // Inline editing functions
  const startEditing = (partner: Partner, field: keyof Partner) => {
    setEditingCell({ id: partner.id, field });
    setEditValue(String(partner[field] || ''));
  };

  const saveEdit = () => {
    if (editingCell) {
      const partner = partners.find(p => p.id === editingCell.id);
      if (partner) {
        const updatedPartner = { ...partner };
        const field = editingCell.field;
        
        // Type-safe field updates
        if (field === 'probability') {
          updatedPartner[field] = parseInt(editValue) || 0;
        } else if (field === 'status') {
          updatedPartner[field] = editValue as PartnerStatus;
        } else if (field === 'isoAgreement') {
          updatedPartner[field] = editValue as ISOAgreementStatus;
        } else if (field === 'owner') {
          updatedPartner[field] = editValue as Owner;
        } else if (field === 'source') {
          updatedPartner[field] = editValue as Source;
        } else {
          (updatedPartner as any)[field] = editValue;
        }
        
        onUpdate(updatedPartner);
      }
      setEditingCell(null);
      setEditValue('');
    }
  };

  const cancelEdit = () => {
    setEditingCell(null);
    setEditValue('');
  };

  // Selection functions
  const togglePartnerSelection = (partnerId: string) => {
    const newSelection = new Set(selectedPartners);
    if (newSelection.has(partnerId)) {
      newSelection.delete(partnerId);
    } else {
      newSelection.add(partnerId);
    }
    setSelectedPartners(newSelection);
    setShowBulkActions(newSelection.size > 0);
  };

  const selectAllPartners = () => {
    if (selectedPartners.size === partners.length) {
      setSelectedPartners(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedPartners(new Set(partners.map(p => p.id)));
      setShowBulkActions(true);
    }
  };

  const bulkUpdateStatus = (status: PartnerStatus) => {
    const updatedPartners = partners.map(partner => 
      selectedPartners.has(partner.id) ? { ...partner, status } : partner
    );
    updatedPartners.forEach(partner => {
      if (selectedPartners.has(partner.id)) {
        onUpdate(partner);
      }
    });
    setSelectedPartners(new Set());
    setShowBulkActions(false);
  };

  const bulkDelete = () => {
    if (window.confirm(`Are you sure you want to delete ${selectedPartners.size} selected partners?`)) {
      selectedPartners.forEach(id => onDelete(id));
      setSelectedPartners(new Set());
      setShowBulkActions(false);
    }
  };

  // Context menu functions
  const handleContextMenu = (e: React.MouseEvent, partner: Partner) => {
    e.preventDefault();
    setContextMenu({
      x: e.clientX,
      y: e.clientY,
      partner
    });
  };

  const closeContextMenu = () => {
    setContextMenu(null);
  };

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (editingCell) return; // Don't handle shortcuts while editing

    switch (e.key) {
      case 'Delete':
        if (focusedRow && !e.ctrlKey) {
          onDelete(focusedRow);
        }
        break;
      case 'e':
      case 'E':
        if (focusedRow && !e.ctrlKey) {
          const partner = partners.find(p => p.id === focusedRow);
          if (partner) onEdit(partner);
        }
        break;
      case 'c':
      case 'C':
        if (focusedRow && !e.ctrlKey) {
          const partner = partners.find(p => p.id === focusedRow);
          if (partner) onDuplicate(partner);
        }
        break;
      case 'ArrowDown':
        if (focusedRow) {
          const currentIndex = partners.findIndex(p => p.id === focusedRow);
          if (currentIndex < partners.length - 1) {
            setFocusedRow(partners[currentIndex + 1].id);
          }
        }
        break;
      case 'ArrowUp':
        if (focusedRow) {
          const currentIndex = partners.findIndex(p => p.id === focusedRow);
          if (currentIndex > 0) {
            setFocusedRow(partners[currentIndex - 1].id);
          }
        }
        break;
      case 'Enter':
        if (focusedRow) {
          const partner = partners.find(p => p.id === focusedRow);
          if (partner) onEdit(partner);
        }
        break;
    }
  }, [editingCell, focusedRow, partners, onDelete, onEdit, onDuplicate]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => closeContextMenu();
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  if (partners.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-gray-500 text-lg">No partners found matching your criteria.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      {/* Bulk Actions Bar */}
      {showBulkActions && (
        <div className="bg-blue-50 border-b border-blue-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-blue-900">
                {selectedPartners.size} partner{selectedPartners.size !== 1 ? 's' : ''} selected
              </span>
              <div className="flex space-x-2">
                <select
                  onChange={(e) => bulkUpdateStatus(e.target.value as PartnerStatus)}
                  className="px-3 py-1 text-sm border border-blue-300 rounded-md bg-white"
                >
                  <option value="">Update Status</option>
                  <option value="Prospecting">Prospecting</option>
                  <option value="Active">Active</option>
                  <option value="Training">Training</option>
                  <option value="Signed">Signed</option>
                  <option value="Dormant">Dormant</option>
                  <option value="High Risk">High Risk</option>
                  <option value="Visiting">Visiting</option>
                  <option value="On Hold">On Hold</option>
                </select>
                <button
                  onClick={bulkDelete}
                  className="px-3 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700"
                >
                  Delete Selected
                </button>
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedPartners(new Set());
                setShowBulkActions(false);
              }}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              Clear Selection
            </button>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className="px-4 py-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-600">
        <span className="font-medium">Keyboard Shortcuts:</span> 
        <span className="ml-3">↑↓ Navigate</span>
        <span className="ml-3">Enter Edit</span>
        <span className="ml-3">E Edit</span>
        <span className="ml-3">C Duplicate</span>
        <span className="ml-3">Delete Remove</span>
      </div>

      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <input
                type="checkbox"
                checked={selectedPartners.size === partners.length && partners.length > 0}
                onChange={selectAllPartners}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('partnerName')}
            >
              <div className="flex items-center space-x-1">
                <span>Partner Name</span>
                {getSortIcon('partnerName')}
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('contact')}
            >
              <div className="flex items-center space-x-1">
                <span>Contact</span>
                {getSortIcon('contact')}
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('status')}
            >
              <div className="flex items-center space-x-1">
                <span>Status</span>
                {getSortIcon('status')}
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('isoAgreement')}
            >
              <div className="flex items-center space-x-1">
                <span>ISO Agreement</span>
                {getSortIcon('isoAgreement')}
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('probability')}
            >
              <div className="flex items-center space-x-1">
                <span>Probability</span>
                {getSortIcon('probability')}
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('owner')}
            >
              <div className="flex items-center space-x-1">
                <div className="flex items-center space-x-1">
                  <span>Owner</span>
                  {getSortIcon('owner')}
                </div>
              </div>
            </th>
            <th 
              className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
              onClick={() => handleSort('nextFollowUp')}
            >
              <div className="flex items-center space-x-1">
                <span>Next Follow-Up</span>
                {getSortIcon('nextFollowUp')}
              </div>
            </th>
            <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {partners.map((partner) => (
            <tr 
              key={partner.id} 
              className={`hover:bg-gray-50 cursor-pointer ${
                focusedRow === partner.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
              onClick={() => setFocusedRow(partner.id)}
              onContextMenu={(e) => handleContextMenu(e, partner)}
              tabIndex={0}
            >
              <td className="px-3 py-3 whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={selectedPartners.has(partner.id)}
                  onChange={() => togglePartnerSelection(partner.id)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  onClick={(e) => e.stopPropagation()}
                />
              </td>
              <td className="px-3 py-3 whitespace-nowrap">
                <div>
                  <div className="text-sm font-medium text-gray-900">{partner.partnerName}</div>
                  {partner.email && (
                    <div className="text-sm text-gray-500">{partner.email}</div>
                  )}
                  {partner.phone && (
                    <div className="text-sm text-gray-500">{partner.phone}</div>
                  )}
                </div>
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap text-sm text-gray-900 cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'contact')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'contact' ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    />
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span className="hover:text-blue-600">{partner.contact || '-'}</span>
                )}
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'status')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'status' ? (
                  <div className="flex items-center space-x-2">
                    <select
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    >
                      <option value="Prospecting">Prospecting</option>
                      <option value="Active">Active</option>
                      <option value="Training">Training</option>
                      <option value="Signed">Signed</option>
                      <option value="Dormant">Dormant</option>
                      <option value="High Risk">High Risk</option>
                      <option value="Visiting">Visiting</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span 
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(partner.status)} hover:bg-opacity-80 cursor-pointer`}
                  >
                    {partner.status}
                  </span>
                )}
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'isoAgreement')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'isoAgreement' ? (
                  <div className="flex items-center space-x-2">
                    <select
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    >
                      <option value="Not Sent">Not Sent</option>
                      <option value="Sent">Sent</option>
                      <option value="Signed">Signed</option>
                      <option value="N/A">N/A</option>
                    </select>
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span 
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getAgreementColor(partner.isoAgreement)} hover:bg-opacity-80 cursor-pointer`}
                  >
                    {partner.isoAgreement}
                  </span>
                )}
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'probability')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'probability' ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 w-16"
                      autoFocus
                    />
                    <span className="text-sm text-gray-500">%</span>
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span 
                    className={`text-sm font-medium ${getProbabilityColor(partner.probability)} hover:text-blue-600 cursor-pointer`}
                  >
                    {partner.probability}%
                  </span>
                )}
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap text-sm text-gray-900 cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'owner')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'owner' ? (
                  <div className="flex items-center space-x-2">
                    <select
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    >
                      <option value="Adam">Adam</option>
                      <option value="Micah">Micah</option>
                      <option value="Mandi">Mandi</option>
                      <option value="Dante">Dante</option>
                      <option value="Britt">Britt</option>
                      <option value="Steph">Steph</option>
                    </select>
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <span className="hover:text-blue-600">{partner.owner}</span>
                )}
              </td>
              <td 
                className="px-3 py-3 whitespace-nowrap cursor-pointer hover:bg-blue-50"
                onClick={() => startEditing(partner, 'nextFollowUp')}
              >
                {editingCell?.id === partner.id && editingCell.field === 'nextFollowUp' ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="date"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                      autoFocus
                    />
                    <button onClick={saveEdit} className="text-green-600 hover:text-green-800">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={cancelEdit} className="text-red-600 hover:text-red-800">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className={`text-sm ${isFollowUpOverdue(partner.nextFollowUp) ? 'text-red-600 font-medium' : 'text-gray-900'} hover:text-blue-600`}>
                    {formatDate(partner.nextFollowUp)}
                    {isFollowUpOverdue(partner.nextFollowUp) && (
                      <span className="ml-2 text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                        Overdue
                      </span>
                    )}
                  </div>
                )}
              </td>
              <td className="px-3 py-3 whitespace-nowrap text-sm font-medium">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onEdit(partner)}
                    className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50"
                    title="Edit Full Details"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDuplicate(partner)}
                    className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-50"
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(partner.id)}
                    className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Context Menu */}
      {contextMenu && (
        <div
          className="fixed z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-2 min-w-48"
          style={{
            left: contextMenu.x,
            top: contextMenu.y
          }}
        >
          <div className="px-4 py-2 border-b border-gray-200">
            <p className="text-sm font-medium text-gray-900">{contextMenu.partner.partnerName}</p>
            <p className="text-xs text-gray-500">{contextMenu.partner.status} • {contextMenu.partner.probability}%</p>
          </div>
          
          <button
            onClick={() => {
              onEdit(contextMenu.partner);
              closeContextMenu();
            }}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Partner
          </button>
          
          <button
            onClick={() => {
              onDuplicate(contextMenu.partner);
              closeContextMenu();
            }}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
          >
            <Copy className="h-4 w-4 mr-2" />
            Duplicate
          </button>
          
          <button
            onClick={() => {
              startEditing(contextMenu.partner, 'nextFollowUp');
              closeContextMenu();
            }}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
          >
            <Calendar className="h-4 w-4 mr-2" />
            Set Follow-up
          </button>
          
          <button
            onClick={() => {
              startEditing(contextMenu.partner, 'status');
              closeContextMenu();
            }}
            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            Change Status
          </button>
          
          <div className="border-t border-gray-200 my-1"></div>
          
          <button
            onClick={() => {
              onDelete(contextMenu.partner.id);
              closeContextMenu();
            }}
            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Partner
          </button>
        </div>
      )}
    </div>
  );
};

export default PartnerTable;
