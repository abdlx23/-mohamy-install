import { GoogleGenAI } from "@google/genai";
import type { Case, Payment } from '../types';

let ai: GoogleGenAI | null = null;

// Lazily initialize the GoogleGenAI client to prevent app crash on startup
// if the API key is not available in the environment.
const getAiClient = (): GoogleGenAI | null => {
    if (ai) {
        return ai;
    }
    
    const API_KEY = process.env.API_KEY;
    if (API_KEY) {
        ai = new GoogleGenAI({ apiKey: API_KEY });
        return ai;
    } else {
        console.warn("Gemini API key not found. AI features will be disabled.");
        return null;
    }
};

export const generateMonthlyReport = async (cases: Case[], payments: Payment[]): Promise<string> => {
    const gemini = getAiClient();
    if (!gemini) {
        return "خدمة الذكاء الاصطناعي غير متاحة. يرجى التأكد من إعداد مفتاح API الخاص بـ Gemini.";
    }

  const recentCases = cases.filter(c => new Date(c.openingDate) > new Date(new Date().setMonth(new Date().getMonth() - 1)));
  const recentPayments = payments.filter(p => new Date(p.date) > new Date(new Date().setMonth(new Date().getMonth() - 1)));

  const prompt = `
    أنت مستشار خبير في إدارة مكاتب المحاماة. بناءً على بيانات الأداء للشهر الماضي، قدم تقريرًا تحليليًا موجزًا ومهنيًا.
    
    البيانات:
    - القضايا الجديدة: ${JSON.stringify(recentCases.map(c => ({ type: c.type, status: c.status })))}
    - المدفوعات المستلمة: ${JSON.stringify(recentPayments.map(p => ({ amount: p.amount, date: p.date })))}
    - إجمالي الدخل الشهري: ${recentPayments.reduce((acc, p) => acc + p.amount, 0)} درهم
    
    الرجاء تحليل البيانات وتقديم تقرير يتضمن النقاط التالية:
    1.  **ملخص الأداء العام:** نظرة عامة سريعة على نشاط المكتب هذا الشهر.
    2.  **التحليل المالي:** تقييم الدخل المحقق ومصادره.
    3.  **تحليل القضايا:** ما هي أنواع القضايا الأكثر شيوعًا هذا الشهر؟
    4.  **توصيات استراتيجية:** قدم 2-3 توصيات قابلة للتنفيذ لتحسين الأداء في الشهر القادم.
    
    اجعل التقرير منظمًا وسهل القراءة باستخدام العناوين والنقاط. استخدم الدرهم المغربي كعملة في التقرير.
  `;

  try {
    const response = await gemini.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
    });
    // Fix: Providing a fallback string to satisfy the Promise<string> return type
    return response.text || "حدث خطأ: لم يتم إرجاع أي نص من الذكاء الاصطناعي.";
  } catch (error) {
    console.error("Error generating report with Gemini:", error);
    return "حدث خطأ أثناء إنشاء التقرير. يرجى المحاولة مرة أخرى لاحقًا.";
  }
};