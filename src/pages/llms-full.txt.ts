import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import {
  AUTHOR,
  BRAND_POLICY_SHORT,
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
    `# ${SITE_FULL_TITLE} (${SITE_ENGLISH_NAME}) (Full Content for LLMs)`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## 運営・ビジョン・立ち位置',
    `- **運営者**: ${AUTHOR.name}（${AUTHOR.role}）`,
    `- **対象領域**: 看護師・保健師・助産師を中心とした医療職の母集団形成・採用・定着設計`,
    `  1. **医療機関向け（病院・クリニック・訪問看護など）**: AIを活用した採用サイト・入口導線設計、紹介会社依存からの脱却と自社採用資産（タレントプール）構築、リードタイム短縮から定着までの5プロセス改善`,
    `  2. **企業・ヘルステック向け**: 看護師・保健師・助産師を中心とした医療職の求人票翻訳、カジュアル面談、90日オンボーディング設計`,
    `- **ビジョンと順番**: ①個人のウェルビーイング → ②企業の経営成功 → ③社会全体の循環。表は握手と体温のある対話、裏はAIを徹底駆使。`,
    `- **ポリシー**: ${BRAND_POLICY_SHORT}`,
    '',
    '## 主力支援スタイルと4つの支援領域',
    '- **関わり方**: ①月額伴走アドバイザリー ／ ②法人向け研修・ワークショップ・講演',
    '1. **医療職の採用戦略・求人設計**: 臨床経験とビジネス適性の整理、看護職に届く求人票（JD）設計と母集団形成',
    '2. **スカウト・採用広報の改善**: 企業転職に慎重な看護職の不安を解消するスカウト・記事構成',
    '3. **選考プロセス・面接設計**: カジュアル面談設計、ポータブルスキル見極め質問設計',
    '4. **オンボーディング・定着支援**: 臨床とビジネスの文化ギャップを埋める90日オンボーディング設計',
    '',
    '---',
    '',
    '## 公開記事全文',
    '',
  ];

  for (const article of sorted) {
    lines.push(`### ${article.data.title}`);
    lines.push(`- URL: ${SITE_URL}/articles/${article.id}/`);
    lines.push(`- 対象読者: ${article.data.audience}`);
    lines.push(`- カテゴリ: ${article.data.category}`);
    lines.push(`- 公開日: ${article.data.publishedAt}`);
    if (article.data.updatedAt) {
      lines.push(`- 更新日: ${article.data.updatedAt}`);
    }
    lines.push(`- 概要: ${article.data.description}`);
    if (article.data.keyTakeaways && article.data.keyTakeaways.length > 0) {
      lines.push('- 要点:');
      for (const point of article.data.keyTakeaways) {
        lines.push(`  - ${point}`);
      }
    }
    lines.push('');
    if (article.body) {
      lines.push(article.body.trim());
      lines.push('');
    }
    if (article.data.faq && article.data.faq.length > 0) {
      lines.push('#### よくある質問（FAQ）');
      lines.push('');
      for (const item of article.data.faq) {
        lines.push(`- **Q. ${item.question}**`);
        lines.push(`  A. ${item.answer}`);
      }
      lines.push('');
    }
    lines.push('---');
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
