
const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export const toArabicDigits = (value: string | number): string => {
  return String(value).replace(/[0-9]/g, (digit) => arabicDigits[parseInt(digit)]);
};
