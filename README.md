# 熊谷ITアドバイザリー サイト（kumaxtech.com）

- 記事の追加：毎月、AIがブログ記事の下書きをプルリクエストで出します。スマホのGitHubアプリで内容を見て「Merge」を押すと数分で公開されます。直したいところは、プルリクエストにコメントするか、そのまま閉じて（Close）見送ります。
- 問い合わせフォームのURLを変える：`src/_data/site.json` の `formUrl`。
- 手元で確認：`npm ci && npx @11ty/eleventy --serve` → http://localhost:8080

詳しいルールは `CLAUDE.md`。
