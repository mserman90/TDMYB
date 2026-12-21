export function cityToSlug(city: string): string {
  return (city || '')
    .trim()
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/ö/g, 'o')
    .replace(/Ç/g, 'c')
    .replace(/ç/g, 'c')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extractUnionSlugFromHash(hash: string): string | null {
  const match = (hash || '').match(/^#birlik\/([a-z0-9-]+)$/i);
  return match ? match[1].toLowerCase() : null;
}

export function downloadTextTemplate(filename: string, body: string): void {
  const blob = new Blob(['\uFEFF' + body], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parsePhoneNumbers(contact?: string): { display: string; href: string }[] {
  if (!contact || contact.trim() === '' || contact.trim() === '-') return [];
  return contact
    .split(/\s*(?:-|\||\/|,|;)\s*/)
    .map((part) => part.trim())
    .filter((part) => part.replace(/\D/g, '').length >= 7)
    .map((display) => {
      const digits = display.replace(/\D/g, '').replace(/^90(?=\d{10}$)/, '').replace(/^0/, '');
      return {
        display,
        href: `tel:+90${digits}`,
      };
    });
}
