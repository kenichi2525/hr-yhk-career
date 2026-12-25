/**
 * サイト全体の設定・ブランド・連携定数の一元管理ファイル
 *
 * ブランド名：採用ペンギン｜医療職の採用・定着ラボ（Saiyo Penguin）
 */

export const SITE_NAME = '採用ペンギン';
export const SITE_SUBTITLE = '医療職の採用・定着ラボ';
export const SITE_ENGLISH_NAME = 'Saiyo Penguin';
export const SITE_FULL_TITLE = `${SITE_NAME}｜${SITE_SUBTITLE}`;

export const SITE_URL = 'https://hr.yhk-career.com';
export const SITE_DOMAIN = 'hr.yhk-career.com';
export const SITE_DESCRIPTION =
  '病院・クリニック・訪問看護などの医療機関およびヘルステック企業向け。看護師・保健師・助産師を中心とした医療職の、AIを活用した母集団形成・採用プロセス改善から定着までを伴走設計する採用・定着ラボ＆ノウハウメディア。国家資格キャリアコンサルタント・成瀬 健一が運営。';

export const BRAND_POLICY_SHORT =
  '人材紹介（送客）は行わず、紹介やスカウトとも併用できる「自走型の採用・定着基盤」を、看護職のキャリア一次情報と事業企画・AI活用で伴走設計します。';

/** 計測・API連携定数 */
export const GA4_MEASUREMENT_ID = 'G-FE1TVR31XT';
export const GAS_CONTACT_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxM7RU-_gtGyAh6hVrf_-QKRTCHMrRdsIwCt4avPFR5zjnkxbDCkhWRZgLLy4HLFFVn/exec';

export const CONTACT_EMAIL = 'contact@yhk-career.com';
export const PRIVACY_POLICY_URL = '/privacy/';

/**
 * 段階公開フラグ（true のページのみ一般公開ナビ・CTA・llms.txt 等に表示）
 * false のページは src/worker.ts 側で Basic認証 + noindex 保護される
 */
export const PUBLIC_PAGES = {
  services: false,
  downloads: false,
  contact: false,
} as const;
export const SERVICE_GUIDE_PAGE_PATH = '/downloads/';
export const SERVICE_GUIDE_PDF_PATH = '/downloads/saiyo-penguin-service-guide.pdf';
export const SERVICE_GUIDE_PDF_FILENAME = '採用ペンギン｜支援内容・料金プラン案内.pdf';
export const SERVICE_GUIDE_TITLE = '採用ペンギン｜支援内容・料金プラン案内';

/** 著者・運営者情報（独立法人サービスとして自サイト内で完結） */
export const AUTHOR = {
  id: `${SITE_URL}/#person`,
  name: '成瀬 健一',
  role: '国家資格キャリアコンサルタント ／ 採用ペンギン代表 ／ 事業企画・マーケティング',
  profileUrl: `${SITE_URL}/profile/`,
  bio: '看護師の人材紹介や2020年から継続する医療職向けキャリア自律支援を通じて、10年以上にわたり医療職のリアルな一次情報に向き合ってきました。「個人のウェルビーイング → 組織の経営 → 社会全体」という循環を大切に、看護職を中心とした医療職のキャリア支援と、医療機関（病院・クリニック・訪問看護）およびヘルステック・一般企業のAI活用・採用・定着設計の「両軸」から伴走しています。',
} as const;

export const ARTICLE_CATEGORIES = [
  '代表の想い・ビジョン',
  '採用戦略・求人設計',
  'スカウト・採用広報',
  '選考・定着',
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const ARTICLE_AUDIENCES = [
  '医療機関向け',
  '企業・ヘルステック向け',
  '共通・ビジョン',
] as const;

export type ArticleAudience = (typeof ARTICLE_AUDIENCES)[number];

export const INQUIRY_CATEGORIES = [
  '認知・採用広報',
  '母集団形成・応募導線',
  '面接・選考',
  '内定・オファー',
  '入社・定着',
  '採用全体の相談・壁打ち',
  'その他',
] as const;

export const NAV_ITEMS = [
  { label: 'ノウハウ記事', href: '/articles/' },
  { label: 'サービス', href: '/services/' },
  { label: '運営者', href: '/profile/' },
] as const;
