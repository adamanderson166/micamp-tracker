export type PartnerStatus = 
  | 'Prospecting' 
  | 'Active' 
  | 'Training' 
  | 'Signed' 
  | 'Dormant' 
  | 'High Risk' 
  | 'Visiting' 
  | 'On Hold';

export type ISOAgreementStatus = 
  | 'Not Sent' 
  | 'Sent' 
  | 'Signed' 
  | 'N/A';

export type Source = 
  | 'MICAMP' 
  | 'SELF SOURCE' 
  | 'Referral' 
  | 'Unknown';

export type Owner = 
  | 'Adam' 
  | 'Micah' 
  | 'Mandi' 
  | 'Dante' 
  | 'Britt' 
  | 'Steph';

export interface Partner {
  id: string;
  partnerName: string;
  contact: string;
  email: string;
  phone: string;
  status: PartnerStatus;
  isoAgreement: ISOAgreementStatus;
  probability: number;
  source: Source;
  owner: Owner;
  location: string;
  lastContact: string;
  nextAction: string;
  nextFollowUp: string;
  notes: string;
  tags: string[];
  split?: string;
  hotSpot?: string;
  mandiNotes?: string;
}

export interface FilterOptions {
  search: string;
  owner: Owner | '';
  status: PartnerStatus | '';
  source: Source | '';
  onlyFollowUpsDue: boolean;
}

export interface SortOptions {
  field: keyof Partner;
  direction: 'asc' | 'desc';
}
