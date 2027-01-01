// UI文言の日英辞書
export type Locale = 'ja' | 'en';

export const STRINGS = {
  ja: {
    description: 'gapul のポートフォリオ。つくったもの、あそんだ記録。',
    tagline: '自己目的化進行中。',
    intro:
      '自分のパソコンの環境構築に人生を費しています。その副産物として、ツールやゲーム、ハードウェアなどを作成しています。',
    blogDescription: 'gapul のブログ',
    workBack: '作品一覧に戻る',
    workPlay: 'ブラウザで再生',
    workSource: 'ソース・資料',
    contactLead: '仕事の相談、作品の感想、なんでもどうぞ。',
    contactName: 'なまえ',
    contactEmail: 'メールアドレス',
    contactSubject: '件名',
    contactMessage: 'メッセージ',
    contactSend: '送信 →',
    contactSending: '送信中…',
    contactSent: '送信しました。ありがとうございます。',
    contactError: '送信に失敗しました。時間をおいて試すか、メールでどうぞ。',
  },
  en: {
    description: "gapul's portfolio — things made, fun had.",
    tagline: 'Becoming an end in itself.',
    intro:
      'I spend my life perfecting my computer setup. Tools, games, and hardware come out as byproducts.',
    blogDescription: "gapul's blog",
    workBack: 'Back to works',
    workPlay: 'Play in browser',
    workSource: 'Project source',
    contactLead: 'Work inquiries, feedback, anything welcome.',
    contactName: 'Name',
    contactEmail: 'Email',
    contactSubject: 'Subject',
    contactMessage: 'Message',
    contactSend: 'Send →',
    contactSending: 'Sending…',
    contactSent: 'Sent. Thank you!',
    contactError: 'Failed to send. Please try again later or email me.',
  },
} as const satisfies Record<Locale, Record<string, string>>;

// 対になる言語のパス(トップページ用)
export function altPath(locale: Locale): { locale: Locale; href: string } {
  return locale === 'ja' ? { locale: 'en', href: '/en/' } : { locale: 'ja', href: '/' };
}
