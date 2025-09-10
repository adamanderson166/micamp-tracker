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

// Pipeline and Task Management Types
export type TaskStatus = 
  | 'To Do' 
  | 'In Progress' 
  | 'Review' 
  | 'Done';

export type TaskPriority = 
  | 'Low' 
  | 'Medium' 
  | 'High' 
  | 'Urgent';

export type PipelineStage = 
  | 'Lead' 
  | 'Qualified' 
  | 'Proposal' 
  | 'Negotiation' 
  | 'Closed Won' 
  | 'Closed Lost';

export type ObjectiveStatus = 
  | 'Not Started' 
  | 'In Progress' 
  | 'Completed' 
  | 'Overdue';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: Owner;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
  partnerId?: string; // Link to partner if task is related
  objectiveId?: string; // Link to objective if task is part of one
  tags: string[];
  estimatedHours?: number;
  actualHours?: number;
}

export interface Objective {
  id: string;
  title: string;
  description: string;
  status: ObjectiveStatus;
  priority: TaskPriority;
  assignee: Owner;
  startDate: string;
  dueDate: string;
  completedDate?: string;
  createdAt: string;
  updatedAt: string;
  progress: number; // 0-100
  tasks: string[]; // Array of task IDs
  partnerId?: string; // Link to partner if objective is related
  tags: string[];
  targetValue?: number; // For revenue objectives
  currentValue?: number; // Current progress value
}

export interface PipelineLead {
  id: string;
  partnerId: string;
  stage: PipelineStage;
  value: number;
  probability: number;
  expectedCloseDate: string;
  lastActivity: string;
  nextAction: string;
  notes: string;
  owner: Owner;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  source: Source;
  dealSize?: number;
  products: string[];
  // Enhanced timeline tracking
  stageHistory: StageTransition[];
  daysInPipeline: number;
  daysInCurrentStage: number;
  firstContactDate: string;
  lastContactDate: string;
  closedDate?: string;
  closedWonDate?: string;
  closedLostDate?: string;
}

export interface StageTransition {
  stage: PipelineStage;
  timestamp: string;
  daysInPreviousStage: number;
  notes?: string;
}

export interface DealAnalytics {
  averageDealDuration: number;
  averageStageDuration: Record<PipelineStage, number>;
  conversionRates: Record<PipelineStage, number>;
  stageVelocity: Record<PipelineStage, number>;
  agingAnalysis: {
    under30Days: number;
    days30to60: number;
    days60to90: number;
    over90Days: number;
  };
  monthlyTrends: Array<{
    month: string;
    dealsCreated: number;
    dealsClosed: number;
    averageDuration: number;
    totalValue: number;
  }>;
  ownerPerformance: Array<{
    owner: Owner;
    dealsCreated: number;
    dealsClosed: number;
    averageDuration: number;
    totalValue: number;
    conversionRate: number;
  }>;
}

export interface PipelineMetrics {
  totalLeads: number;
  qualifiedLeads: number;
  conversionRate: number;
  averageDealSize: number;
  totalPipelineValue: number;
  stageDistribution: Record<PipelineStage, number>;
  monthlyTarget: number;
  monthlyActual: number;
  topPerformers: Array<{
    owner: Owner;
    deals: number;
    value: number;
  }>;
}