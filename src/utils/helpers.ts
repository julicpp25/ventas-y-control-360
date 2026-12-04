/**
 * Parses spoken Spanish numbers and amounts into float values.
 * Handles patterns like "diez con cincuenta", "cien", "50", "tres y medio", etc.
 */
export function parseSpokenAmount(text: string): number | null {
  const clean = text.toLowerCase().trim();

  // Direct number check (e.g. "120.50" or "120,50" or "120")
  const directMatch = clean.match(/(\d+([.,]\d+)?)/);
  if (directMatch && clean.length < 15 && !clean.includes(' con ') && !clean.includes(' y ')) {
    const val = parseFloat(clean.replace(',', '.'));
    if (!isNaN(val)) return val;
  }

  // Word number map
  const units: Record<string, number> = {
    'un': 1, 'uno': 1, 'una': 1, 'dos': 2, 'tres': 3, 'cuatro': 4, 'cinco': 5,
    'seis': 6, 'siete': 7, 'ocho': 8, 'nueve': 9, 'diez': 10,
    'once': 11, 'doce': 12, 'trece': 13, 'catorce': 14, 'quince': 15,
    'dieciseis': 16, 'diecisiete': 17, 'dieciocho': 18, 'diecinueve': 19,
    'veinte': 20, 'veintiuno': 21, 'veintidos': 22, 'veintitres': 23, 'veinticuatro': 24,
    'veinticinco': 25, 'veintiseis': 26, 'veintisiete': 27, 'veintiocho': 28, 'veintinueve': 29,
    'treinta': 30, 'cuarenta': 40, 'cincuenta': 50, 'sesenta': 60,
    'setenta': 70, 'ochenta': 80, 'noventa': 90, 'cien': 100, 'ciento': 100,
    'doscientos': 200, 'trescientos': 300, 'cuatrocientos': 400, 'quinientos': 500,
    'seiscientos': 600, 'setecientos': 700, 'ochocientos': 800, 'novecientos': 900,
    'mil': 1000
  };

  // Check for "X con Y" or "X y Y" (cents)
  let integerPart = 0;
  let decimalPart = 0;

  let separator = '';
  if (clean.includes(' con ')) separator = ' con ';
  else if (clean.includes(' y ')) separator = ' y ';

  if (separator) {
    const parts = clean.split(separator);
    integerPart = parseWordsToNumber(parts[0], units);
    decimalPart = parseWordsToNumber(parts[1], units);
    if (decimalPart > 0 && decimalPart < 1) {
      // already parsed fraction
    } else if (decimalPart >= 10 && decimalPart < 100) {
      decimalPart = decimalPart / 100;
    } else if (decimalPart > 0 && decimalPart < 10) {
      decimalPart = decimalPart / 10;
    }
    return Math.round((integerPart + decimalPart) * 100) / 100;
  }

  const result = parseWordsToNumber(clean, units);
  return result > 0 ? result : null;
}

function parseWordsToNumber(text: string, units: Record<string, number>): number {
  const words = text.replace(/[^a-záéíóúñ\s]/gi, '').split(/\s+/);
  let total = 0;
  let current = 0;

  for (const w of words) {
    if (units[w] !== undefined) {
      const val = units[w];
      if (val === 1000) {
        total += (current === 0 ? 1 : current) * 1000;
        current = 0;
      } else if (val === 100) {
        current += 100;
      } else {
        current += val;
      }
    } else {
      // Check numeric digit inside
      const num = parseFloat(w);
      if (!isNaN(num)) {
        current += num;
      }
    }
  }
  return total + current;
}

/**
 * Text-to-speech helper
 */
export function speakText(text: string) {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  }
}

/**
 * Generates WhatsApp share text for orders
 */
export function generateWhatsAppOrderText(order: {
  customerName: string;
  items: { quantity: number; name: string; price: number; completed: boolean }[];
  totalAmount: number;
  paymentStatus: string;
}): string {
  const itemsList = order.items
    .map(i => `• ${i.quantity}x ${i.name} - $${(i.price * i.quantity).toFixed(2)}`)
    .join('\n');

  const statusText = order.paymentStatus === 'paid' ? '✅ PAGADO' : '⏳ FIADO / POR COBRAR';

  return encodeURIComponent(
    `🍽️ *RESUMEN DE PEDIDO* - ${order.customerName}\n\n` +
    `${itemsList}\n\n` +
    `💰 *Total:* $${order.totalAmount.toFixed(2)}\n` +
    `📌 *Estado de Pago:* ${statusText}\n\n` +
    `_¡Gracias por su preferencia!_`
  );
}

/**
 * Parses a WhatsApp message pasted by user into order items
 * E.g. "2 Ceviches $30, 1 Lomo $20"
 */
export function parseWhatsAppOrderText(rawText: string) {
  const lines = rawText.split('\n').filter(l => l.trim().length > 0);
  const items: { quantity: number; name: string; price: number }[] = [];

  for (const line of lines) {
    // Match pattern like "2x Ceviche 15.00" or "2 Ceviche - 15" or "1 Lomo Saltado"
    const match = line.match(/^(\d+[\.,]?\d*)\s*(?:x|-)?\s*(.+?)(?:\s+[\$]?(\d+[\.,]?\d*))?$/i);
    if (match) {
      const qty = parseFloat(match[1].replace(',', '.')) || 1;
      const name = match[2].trim();
      const price = match[3] ? parseFloat(match[3].replace(',', '.')) : 0.00;
      items.push({ quantity: qty, name, price });
    } else if (line.trim()) {
      items.push({ quantity: 1, name: line.trim(), price: 0.00 });
    }
  }

  const total = items.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
  return { items, total };
}
