// Données et coordonnées officielles de l'ONGD LUVHES FAMILLE ESENGO
export const SITE = {
  name: 'ONGD LUVHES FAMILLE ESENGO',
  shortName: 'LUVHES',
  tagline: 'Ensemble pour la famille, l’espoir et le développement',
  description:
    'Organisation Non Gouvernementale de Développement (ONGD) dédiée à la promotion de la famille, à la protection des personnes vulnérables et au développement communautaire en République Démocratique du Congo.',
  country: 'République Démocratique du Congo',
  email: process.env.NEXT_PUBLIC_SITE_EMAIL || '',
  representative: process.env.NEXT_PUBLIC_SITE_REPRESENTATIVE || '',
  representativeRole: 'Représentante',
  whatsapp: (process.env.NEXT_PUBLIC_SITE_WHATSAPP || '').split(',').map((value) => value.trim()).filter(Boolean),
  bank: {
    name: 'UBA (United Bank for Africa)',
    account: '01502059101O',
    purpose: 'Dons, soutien et virements bancaires',
  },
  // Numéro unique de réception des formulaires (partenariat, bénévolat…)
  formWhatsapp: process.env.NEXT_PUBLIC_SITE_FORM_WHATSAPP || '',
  // Mobile money : numéros officiels de réception des dons
  mobileMoney: [
    {
      operator: 'M-Pesa',
      provider: 'Vodacom',
      number: '081 186 1032',
      raw: '0811861032',
      logo: '/images/paiement/mpesa.svg',
      hint: 'Composez *810# ou utilisez l’app Vodacom pour envoyer votre don.',
    },
    {
      operator: 'Airtel Money',
      provider: 'Airtel',
      number: '0999 562 447',
      raw: '0999562447',
      logo: '/images/paiement/airtel-money.svg',
      hint: 'Composez *441# ou utilisez l’application Airtel Money.',
    },
    {
      operator: 'Orange Money',
      provider: 'Orange RDC',
      number: '0897 043 155',
      raw: '0897043155',
      logo: '/images/paiement/orange-money.svg',
      hint: 'Composez #144# ou utilisez l’application Orange Money.',
    },
  ],
  facebook:
    'https://www.facebook.com/people/ONGD-LUVHES-FAMILLE-ESENGO/61567805519174/',
  year: '2026',
}

export const waLink = (phone: string) =>
  `https://wa.me/${phone.replace(/[^0-9]/g, '')}`

/** Lien WhatsApp avec message pré-rédigé (formulaires envoyés directement). */
export const waMessageLink = (phone: string, message: string) =>
  `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`

export function formatDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
