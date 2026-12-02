import type { EliasProps, EliasTheme } from '@/components/ui/elias-author-hero'

/**
 * Everything the site says about Harvey Specter lives here, so copy edits never touch layout code.
 * Fan concept: Harvey Specter is a fictional character from the series Suits.
 */

export const THEME: EliasTheme = {
  page: '#101820', // Midnight Navy
  accent: '#b99a62', // Champagne Gold, used sparingly
  ink: '#f2f0eb', // Ivory
  muted: '#92999f', // Muted Gray: secondary text that stays readable on navy
  paper: '#202326', // Charcoal
  deep: '#0b0e11', // Deep Black: the opening splash
  onDeep: '#f2f0eb',
  nameFirst: '#92999f',
  nameLast: '#f2f0eb',
  sheet: '#f2f0eb', // The memo and the open case files are ivory paper
  sheetInk: '#101820',
  sheetMuted: '#53616d', // Steel Blue
  sheetAccent: '#101820'
}

export const PORTRAIT = {
  src: '/images/harvey-specter-portrait.webp',
  width: 740,
  height: 1080,
  alt: 'Harvey Specter in a navy pinstripe suit and open white shirt, smiling with one hand in his pocket'
}

export const PORTRAIT_CREDIT = {
  author: 'Jeremy McGilvrey',
  url: 'https://unsplash.com/photos/man-in-black-suit-jacket-Mum-4dB0VsE'
}

export const CASE_FILES: NonNullable<EliasProps['books']> = [
  {
    label: 'Landmark win',
    title: 'The Hessington Defense',
    coverLines: ['The', 'Hessing-', 'ton', 'defense'],
    topics: ['Trial', 'Energy', 'Acquittal'],
    art: 'skyline',
    colors: { cover: '#101820', type: '#f2f0eb', spine: '#b99a62' },
    chapter: 'Closing argument',
    chapterTitle: 'Reasonable doubt',
    text: 'They came with a story. We came with the truth, a timeline and a witness they never saw coming. The jury was out for three hours.'
  },
  {
    label: 'Closed deal',
    title: 'The McKernon Merger',
    coverLines: ['The', 'McKernon', 'merger'],
    topics: ['M&A', 'Automotive', 'Negotiation'],
    art: 'chess',
    colors: { cover: '#53616d', type: '#f2f0eb', spine: '#202326' },
    chapter: 'Term sheet',
    chapterTitle: 'Leverage first',
    text: 'Every deal has a moment where someone blinks. You walk in knowing exactly when that moment is, and you make sure it is not you.'
  },
  {
    label: 'Takeover blocked',
    title: 'Gillis Industries',
    coverLines: ['Gillis', 'Indus-', 'tries'],
    topics: ['Hostile bid', 'Defense', 'Boardroom'],
    art: 'scales',
    colors: { cover: '#f2f0eb', type: '#101820', spine: '#101820' },
    chapter: 'Board memo',
    chapterTitle: 'Not for sale',
    text: 'The raider had the money and the press. We had the board, the bylaws and forty-eight hours. Forty-eight hours was plenty.'
  },
  {
    label: 'Settled on our terms',
    title: 'Liberty Rail',
    coverLines: ['Liberty', 'Rail'],
    topics: ['Class action', 'Transport', 'Settlement'],
    art: 'vinyl',
    colors: { cover: '#202326', type: '#f2f0eb', spine: '#53616d' },
    chapter: 'Settlement',
    chapterTitle: 'Win big',
    text: 'You want to lose small. I want to win big. The number they wrote on the napkin was the opening offer, not the end of the conversation.'
  }
]

export const MEMO: NonNullable<EliasProps['letter']> = {
  eyebrow: 'A memo to the other side',
  greeting: 'Dear opposing counsel,',
  stamp: 'Served',
  postmark: 'Served',
  seal: 'HS',
  sealing: 'Served on opposing counsel',
  messages: [
    'I don’t play the odds. I play the man.',
    'Your client’s best offer is my client’s starting point.',
    'When you’re backed against the wall, break the wall down.',
    'I don’t have dreams. I have goals. You are standing in front of one.'
  ],
  counter: 'Memo'
}

export const PRACTICE = [
  {
    title: 'Mergers & Acquisitions',
    text: 'Buy-side and sell-side deals where the price is only half the fight. Structure, leverage and timing, closed before the market notices.',
    matters: ['Strategic acquisitions', 'Cross-border deals', 'Deal rescue']
  },
  {
    title: 'Corporate Litigation',
    text: 'Boardroom disputes, breach of contract and shareholder suits. Most never reach a courtroom; the ones that do, end there.',
    matters: ['Shareholder disputes', 'Contract litigation', 'Injunctions']
  },
  {
    title: 'Hostile Takeover Defense',
    text: 'When a raider comes for your company, the first forty-eight hours decide everything. We make sure they are ours.',
    matters: ['Proxy fights', 'Poison pills', 'Board strategy']
  },
  {
    title: 'White-Collar Defense',
    text: 'Investigations, indictments and regulators. A former prosecutor knows exactly how the other side builds a case, and where it breaks.',
    matters: ['SEC investigations', 'Fraud defense', 'Internal reviews']
  }
]

export const RECORD = [
  { value: 'Harvard', label: 'Law School, J.D.' },
  { value: 'Ex-ADA', label: 'Manhattan District Attorney’s Office' },
  { value: 'Partner', label: 'Name on the door, Manhattan' },
  { value: 'The Closer', label: 'Ask anyone on the other side' }
]

export const RULES = [
  { quote: 'I don’t play the odds. I play the man.', note: 'On negotiation' },
  { quote: 'Win a no-win situation by rewriting the rules.', note: 'On strategy' },
  { quote: 'Never destroy anyone in public when you can accomplish the same result in private.', note: 'On discretion' }
]

export const HERO: EliasProps = {
  theme: THEME,
  nameScale: { first: 0.68, last: 0.92 },
  brand: { name: 'Specter', href: '#top' },
  navLinks: {
    left: [
      { label: 'Home', href: '#top', active: true },
      { label: 'Practice', href: '#practice' }
    ],
    right: [
      { label: 'Record', href: '#record' },
      { label: 'Rules', href: '#rules' }
    ]
  },
  navCta: { label: 'Retain me', href: '#contact' },
  navStatus: { label: 'Now closing', detail: 'Manhattan, NY' },
  name: { first: 'Harvey', last: 'Specter' },
  intro: {
    roles: ['Name Partner', 'Closer', 'Litigator'],
    headline: ['The best closer', 'this city has', 'ever seen.'],
    description:
      'Mergers, takeovers and the cases other firms walk away from. I don’t settle for less, and neither should my clients.'
  },
  portrait: PORTRAIT,
  books: CASE_FILES,
  bookCard: { href: '#record', open: 'Open the case file', close: 'Close and show the next case', folio: 'Exhibit A' },
  letter: MEMO,
  motion: { cursor: { readLabel: 'Open' } },
  socialLinks: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com' },
    { label: 'X', href: 'https://x.com' },
    { label: 'Instagram', href: 'https://www.instagram.com' }
  ]
}
