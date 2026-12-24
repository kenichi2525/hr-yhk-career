/**
 * 採用ペンギン｜医療職の採用・定着ラボ お問い合わせフォーム用 Google Apps Script
 *
 * 連携先スプレッドシート: 個人サイト申込み管理
 * 対象シート名: ペンギン問合せ
 */

const SPREADSHEET_ID = '1t0FvGQymVu2p1JY-M2NQofhom3GezYkFWM6TEZIsKWY';
const SHEET_NAME = 'ペンギン問合せ';
const ADMIN_EMAIL = 'kenichi.career@gmail.com';
const SITE_NAME = '採用ペンギン｜医療職の採用・定着ラボ';
const SITE_URL = 'https://hr.yhk-career.com';
const SERVICE_GUIDE_URL = 'https://hr.yhk-career.com/downloads/saiyo-penguin-service-guide.pdf';
const SERVICE_GUIDE_TITLE = '採用ペンギン｜支援内容・料金プラン案内';
const RATE_LIMIT_SECONDS = 600;

const HEADERS = [
  '受付日時',
  '対応ステータス',
  '貴社名・団体名',
  'お名前',
  'メールアドレス',
  'ご相談種別',
  'お問い合わせ内容',
  '参照ページ',
  '参照URL',
];

/**
 * 初期セットアップ用関数（GASエディタから手動で1回実行してください）
 * 権限承認と「ペンギン問合せ」シートのヘッダー行・列固定を作成します。
 */
function setupPenguinSheet() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getOrCreateSheet_();
    ensureHeaders_(sheet);
    Logger.log('Setup completed for sheet: ' + sheet.getName());
  } finally {
    lock.releaseLock();
  }
}

/**
 * 疎通確認用 GET エンドポイント
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    service: SITE_NAME,
    sheet: SHEET_NAME,
  });
}

/**
 * お問い合わせフォーム送信受信用 POST エンドポイント
 */
function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!rawBody) {
      return jsonResponse_({ ok: false, error: 'リクエストが空です。' });
    }

    let data;
    try {
      data = JSON.parse(rawBody);
    } catch (parseErr) {
      return jsonResponse_({ ok: false, error: '送信データの形式が正しくありません。' });
    }

    if (!data || typeof data !== 'object') {
      return jsonResponse_({ ok: false, error: '送信データの形式が正しくありません。' });
    }

    // ハニーポット検知時は正常レスポンスを返して保存・送信しない
    const honeypot = sanitizeText_(data.website_url, 200);
    if (honeypot) {
      return jsonResponse_({ ok: true });
    }

    const formType = sanitizeText_(data.formType, 50);
    const isDocumentDownload = formType === 'document_download';
    const company = sanitizeText_(data.company, 150);
    const name = sanitizeText_(data.name, 100);
    const email = sanitizeText_(data.email, 254);
    const inquiryCategory = sanitizeText_(data.inquiryCategory, 300);
    const message = sanitizeText_(data.message, 3000);
    const documentTitle = sanitizeText_(data.documentTitle, 200) || SERVICE_GUIDE_TITLE;
    const rawDownloadUrl = sanitizeText_(data.downloadUrl, 500);
    const downloadUrl = /^https:\/\/hr\.yhk-career\.com\//.test(rawDownloadUrl)
      ? rawDownloadUrl
      : SERVICE_GUIDE_URL;
    const sourceLabel = sanitizeText_(data.sourceLabel, 200);
    const sourceUrl = sanitizeText_(data.sourceUrl, 500);

    if (!name || !email || (isDocumentDownload ? !company : !message)) {
      return jsonResponse_({
        ok: false,
        error: isDocumentDownload
          ? 'お名前・メールアドレス・貴社名（医療機関名・団体名）をご入力ください。'
          : 'お名前・メールアドレス・ご相談内容をご入力ください。',
      });
    }

    const storedMessage =
      message ||
      (isDocumentDownload
        ? 'サービス資料「' + documentTitle + '」のダウンロード申請がありました。'
        : '');

    if (!isValidEmail_(email)) {
      return jsonResponse_({
        ok: false,
        error: '有効なメールアドレスをご入力ください。',
      });
    }

    const cache = CacheService.getScriptCache();
    const rateKey = 'penguin_rate_' + hashEmail_(email.toLowerCase());
    if (cache.get(rateKey)) {
      return jsonResponse_({
        ok: false,
        error: '同一メールアドレスからの連続送信は10分間の制限があります。時間をおいて再度お試しください。',
      });
    }

    const now = new Date();
    const timestamp = formatTimestamp_(now);

    const row = [
      timestamp,
      isDocumentDownload ? '資料DL' : '未対応',
      escapeFormulaInjection_(company),
      escapeFormulaInjection_(name),
      escapeFormulaInjection_(email),
      escapeFormulaInjection_(inquiryCategory),
      escapeFormulaInjection_(storedMessage),
      escapeFormulaInjection_(sourceLabel),
      escapeFormulaInjection_(sourceUrl),
    ];

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getOrCreateSheet_();
      ensureHeaders_(sheet);
      sheet.appendRow(row);
    } finally {
      lock.releaseLock();
    }

    cache.put(rateKey, '1', RATE_LIMIT_SECONDS);

    sendNotificationEmails_({
      formType: formType,
      isDocumentDownload: isDocumentDownload,
      timestamp: timestamp,
      company: company,
      name: name,
      email: email,
      inquiryCategory: inquiryCategory,
      message: storedMessage,
      documentTitle: documentTitle,
      downloadUrl: downloadUrl,
      sourceLabel: sourceLabel,
      sourceUrl: sourceUrl,
    });

    return jsonResponse_({ ok: true });
  } catch (err) {
    Logger.log('doPost error: ' + (err && err.stack ? err.stack : err));
    return jsonResponse_({
      ok: false,
      error: '送信処理中にエラーが発生しました。時間をおいて再度お試しください。',
    });
  }
}

