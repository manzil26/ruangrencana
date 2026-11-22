// Helper functions for Indonesian date formatting and relative dates

export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTomorrowString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getNextFridayString(): string {
  const d = new Date();
  const dayOfWeek = d.getDay(); // 0 is Sunday, 5 is Friday
  const distance = (5 - dayOfWeek + 7) % 7 || 7;
  d.setDate(d.getDate() + distance);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.toLowerCase() === 'hari ini') return 'Hari Ini';
  if (dateStr.toLowerCase() === 'besok') return 'Besok';
  if (dateStr.toLowerCase() === 'jumat') return 'Jumat Ini';

  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, monthIndex, day);
      return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }
  } catch (e) {
    // fallback
  }
  return dateStr;
}

export function formatShortIndonesianDate(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.toLowerCase() === 'hari ini') return 'Hari Ini';
  if (dateStr.toLowerCase() === 'besok') return 'Besok';
  if (dateStr.toLowerCase() === 'jumat') return 'Jumat';

  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, monthIndex, day);
      return d.toLocaleDateString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
    }
  } catch (e) {
    // fallback
  }
  return dateStr;
}

export function getCurrentTimeFormatted(): string {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).replace('.', ':');
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi!';
  if (hour >= 11 && hour < 15) return 'Selamat siang!';
  if (hour >= 15 && hour < 18) return 'Selamat sore!';
  return 'Selamat malam!';
}
