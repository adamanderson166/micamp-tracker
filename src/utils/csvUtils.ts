import Papa from 'papaparse';
import { Partner } from '../types';

export const exportToCSV = (data: Partner[]): void => {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `micamp-partners-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const importFromCSV = (file: File): Promise<Partner[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        try {
          const partners = results.data.map((row: any, index: number) => ({
            id: row.id || `imported-${index}`,
            partnerName: row.partnerName || '',
            contact: row.contact || '',
            email: row.email || '',
            phone: row.phone || '',
            status: row.status || 'Prospecting',
            isoAgreement: row.isoAgreement || 'Not Sent',
            probability: parseInt(row.probability) || 50,
            source: row.source || 'Unknown',
            owner: row.owner || 'Adam',
            location: row.location || '',
            lastContact: row.lastContact || '',
            nextAction: row.nextAction || '',
            nextFollowUp: row.nextFollowUp || '',
            notes: row.notes || '',
            tags: row.tags ? row.tags.split(',').map((tag: string) => tag.trim()) : [],
            split: row.split || '',
            hotSpot: row.hotSpot || '',
            mandiNotes: row.mandiNotes || ''
          }));
          resolve(partners);
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => {
        reject(error);
      }
    });
  });
};
