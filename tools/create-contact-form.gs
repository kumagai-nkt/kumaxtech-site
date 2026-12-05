/**
 * 熊谷ITアドバイザリー：問い合わせフォームを一度で作るスクリプト
 *
 * 使い方（kumagai-takuya@kumaxtech.com でログインして）：
 *  1. https://script.google.com/ で「新しいプロジェクト」を作り、このファイルの中身を全部貼り付けて保存
 *  2. 上の関数の選択で「setup」を選んで「実行」→ 権限の確認で「許可」
 *  3. 実行ログに出る「回答用URL」をサイトの formUrl に設定する（Claudeに伝えればOK）
 *
 * できるもの：
 *  - Googleフォーム「無料相談・お問い合わせ」（回答者のログイン不要）
 *  - 回答が溜まるスプレッドシート
 *  - 回答が届くたびに NOTIFY_TO へメール通知（相談内容つき・返信先は相談者）
 */

const NOTIFY_TO = 'contact@kumaxtech.com'; // 窓口アドレスを作る前なら 'kumagai-takuya@kumaxtech.com' に変える

function setup() {
  const form = FormApp.create('無料相談・お問い合わせ｜熊谷ITアドバイザリー');
  form.setDescription(
    'お問い合わせありがとうございます。2営業日以内に、メールでご連絡します。\n' +
    '「うちの業務でもできる？」の段階でも大丈夫です。\n' +
    'お預かりした情報の取り扱いは https://kumaxtech.com/privacy/ をご覧ください。'
  );
  form.setCollectEmail(false);
  form.setRequireLogin(false);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setConfirmationMessage('送信ありがとうございました。2営業日以内に、ご入力のメールアドレスへご連絡します。');

  form.addTextItem().setTitle('お名前').setRequired(true);
  form.addTextItem().setTitle('会社名・団体名').setRequired(true);
  form.addTextItem().setTitle('メールアドレス').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail().build());
  form.addTextItem().setTitle('電話番号（任意）');
  form.addCheckboxItem().setTitle('ご相談の内容（あてはまるものすべて）')
    .setChoiceValues([
      'FAX・電話注文のデジタル化',
      '基幹システムとの連携・EDIの取込',
      'AIによる業務の自動化',
      'システムの監視・止まったときの対策',
      '業務フロー・運用の整備',
      'まだ分からない・まず話を聞きたい',
    ]);
  form.addParagraphTextItem().setTitle('ご相談内容・困っていること').setRequired(true)
    .setHelpText('今の業務のやり方や、困っていることを自由にお書きください。');
  form.addMultipleChoiceItem().setTitle('ご希望の連絡方法')
    .setChoiceValues(['メールで返信がほしい', 'オンライン面談（30分）を設定したい']);

  const ss = SpreadsheetApp.create('問い合わせ回答｜熊谷ITアドバイザリー');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('notify').forForm(form).onFormSubmit().create();

  Logger.log('回答用URL（サイトに貼るもの）：' + form.getPublishedUrl());
  Logger.log('フォームの編集URL：' + form.getEditUrl());
  Logger.log('回答のスプレッドシート：' + ss.getUrl());
}

function notify(e) {
  const lines = [];
  let name = '', company = '', email = '';
  e.response.getItemResponses().forEach(r => {
    const title = r.getItem().getTitle();
    let ans = r.getResponse();
    if (Array.isArray(ans)) ans = ans.join('、');
    lines.push('■ ' + title + '\n' + ans);
    if (title === 'お名前') name = ans;
    if (title === '会社名・団体名') company = ans;
    if (title === 'メールアドレス') email = ans;
  });
  const body = '問い合わせフォームに新しい相談が届きました。\n\n' + lines.join('\n\n') +
    '\n\n――\nこのメールに返信すると、相談者に直接届きます。';
  const opts = { name: '問い合わせフォーム' };
  if (email) opts.replyTo = email;
  MailApp.sendEmail(NOTIFY_TO, '【無料相談】' + company + ' ' + name + ' 様', body, opts);
}
