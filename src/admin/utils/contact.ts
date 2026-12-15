export function whatsappLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const international = digits.startsWith('0') && digits.length === 11 ? `234${digits.slice(1)}` : digits;
  return `https://wa.me/${international}`;
}

export function vendorPagePath(slug: string): string {
  return `/v/${encodeURIComponent(slug)}`;
}
