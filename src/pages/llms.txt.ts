import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import {
  AUTHOR,
  BRAND_POLICY_SHORT,
  PUBLIC_PAGES,
  SITE_DESCRIPTION,
  SITE_ENGLISH_NAME,
  SITE_FULL_TITLE,
  SITE_URL,
} from '../config/site';

export const GET: APIRoute = async () => {
  const articles = await getCollection('articles');
  const sorted = [...articles].sort((a, b) =>
    b.data.publishedAt.localeCompare(a.data.publishedAt)
  );

  const lines: string[] = [
    `# ${SITE_FULL_TITLE} (${SITE_ENGLISH_NAME})`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## 運営・ビジョン・立ち位置',
    `- **運営者**: ${AUTHOR.name}（${AUTHOR.role}）`,
    `- **対象領域**: 看護師・保健師・助産師を中心とした医療職の採用・定着設計（2軸）`,
    `  1. **医療機関向け（病院・クリニック・訪問看護など）**: AIを活用した採用サイト・入口導線設計、紹介会社依存からの脱却と自社採用資産（タレントプール）構築、リードタイム短縮から定着までの5プロセス改善`,
    `  2. **企業・ヘルステック向け**: 看護師・保健師・助産師を中心とした医療職の求人票翻訳、カジュアル面談、90日オンボーディング設計`,
    `- **ビジョンと順番**: ①個人のウェルビーイング → ②企業の経営成功 → ③社会全体の循環。AI時代の「0か100ではない働き方」と人的資本経営を重視。`,
    `- **ポリシー**: ${BRAND_POLICY_SHORT}`,
    `- **支援スタイル**: 月額伴走アドバイザリー ／ 法人向け研修・ワークショップ・講演`,
    '',
    '## 主要ページ',
    `- [トップページ](${SITE_URL}/): ビジョン・採用課題の整理・最新ノウハウ記事`,
    `- [代表の想い・ビジョン](${SITE_URL}/articles/why-saiyo-penguin/): なぜ「採用ペンギン」を立ち上げたのか（両軸の採用・定着設計と世界観）`,
    ...(PUBLIC_PAGES.services
      ? [`- [支援内容・メニュー](${SITE_URL}/services/): 人材紹介と併用できる採用土台設計、2つの関わり方（月額伴走／法人研修・WS）、4つの支援領域`]
      : []),
    ...(PUBLIC_PAGES.downloads
      ? [`- [サービス資料ダウンロード](${SITE_URL}/downloads/): 支援内容・料金プラン案内（PDF・全7ページ）の無料ダウンロード窓口`]
      : []),
    `- [運営者プロフィール](${SITE_URL}/profile/): 代表・成瀬 健一の経歴（看護職支援・約30名マネジメント・エンジニア人材紹介立ち上げ・事業部長・コメディカル求人サイト立ち上げ等）`,
    `- [ノウハウ記事一覧](${SITE_URL}/articles/): 看護職を中心とした医療職の採用・スカウト・選考・定着ノウハウ記事`,
    ...(PUBLIC_PAGES.contact
      ? [`- [法人相談・お問い合わせ](${SITE_URL}/contact/): 壁打ち・採用設計に関する法人向け相談フォーム`]
      : []),
    `- [プライバシーポリシー](${SITE_URL}/privacy/): 個人情報およびアクセス情報の取り扱い方針`,
    `- [詳細版 llms-full.txt](${SITE_URL}/llms-full.txt): 各記事の要点・全文を含むAI検索向けドキュメント`,
    '',
    '## 公開記事・ノウハウ',
    ...sorted.map(
      (article) =>
        `- [${article.data.title}](${SITE_URL}/articles/${article.id}/): [対象: ${article.data.audience} / ${article.data.category} / ${article.data.publishedAt}] ${article.data.description}`
    ),
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
