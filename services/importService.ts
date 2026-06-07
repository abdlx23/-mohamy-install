import * as XLSX from 'xlsx';
import type { Case, Payment, ExecutionProcedure, NotificationProcedure, Hearing, ExecutionStep, NotificationStep, Judgment } from '../types';
import { CaseStatus, CaseType, ExecutionStatus, NotificationStatus } from '../types';

// Helper to safely convert value to string, returning an empty string for null/undefined
const safeString = (val: any): string => (val !== null && val !== undefined) ? String(val) : '';

// Helper to parse dates which might be numbers (Excel dates) or strings
const parseDate = (dateValue: any): string | undefined => {
    if (!dateValue || dateValue === 'N/A') return undefined;
    let date: Date | null = null;
    
    // Check if it's an Excel serial date number
    if (typeof dateValue === 'number' && dateValue > 1) {
        const excelEpoch = new Date(1899, 11, 30);
        date = new Date(excelEpoch.getTime() + dateValue * 86400000);
    } 
    // Check if it's a valid date string or Date object
    else if (dateValue) {
        const parsed = new Date(dateValue);
        if (!isNaN(parsed.getTime())) {
            date = parsed;
        }
    }
    
    if (date && !isNaN(date.getTime())) {
        // Adjust for timezone offset before converting to ISO string to maintain the correct local date
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        return date.toISOString().split('T')[0];
    }
    
    return undefined; // Return undefined if parsing fails
};


