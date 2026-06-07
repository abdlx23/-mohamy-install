import * as XLSX from 'xlsx';
import type { Case, Payment, ExecutionProcedure, NotificationProcedure } from '../types';

export const exportDataToExcel = (
    cases: Case[], 
    payments: Payment[], 
    executions: ExecutionProcedure[],
    notifications: NotificationProcedure[]
) => {
    // 1. Prepare Cases data with IDs for re-import
    const casesData = cases.map(c => ({
        'id': c.id,
        'executionId': c.executionId ?? '',
        'notificationId': c.notificationId ?? '',
        'appealNotificationId': c.appealNotificationId ?? '',
        'الرقم التتابعي': c.sequentialId,
        'رقم القضية': c.caseNumber,
        'الموكل': c.client,
        'هاتف الموكل': c.clientPhone ?? '',
        'الخصم': c.opponent,
        'النوع': c.type,
        'اسم المحكمة': c.courtName ?? '',
        'القاضي المقرر': c.presidingJudge ?? '',
        'الحالة': c.status,
        'تاريخ الفتح': c.openingDate,
        'تاريخ الإغلاق': c.closingDate ?? 'N/A',
        'الجلسات': c.hearings.map(h => `${h.date}: ${h.description}`).join('\n'),
        'الأتعاب الإجمالية': c.totalFee,
        // Judgment details
        'تاريخ الحكم': c.judgmentDate ?? 'N/A',
        'رقم الحكم الابتدائي': c.initialJudgmentNumber ?? '',
        'منطوق الحكم الابتدائي': c.judgment?.ruling ?? '',
        'لصالح الموكل': c.judgment?.isFavorable === undefined ? '' : (c.judgment.isFavorable ? 'نعم' : 'لا'),
        // Exposure details
        'رقم ملف التعرض': c.exposureFileNumber ?? '',
        'تاريخ التعرض': c.exposureDate ?? '',
        'رقم حكم التعرض': c.exposureJudgmentNumber ?? '',
        'تاريخ حكم التعرض': c.exposureJudgmentDate ?? '',
        'منطوق حكم التعرض': c.exposureJudgmentRuling ?? '',
        // Appeal details
        'رقم الملف الاستئنافي': c.appealFileNumber ?? '',
        'تاريخ الاستئناف': c.appealDate ?? '',
        'رقم القرار الاستئنافي': c.appealJudgmentNumber ?? '',
        'تاريخ قرار الاستئناف': c.appealDecisionDate ?? '',
        'منطوق قرار الاستئناف': c.appealRuling ?? '',
        // Cassation details
        'رقم ملف النقض': c.cassationFileNumber ?? '',
        'تاريخ النقض': c.cassationDate ?? '',
        'رقم قرار النقض': c.cassationDecisionNumber ?? '',
        'تاريخ قرار النقض': c.cassationDecisionDate ?? '',
        'منطوق قرار النقض': c.cassationRuling ?? '',
    }));

    // 2. Prepare Payments data with IDs for re-import
    const paymentsData = payments.map(p => {
        const relatedCase = cases.find(c => c.id === p.caseId);
        return {
            'id': p.id,
            'caseId': p.caseId,
            'رقم القضية': relatedCase?.caseNumber ?? 'N/A',
            'الموكل': relatedCase?.client ?? 'N/A',
            'تاريخ الدفعة': p.date,
            'المبلغ': p.amount,
            'الوصف': p.description,
        };
    });

    // 3. Prepare Executions data with IDs for re-import
    const executionsData = executions.map(e => {
        const relatedCase = cases.find(c => c.id === e.caseId);
        return {
            'id': e.id,
            'caseId': e.caseId,
            'رقم ملف التنفيذ': e.executionNumber,
            'رقم القضية': relatedCase?.caseNumber ?? 'N/A',
            'الموكل': relatedCase?.client ?? 'N/A',
            'المفوض القضائي': e.commissioner ?? '',
            'الحالة': e.status,
            'تاريخ البدء': e.startDate,
            'الخطوات الإجرائية': e.steps.map(s => `${s.date}: ${s.description}`).join('\n'),
        };
    });

    // 4. Prepare Notifications data with IDs for re-import
    const notificationsData = notifications.map(n => {
        const relatedCase = cases.find(c => c.id === n.caseId);
        const notificationType = (relatedCase && relatedCase.appealNotificationId === n.id) 
            ? 'قرار استئنافي' 
            : 'حكم ابتدائي';
        return {
            'id': n.id,
            'caseId': n.caseId,
            'رقم ملف التبليغ': n.notificationNumber,
            'نوع التبليغ': notificationType,
            'رقم القضية': relatedCase?.caseNumber ?? 'N/A',
            'الموكل': relatedCase?.client ?? 'N/A',
            'المفوض القضائي': n.commissioner ?? '',
            'الحالة': n.status,
            'تاريخ البدء': n.startDate,
            'إجراءات التبليغ': n.steps.map(s => `${s.date}: ${s.description}`).join('\n'),
        };
    });

    // Create worksheets
    const casesWs = XLSX.utils.json_to_sheet(casesData);
    const paymentsWs = XLSX.utils.json_to_sheet(paymentsData);
    const executionsWs = XLSX.utils.json_to_sheet(executionsData);
    const notificationsWs = XLSX.utils.json_to_sheet(notificationsData);
    
    // Set column widths
    const setColWidths = (ws: XLSX.WorkSheet, data: any[]) => {
        if (data.length === 0) return;
        const objectMaxLength: number[] = [];
        Object.keys(data[0]).forEach((key) => {
            // Hide ID columns
            if (['id', 'caseId', 'executionId', 'notificationId', 'appealNotificationId'].includes(key)) {
                objectMaxLength.push(0);
            } else {
                 objectMaxLength.push(
                    Math.max(
                        ...data.map((obj) => (obj[key] ? String(obj[key]).length : 0)),
                        key.length
                    ) + 5
                );
            }
        });
        ws['!cols'] = objectMaxLength.map((wch, index) => {
            const key = Object.keys(data[0])[index];
             if (['id', 'caseId', 'executionId', 'notificationId', 'appealNotificationId'].includes(key)) {
                return { hidden: true };
            }
            return { wch };
        });
    };

    setColWidths(casesWs, casesData);
    setColWidths(paymentsWs, paymentsData);
    setColWidths(executionsWs, executionsData);
    setColWidths(notificationsWs, notificationsData);

    // Create workbook and append sheets
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, casesWs, 'القضايا');
    XLSX.utils.book_append_sheet(wb, paymentsWs, 'الدفعات');
    XLSX.utils.book_append_sheet(wb, executionsWs, 'ملفات التنفيذ');
    XLSX.utils.book_append_sheet(wb, notificationsWs, 'ملفات التبليغ');

    // Generate and download the file
    const today = new Date().toISOString().split('T')[0];
    XLSX.writeFile(wb, `بيانات_مكتب_المحامي_${today}.xlsx`);
};