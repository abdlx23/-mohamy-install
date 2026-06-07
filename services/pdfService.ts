import jsPDF from 'jspdf';
// Fix: Import autoTable function directly to avoid TypeScript errors with the jsPDF plugin.
import autoTable from 'jspdf-autotable';
import { amiriFont } from './AmiriFont';

// Fix: The original code used `doc.autoTable()`, which caused a TypeScript error because the `autoTable`
// method was not recognized on the jsPDF type. This is a common issue with libraries that augment
// module prototypes. The fix is to switch to the functional usage of `jspdf-autotable` by importing
// the `autoTable` function directly and passing the `doc` instance as the first argument. This avoids
// the type augmentation problem and is a more robust approach.

export const generatePdf = (
    title: string,
    subtitle: string,
    headers: string[],
    body: (string | number)[][]
) => {
    const doc = new jsPDF();

    // Add the Amiri font for Arabic support
    doc.addFileToVFS('Amiri-Regular.ttf', amiriFont);
    doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
    doc.setFont('Amiri');

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const today = new Date().toLocaleDateString('en-CA');
    const fileName = `${title.replace(/\s/g, '_')}_${today}.pdf`;

    // --- HEADER ---
    doc.setFontSize(16);
    doc.text('مكتب المحامي', pageWidth - 20, 15, { align: 'right' });
    doc.setFontSize(12);
    doc.text(title, pageWidth - 20, 22, { align: 'right' });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(subtitle, pageWidth - 20, 28, { align: 'right' });

    // --- TABLE ---
    // Fix: Use the autoTable function, passing the doc instance to it.
    autoTable(doc, {
        head: [headers],
        body: body,
        startY: 35,
        theme: 'grid',
        headStyles: {
            font: 'Amiri',
            fontStyle: 'normal',
            halign: 'center',
            fillColor: [41, 128, 185],
        },
        styles: {
            font: 'Amiri',
            fontStyle: 'normal',
            halign: 'right',
        },
        didParseCell: (data) => {
            if (data.section === 'body' || data.section === 'head') {
                data.cell.styles.halign = 'right';
            }
        },
    });

    // --- FOOTER ---
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        // Page number
        doc.text(`صفحة ${i} من ${pageCount}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
        // Generation date
        doc.text(`تاريخ الإنشاء: ${today}`, 20, pageHeight - 10);
    }

    doc.save(fileName);
};

export const generateServicesAndPricingPdf = () => {
    const doc = new jsPDF();

    // Add the Amiri font for Arabic support
    doc.addFileToVFS('Amiri-Regular.ttf', amiriFont);
    doc.addFont('Amiri-Regular.ttf', 'Amiri', 'normal');
    doc.setFont('Amiri');

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const today = new Date().toLocaleDateString('en-CA');
    const fileName = `عرض_خدمات_الموقع_والسعر_${today}.pdf`;

    // --- TOP BANNER ---
    doc.setFillColor(41, 128, 185); // primary blue
    doc.rect(0, 0, pageWidth, 25, 'F');
    
    // Title inside banner
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text('عرض الخدمات وسعر البرنامج', pageWidth - 20, 16, { align: 'right' });

    // --- SUBTITLE & INTRO ---
    doc.setFontSize(12);
    doc.setTextColor(80, 80, 80);
    doc.text('نظام إدارة مكتب المحاماة المتكامل (PWA)', pageWidth - 20, 35, { align: 'right' });

    doc.setFontSize(10);
    doc.setTextColor(50, 50, 50);
    const introText = 'يسرنا أن نقدم لكم عرضاً تفصيلياً لأهم الخدمات والوظائف التي يوفرها نظام إدارة مكتب المحاماة المتكامل، المصمم لتسهيل وتنظيم العمل اليومي للمحامين ومساعديهم بكفاءة ودقة عالية.';
    const splitIntro = doc.splitTextToSize(introText, pageWidth - 40);
    doc.text(splitIntro, pageWidth - 20, 45, { align: 'right' });

    const introHeight = splitIntro.length * 6;
    const tableStartY = 48 + introHeight;

    // --- FEATURES TABLE ---
    const headers = ['الوصف والتفاصيل', 'الخدمة / الميزة'];
    const body = [
      ['تنظيم شامل لملفات الموكلين والخصوم بمختلف الحالات (قيد التداول، محكوم، التعرض، استئناف، نقض) مع أرشفة التواريخ والمحاكم والمفوضين.', 'إدارة القضايا الشاملة'],
      ['تتبع دقيق لجدول الجلسات اليومية والمستقبلية، مع إمكانية إرسال تذكير فوري ومخصص للعميل عبر الواتساب بنقرة واحدة.', 'جدول الجلسات الذكي'],
      ['تتبع مسار التبليغات القضائية وإجراءات التنفيذ مع المفوضين القضائيين خطوة بخطوة وتوثيق تواريخ الإجراءات.', 'ملفات التبليغ والتنفيذ'],
      ['حساب الأتعاب الإجمالية، الدفعات المقدمة، والمتبقي بذمة الموكلين، مع سجل مفصل لكل دفعة وتاريخها ووصفها.', 'الإدارة المالية الدقيقة'],
      ['عرض رسوم بيانية توضيحية لتوزيع القضايا حسب النوع وحجم الإيرادات، مع إمكانية تصدير تقارير PDF مخصصة.', 'التقارير والإحصائيات'],
      ['إمكانية تثبيت التطبيق مباشرة كـ PWA على الهاتف أو الحاسوب، والعمل بكامل وظائفه دون الحاجة لاتصال بالإنترنت.', 'العمل دون اتصال (PWA)']
    ];

    autoTable(doc, {
      head: [headers],
      body: body,
      startY: tableStartY,
      theme: 'grid',
      headStyles: {
        font: 'Amiri',
        fontStyle: 'normal',
        halign: 'right',
        fillColor: [41, 128, 185],
        textColor: [255, 255, 255]
      },
      styles: {
        font: 'Amiri',
        fontStyle: 'normal',
        halign: 'right',
        fontSize: 9.5,
        cellPadding: 3.5
      },
      columnStyles: {
        0: { cellWidth: pageWidth - 80 },
        1: { cellWidth: 40, fontStyle: 'normal' }
      }
    });

    // --- PRICING CALLOUT BOX ---
    const lastY = (doc as any).lastAutoTable?.finalY || 160;
    const boxStartY = lastY + 10;

    doc.setFillColor(245, 247, 250); // light gray background
    doc.rect(20, boxStartY, pageWidth - 40, 42, 'F');
    doc.setDrawColor(41, 128, 185);
    doc.setLineWidth(0.5);
    doc.rect(20, boxStartY, pageWidth - 40, 42, 'D');

    // Title inside the box
    doc.setFontSize(11);
    doc.setTextColor(41, 128, 185);
    doc.text('القيمة الاستثمارية وثمن بيع النظام:', pageWidth - 25, boxStartY + 7, { align: 'right' });

    // Price highlight
    doc.setFontSize(13);
    doc.setTextColor(231, 76, 60); // red color for price
    doc.text('2000 درهم مغربي (2000 MAD) فقط لا غير', pageWidth - 25, boxStartY + 15, { align: 'right' });

    // Details inside the box
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    const priceDetails = 'يشمل هذا السعر: تسليم النسخة الكاملة من البرنامج (كود المصدر جاهز للتثبيت)، إعداد وتهيئة النظام للعمل كـ PWA على هواتفكم وحواسيبكم، تدريب أولي على الاستخدام، مع دعم فني مجاني لمدة 3 أشهر لضمان التشغيل السلس.';
    const splitPriceDetails = doc.splitTextToSize(priceDetails, pageWidth - 50);
    doc.text(splitPriceDetails, pageWidth - 25, boxStartY + 22, { align: 'right' });

    // --- FOOTER ---
    doc.setDrawColor(220, 220, 220);
    doc.setLineWidth(0.2);
    doc.line(20, pageHeight - 15, pageWidth - 20, pageHeight - 15);

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('نظام إدارة مكتب المحاماة PWA - عرض الخدمات والأسعار', pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text(`تاريخ العرض: ${today}`, 20, pageHeight - 10);

    doc.save(fileName);
};