export const importDataFromExcel = async (file: File): Promise<{
  cases: Case[];
  payments: Payment[];
  executions: ExecutionProcedure[];
  notifications: NotificationProcedure[];
}> => {
  const arrayBuffer = await file.arrayBuffer();
  const wb = XLSX.read(arrayBuffer, { type: 'array' });

  const cases: Case[] = [];
  const payments: Payment[] = [];
  const executions: ExecutionProcedure[] = [];
  const notifications: NotificationProcedure[] = [];

  // Parse Cases
  const casesSheet = wb.Sheets['القضايا'];
  if (casesSheet) {
    const rawCases = XLSX.utils.sheet_to_json(casesSheet);
    rawCases.forEach((row: any) => {
      const hearings: Hearing[] = safeString(row['الجلسات']).split('\n').filter(Boolean).map((line: string) => {
        const parts = line.split(': ');
        return { date: parseDate(parts[0]) || new Date().toISOString().split('T')[0], description: parts.slice(1).join(': ') };
      });
      
      const initialRuling = safeString(row['منطوق الحكم الابتدائي']);
      const isFavorableText = safeString(row['لصالح الموكل']);
      const isFavorable = isFavorableText === 'نعم' ? true : (isFavorableText === 'لا' ? false : undefined);
      
      let judgment: Judgment | null = null;
      if (initialRuling) {
        judgment = { ruling: initialRuling, isFavorable: isFavorable };
      }

      cases.push({
        id: safeString(row['id']),
        sequentialId: Number(row['الرقم التتابعي']),
        caseNumber: safeString(row['رقم القضية']),
        client: safeString(row['الموكل']),
        clientPhone: safeString(row['هاتف الموكل']) || undefined,
        opponent: safeString(row['الخصم']),
        type: row['النوع'] as CaseType,
        status: row['الحالة'] as CaseStatus,
        openingDate: parseDate(row['تاريخ الفتح']) || new Date().toISOString().split('T')[0],
        closingDate: parseDate(row['تاريخ الإغلاق']),
        hearings: hearings,
        judgment: judgment,
        executionId: safeString(row['executionId']) || undefined,
        notificationId: safeString(row['notificationId']) || undefined,
        appealNotificationId: safeString(row['appealNotificationId']) || undefined,
        totalFee: Number(row['الأتعاب الإجمالية']) || undefined,
        judgmentDate: parseDate(row['تاريخ الحكم']),
        initialJudgmentNumber: safeString(row['رقم الحكم الابتدائي']) || undefined,
        courtName: safeString(row['اسم المحكمة']) || undefined,
        presidingJudge: safeString(row['القاضي المقرر']) || undefined,
        exposureFileNumber: safeString(row['رقم ملف التعرض']) || undefined,
        exposureDate: parseDate(row['تاريخ التعرض']),
        exposureJudgmentNumber: safeString(row['رقم حكم التعرض']) || undefined,
        exposureJudgmentDate: parseDate(row['تاريخ حكم التعرض']),
        exposureJudgmentRuling: safeString(row['منطوق حكم التعرض']) || undefined,
        appealFileNumber: safeString(row['رقم الملف الاستئنافي']) || undefined,
        appealDate: parseDate(row['تاريخ الاستئناف']),
        appealJudgmentNumber: safeString(row['رقم القرار الاستئنافي']) || undefined,
        appealDecisionDate: parseDate(row['تاريخ قرار الاستئناف']),
        appealRuling: safeString(row['منطوق قرار الاستئناف']) || undefined,
        cassationFileNumber: safeString(row['رقم ملف النقض']) || undefined,
        cassationDate: parseDate(row['تاريخ النقض']),
        cassationDecisionNumber: safeString(row['رقم قرار النقض']) || undefined,
        cassationDecisionDate: parseDate(row['تاريخ قرار النقض']),
        cassationRuling: safeString(row['منطوق قرار النقض']) || undefined,
      });
    });
  }

  // Parse Payments
  const paymentsSheet = wb.Sheets['الدفعات'];
  if (paymentsSheet) {
    const rawPayments = XLSX.utils.sheet_to_json(paymentsSheet);
    rawPayments.forEach((row: any) => {
      payments.push({
        id: safeString(row['id']),
        caseId: safeString(row['caseId']),
        amount: Number(row['المبلغ']),
        date: parseDate(row['تاريخ الدفعة']) || new Date().toISOString().split('T')[0],
        description: safeString(row['الوصف']),
      });
    });
  }

  // Parse Executions
  const executionsSheet = wb.Sheets['ملفات التنفيذ'];
  if (executionsSheet) {
    const rawExecutions = XLSX.utils.sheet_to_json(executionsSheet);
    rawExecutions.forEach((row: any) => {
      const steps: ExecutionStep[] = safeString(row['الخطوات الإجرائية']).split('\n').filter(Boolean).map((line: string) => {
        const parts = line.split(': ');
        return { date: parseDate(parts[0]) || new Date().toISOString().split('T')[0], description: parts.slice(1).join(': ') };
      });
      executions.push({
        id: safeString(row['id']),
        caseId: safeString(row['caseId']),
        executionNumber: safeString(row['رقم ملف التنفيذ']),
        status: row['الحالة'] as ExecutionStatus,
        startDate: parseDate(row['تاريخ البدء']) || new Date().toISOString().split('T')[0],
        steps: steps,
        commissioner: safeString(row['المفوض القضائي']) || undefined,
      });
    });
  }

  // Parse Notifications
  const notificationsSheet = wb.Sheets['ملفات التبليغ'];
  if (notificationsSheet) {
    const rawNotifications = XLSX.utils.sheet_to_json(notificationsSheet);
    rawNotifications.forEach((row: any) => {
      const steps: NotificationStep[] = safeString(row['إجراءات التبليغ']).split('\n').filter(Boolean).map((line: string) => {
        const parts = line.split(': ');
        return { date: parseDate(parts[0]) || new Date().toISOString().split('T')[0], description: parts.slice(1).join(': ') };
      });
      notifications.push({
        id: safeString(row['id']),
        caseId: safeString(row['caseId']),
        notificationNumber: safeString(row['رقم ملف التبليغ']),
        status: row['الحالة'] as NotificationStatus,
        startDate: parseDate(row['تاريخ البدء']) || new Date().toISOString().split('T')[0],
        steps: steps,
        commissioner: safeString(row['المفوض القضائي']) || undefined,
      });
    });
  }
  
  return { cases, payments, executions, notifications };
};