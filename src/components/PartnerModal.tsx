import React, { useState, useEffect } from 'react';
import { Partner, Owner, PartnerStatus, ISOAgreementStatus, Source } from '../types';
import { X } from 'lucide-react';

interface PartnerModalProps {
  partner: Partner | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (partner: Partner) => void;
  isAddingNew: boolean;
}

const PartnerModal: React.FC<PartnerModalProps> = ({
  partner,
  isOpen,
  onClose,
  onSave,
  isAddingNew
}) => {
  const [formData, setFormData] = useState<Partial<Partner>>({
    partnerName: '',
    contact: '',
    email: '',
    phone: '',
    status: 'Prospecting',
    isoAgreement: 'Not Sent',
    probability: 50,
    source: 'Unknown',
    owner: 'Adam',
    location: '',
    lastContact: '',
    nextAction: '',
    nextFollowUp: '',
    notes: '',
    tags: [],
    split: '',
    hotSpot: '',
    mandiNotes: ''
  });

  const [tagInput, setTagInput] = useState('');

  useEffect(() => {
    if (partner) {
      setFormData(partner);
    } else {
      setFormData({
        partnerName: '',
        contact: '',
        email: '',
        phone: '',
        status: 'Prospecting',
        isoAgreement: 'Not Sent',
        probability: 50,
        source: 'Unknown',
        owner: 'Adam',
        location: '',
        lastContact: '',
        nextAction: '',
        nextFollowUp: '',
        notes: '',
        tags: [],
        split: '',
        hotSpot: '',
        mandiNotes: ''
      });
    }
    setTagInput('');
  }, [partner]);

  const handleInputChange = (field: keyof Partner, value: string | number | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      const newTags = [...(formData.tags || []), tagInput.trim()];
      handleInputChange('tags', newTags);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = formData.tags?.filter(tag => tag !== tagToRemove) || [];
    handleInputChange('tags', newTags);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.partnerName?.trim()) {
      onSave(formData as Partner);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium text-gray-900">
            {isAddingNew ? 'Add New Partner' : 'Edit Partner'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Partner Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Partner Name *
              </label>
              <input
                type="text"
                required
                value={formData.partnerName || ''}
                onChange={(e) => handleInputChange('partnerName', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter partner name"
              />
            </div>

            {/* Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact
              </label>
              <input
                type="text"
                value={formData.contact || ''}
                onChange={(e) => handleInputChange('contact', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter contact name"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter email address"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter phone number"
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={formData.status || 'Prospecting'}
                onChange={(e) => handleInputChange('status', e.target.value as PartnerStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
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
            </div>

            {/* ISO Agreement */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ISO Agreement
              </label>
              <select
                value={formData.isoAgreement || 'Not Sent'}
                onChange={(e) => handleInputChange('isoAgreement', e.target.value as ISOAgreementStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Not Sent">Not Sent</option>
                <option value="Sent">Sent</option>
                <option value="Signed">Signed</option>
                <option value="N/A">N/A</option>
              </select>
            </div>

            {/* Probability */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Probability (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.probability || 50}
                onChange={(e) => handleInputChange('probability', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Source */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source
              </label>
              <select
                value={formData.source || 'Unknown'}
                onChange={(e) => handleInputChange('source', e.target.value as Source)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="MICAMP">MICAMP</option>
                <option value="SELF SOURCE">SELF SOURCE</option>
                <option value="Referral">Referral</option>
                <option value="Unknown">Unknown</option>
              </select>
            </div>

            {/* Owner */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Owner
              </label>
              <select
                value={formData.owner || 'Adam'}
                onChange={(e) => handleInputChange('owner', e.target.value as Owner)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Adam">Adam</option>
                <option value="Micah">Micah</option>
                <option value="Mandi">Mandi</option>
                <option value="Dante">Dante</option>
                <option value="Britt">Britt</option>
                <option value="Steph">Steph</option>
              </select>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter location"
              />
            </div>

            {/* Last Contact */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Contact
              </label>
              <input
                type="date"
                value={formData.lastContact || ''}
                onChange={(e) => handleInputChange('lastContact', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Next Action */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Action
              </label>
              <input
                type="text"
                value={formData.nextAction || ''}
                onChange={(e) => handleInputChange('nextAction', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter next action"
              />
            </div>

            {/* Next Follow-Up */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Next Follow-Up
              </label>
              <input
                type="date"
                value={formData.nextFollowUp || ''}
                onChange={(e) => handleInputChange('nextFollowUp', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Split */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Split
              </label>
              <input
                type="text"
                value={formData.split || ''}
                onChange={(e) => handleInputChange('split', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., 2/2, 70%"
              />
            </div>

            {/* Hot Spot */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hot Spot
              </label>
              <input
                type="text"
                value={formData.hotSpot || ''}
                onChange={(e) => handleInputChange('hotSpot', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter hot spot info"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <div className="flex space-x-2 mb-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Add a tag and press Enter"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags?.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 text-blue-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes || ''}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter notes about this partner"
            />
          </div>

          {/* Mandi's Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mandi's Notes
            </label>
            <textarea
              rows={3}
              value={formData.mandiNotes || ''}
              onChange={(e) => handleInputChange('mandiNotes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Mandi's notes"
            />
          </div>
        </form>

        {/* Modal Footer */}
        <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {isAddingNew ? 'Add Partner' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PartnerModal;
