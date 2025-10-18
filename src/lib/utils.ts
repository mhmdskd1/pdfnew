import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'EUR'): string {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
  }).format(amount);
}

// Format date
export function formatDate(date: Date | string, format: 'short' | 'long' | 'datetime' = 'short'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: format === 'long' ? 'long' : '2-digit',
    day: '2-digit',
  };

  if (format === 'datetime') {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }

  return new Intl.DateTimeFormat('ar-SA', options).format(dateObj);
}

// Calculate VAT
export function calculateVAT(amount: number, vatRate: number): {
  amountWithoutVat: number;
  vatAmount: number;
  totalAmount: number;
} {
  if (vatRate === -1) {
    // Verlicht case - no VAT calculation
    return {
      amountWithoutVat: amount,
      vatAmount: 0,
      totalAmount: amount,
    };
  }

  const amountWithoutVat = amount / (1 + vatRate / 100);
  const vatAmount = amount - amountWithoutVat;
  
  return {
    amountWithoutVat: Math.round(amountWithoutVat * 100) / 100,
    vatAmount: Math.round(vatAmount * 100) / 100,
    totalAmount: amount,
  };
}

// Generate invoice number
export function generateInvoiceNumber(prefix: string, lastNumber: number): string {
  const newNumber = lastNumber + 1;
  return `${prefix}${newNumber.toString().padStart(4, '0')}`;
}

// Validate IBAN
export function validateIBAN(iban: string): boolean {
  const cleanIban = iban.replace(/\s/g, '').toUpperCase();
  
  if (cleanIban.length < 15 || cleanIban.length > 34) {
    return false;
  }
  
  // Move first 4 characters to end
  const rearranged = cleanIban.slice(4) + cleanIban.slice(0, 4);
  
  // Replace letters with numbers
  const numberString = rearranged.replace(/[A-Z]/g, (char) => 
    (char.charCodeAt(0) - 55).toString()
  );
  
  // Calculate mod 97
  let remainder = '';
  for (let i = 0; i < numberString.length; i++) {
    remainder = (parseInt(remainder + numberString[i]) % 97).toString();
  }
  
  return parseInt(remainder) === 1;
}

// Validate Dutch BTW number
export function validateBTW(btwNumber: string): boolean {
  const clean = btwNumber.replace(/\s/g, '').toUpperCase();
  
  if (!clean.startsWith('NL') || clean.length !== 12) {
    return false;
  }
  
  const digits = clean.slice(2, 11);
  const checkDigit = parseInt(clean.slice(11));
  
  if (!/^\d{9}$/.test(digits)) {
    return false;
  }
  
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    sum += parseInt(digits[i]) * (9 - i);
  }
  
  const remainder = sum % 11;
  const expectedCheck = remainder < 2 ? remainder : 11 - remainder;
  
  return checkDigit === expectedCheck;
}

// Validate Dutch KVK number
export function validateKVK(kvkNumber: string): boolean {
  const clean = kvkNumber.replace(/\s/g, '');
  return /^\d{8}$/.test(clean);
}

// File size formatter
export function formatFileSize(bytes: number): string {
  const sizes = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
  if (bytes === 0) return '0 بايت';
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

// Debounce function
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

// Deep clone object
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime()) as any;
  if (obj instanceof Array) return obj.map(item => deepClone(item)) as any;
  if (typeof obj === 'object') {
    const clonedObj = {} as any;
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
  return obj;
}

// Generate random string
export function generateRandomString(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// Percentage calculation
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100 * 100) / 100;
}

// Arabic number formatter
export function formatArabicNumber(num: number): string {
  const arabicDigits = '٠١٢٣٤٥٦٧٨٩';
  return num.toString().replace(/[0-9]/g, (digit) => arabicDigits[parseInt(digit)]);
}

// Sort array by multiple criteria
export function sortBy<T>(
  array: T[],
  ...sortKeys: Array<keyof T | ((item: T) => any)>
): T[] {
  return array.sort((a, b) => {
    for (const key of sortKeys) {
      const aVal = typeof key === 'function' ? key(a) : a[key];
      const bVal = typeof key === 'function' ? key(b) : b[key];
      
      if (aVal < bVal) return -1;
      if (aVal > bVal) return 1;
    }
    return 0;
  });
}

// Convert base64 to blob
export function base64ToBlob(base64: string, contentType: string = ''): Blob {
  const byteCharacters = atob(base64);
  const byteNumbers = new Array(byteCharacters.length);
  
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: contentType });
}

// Download file
export function downloadFile(data: Blob | string, filename: string, type: string = 'text/plain'): void {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

// Check if user has permission
export function hasPermission(userPermissions: string[], requiredPermission: string): boolean {
  return userPermissions.includes(requiredPermission) || userPermissions.includes('admin');
}

// Calculate invoice totals
export function calculateInvoiceTotals(amount: number, vatRate: number, ourPercentage: number = 0, theirPercentage: number = 0) {
  const vatCalculation = calculateVAT(amount, vatRate);
  
  let ourProfit = 0;
  let theirAmount = 0;
  
  if (vatRate === -1) {
    // Verlicht case - calculate from total amount
    ourProfit = (amount * ourPercentage) / 100;
    theirAmount = amount - ourProfit;
  } else if (vatRate === 0) {
    // No VAT - full amount goes to intermediary
    theirAmount = vatCalculation.amountWithoutVat;
    ourProfit = 0;
  } else {
    // Regular VAT calculation
    ourProfit = (vatCalculation.amountWithoutVat * ourPercentage) / 100;
    theirAmount = vatCalculation.amountWithoutVat - ourProfit;
  }
  
  return {
    ...vatCalculation,
    ourProfit: Math.round(ourProfit * 100) / 100,
    theirAmount: Math.round(theirAmount * 100) / 100,
  };
}

// API request helper
export async function apiRequest<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<{ data: T; success: boolean; message?: string }> {
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'حدث خطأ في الطلب');
    }

    return result;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
}