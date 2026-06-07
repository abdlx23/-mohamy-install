export enum CaseStatus {
  Ongoing = 'قيد التداول',
  Closed = 'محكوم',
  Exposure = 'التعرض',
  Appealed = 'مستأنفة',
  Cassation = 'النقض',
}

export enum CaseType {
  Civil = 'مدني',
  Criminal = 'جنائي',
  Commercial = 'تجاري',
  Family = 'أسري',
  Administrative = 'إداري',
}

export interface Hearing {
  date: string;
  description: string;
}

export interface Judgment {
  ruling: string;
  isFavorable?: boolean;
}

export interface Case {
  id: string;
  sequentialId: number;
  caseNumber: string;
  client: string;
  clientPhone?: string;
  opponent: string;
  type: CaseType;
  status: CaseStatus;
  openingDate: string;
  closingDate?: string;
  hearings: Hearing[];
  judgment: Judgment | null;
  executionId?: string;
  notificationId?: string;
  appealNotificationId?: string;
  totalFee?: number;
  judgmentDate?: string;
  initialJudgmentNumber?: string;
  presidingJudge?: string;
  courtName?: string;
  
  exposureFileNumber?: string;
  exposureDate?: string;
  exposureJudgmentNumber?: string;
  exposureJudgmentRuling?: string;
  exposureJudgmentDate?: string;

  appealFileNumber?: string;
  appealDate?: string;
  // Fix: Add missing 'appealJudgmentNumber' property to the Case interface.
  appealJudgmentNumber?: string;
  appealRuling?: string;
  appealDecisionDate?: string;
  
  cassationFileNumber?: string;
  cassationDate?: string;
  cassationDecisionNumber?: string;
  cassationRuling?: string;
  cassationDecisionDate?: string;
}

export interface Payment {
  id: string;
  caseId: string;
  amount: number;
  date: string;
  description: string;
}

// --- Execution Types ---

export enum ExecutionStatus {
    New = 'جديد',
    InProgress = 'قيد التنفيذ',
    Completed = 'منفذ',
    Suspended = 'موقوف'
}

export interface ExecutionStep {
    date: string;
    description: string;
}

export interface ExecutionProcedure {
    id: string;
    caseId: string;
    executionNumber: string;
    status: ExecutionStatus;
    startDate: string;
    steps: ExecutionStep[];
    commissioner?: string;
}

// --- Notification Types ---

export enum NotificationStatus {
    New = 'جديد',
    InProgress = 'قيد التبليغ',
    Completed = 'تم التبليغ',
    Failed = 'تعذر التبليغ'
}

export interface NotificationStep {
    date: string;
    description: string;
}

export interface NotificationProcedure {
    id: string;
    caseId: string;
    notificationNumber: string;
    status: NotificationStatus;
    startDate: string;
    steps: NotificationStep[];
    commissioner?: string;
}

export const JUDICIAL_COMMISSIONERS = [
  'كريمة بوتغبالت',
  'فيريد النفسي',
  'احمد الحجاوي',
  'مريم اليماني',
  'جواد النقاب',
  'ادريس الهشمي',
  'عبد الخالق الادريسي',
];