/**
 * JSONレスポンス生成
 */
function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 文字列のトリムと長さ制限
 */
function sanitizeText_(value, maxLength) {
  if (value === null || value === undefined) {
    return '';
  }
  const str = String(value).replace(/\r\n/g, '\n').trim();
  if (maxLength && str.length > maxLength) {
    return str.slice(0, maxLength);
  }
  return str;
}

/**
 * スプレッドシートの数式インジェクション対策
 */
function escapeFormulaInjection_(value) {
  if (!value) {
    return '';
  }
  if (/^[=+\-@\t\r]/.test(value)) {
    return "'" + value;
  }
  return value;
}

/**
 * メールアドレス形式チェック
 */
function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * レート制限用メールアドレスハッシュ生成（SHA-256 hex）
 */
function hashEmail_(normalizedEmail) {
  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    normalizedEmail,
    Utilities.Charset.UTF_8
  );
  return digest
    .map(function (byte) {
      const v = byte < 0 ? byte + 256 : byte;
      return ('0' + v.toString(16)).slice(-2);
    })
    .join('');
}

/**
 * 対象シートを取得（未作成の場合は作成）
 */
function getOrCreateSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }
  return sheet;
}

/**
 * 1行目が空の場合にヘッダー行を設定し固定する
 */
function ensureHeaders_(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

/**
 * JST形式の日時文字列を生成
 */
function formatTimestamp_(date) {
  return Utilities.formatDate(date, 'Asia/Tokyo', 'yyyy-MM-dd HH:mm:ss');
}

/**
 * 管理者通知メールと自動返信メールを送信（メール失敗でフォーム登録自体は失敗扱いにしない）
 */
function sendNotificationEmails_(entry) {
  const isDoc = Boolean(entry.isDocumentDownload);
  const adminSubject = isDoc
    ? '【' + SITE_NAME + '】資料ダウンロード（' + (entry.company || entry.name) + '）'
    : '【' + SITE_NAME + '】新規お問い合わせ（' + (entry.company || entry.name) + '）';
  const adminBody = [
    isDoc
      ? SITE_NAME + ' のサービス資料がダウンロードされました。'
      : SITE_NAME + ' より新しいお問い合わせがありました。',
    '',
    '受付日時: ' + entry.timestamp,
    '種別: ' + (isDoc ? 'サービス資料ダウンロード' : 'お問い合わせ・壁打ち相談'),
    '貴社名・団体名: ' + (entry.company || '（未入力）'),
    'お名前: ' + entry.name,
    'メールアドレス: ' + entry.email,
    'ご相談種別・関心テーマ: ' + (entry.inquiryCategory || '（未選択）'),
    '参照ページ: ' + (entry.sourceLabel || '（不明）'),
    '参照URL: ' + (entry.sourceUrl || SITE_URL),
    '',
    isDoc ? '--- 申請内容 ---' : '--- お問い合わせ内容 ---',
    entry.message,
    '------------------------',
    '',
    '管理シート: https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit',
  ].join('\n');

  try {
    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      replyTo: entry.email,
      subject: adminSubject,
      body: adminBody,
      name: SITE_NAME,
    });
  } catch (adminMailErr) {
    Logger.log('Admin email send failed: ' + adminMailErr);
  }

  const replySubject = isDoc
    ? '【' + SITE_NAME + '】サービス資料ダウンロードのご案内'
    : '【' + SITE_NAME + '】お問い合わせありがとうございます';

  const replyBody = isDoc
    ? [
        entry.name + ' 様',
        '',
        '採用ペンギン｜医療職の採用・定着ラボの',
        'サービス資料をご請求いただき、',
        '誠にありがとうございます。',
        '',
        '以下のURLより、PDF資料を',
        'ご覧・ダウンロードいただけます。',
        '',
        '====================================',
        '■ 資料名',
        entry.documentTitle,
        '',
        '■ ダウンロードURL（PDF）',
        entry.downloadUrl,
        '====================================',
        '',
        'ご検討の中で、',
        '「自社の状況に合うプランを知りたい」',
        '「採用の課題を一度整理したい」',
        'といった点がございましたら、',
        '無料の壁打ち・法人相談をご活用ください。',
        '',
        '▼ 無料の壁打ち・法人相談はこちら',
        SITE_URL + '/contact/',
        '',
        '※本メールはシステムより',
        '　自動送信されています。',
        '※このままご返信いただくことも可能です。',
        '　お気軽にご連絡ください。',
        '※お心当たりのない場合は、お手数ですが',
        '　本メールを破棄していただけますと幸いです。',
        '',
        '------------------------------------',
        SITE_NAME,
        SITE_URL,
        '------------------------------------',
      ].join('\n')
    : [
        entry.name + ' 様',
        '',
        '採用ペンギン｜医療職の採用・定着ラボへ',
        'お問い合わせいただき、',
        '誠にありがとうございます。',
        '',
        '以下の内容で受け付けいたしました。',
        '内容を確認のうえ、',
        '通常1〜2営業日以内に',
        '担当者よりご連絡いたします。',
        '',
        '====================================',
        '受付日時: ' + entry.timestamp,
        '貴社名・団体名: ' + (entry.company || '（未入力）'),
        'お名前: ' + entry.name,
        'メールアドレス: ' + entry.email,
        'ご相談種別: ' + (entry.inquiryCategory || '（未選択）'),
        '',
        'お問い合わせ内容:',
        entry.message,
        '====================================',
        '',
        'なお、支援内容や料金プランの詳細は',
        '下記ページからもご覧いただけます。',
        SITE_URL + '/downloads/',
        '',
        '※本メールはシステムより',
        '　自動送信されています。',
        '※お心当たりのない場合は、お手数ですが',
        '　本メールを破棄していただけますと幸いです。',
        '',
        '------------------------------------',
        SITE_NAME,
        SITE_URL,
        '------------------------------------',
      ].join('\n');

  try {
    MailApp.sendEmail({
      to: entry.email,
      replyTo: ADMIN_EMAIL,
      subject: replySubject,
      body: replyBody,
      name: SITE_NAME,
    });
  } catch (replyMailErr) {
    Logger.log('Auto-reply email send failed: ' + replyMailErr);
  }
}
