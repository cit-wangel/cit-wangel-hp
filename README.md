# 千葉工業大学ワンダーフォーゲル同好会 ホームページ

公開URL: https://cit-wangel.github.io/cit-wangel-hp/

GitHub Pages で公開している、HTML/CSS/JavaScript だけのサイトです（ビルド作業なし）。
`main` ブランチに push すると、1〜3分でサイトに反映されます。

---

## ふだんの更新は「スプレッドシート」だけ

活動記録・ニュース・お知らせ（募集中／募集終了）は、**このリポジトリではなく**
サークル共用アカウントの Google スプレッドシート「HP_data」で更新します。
HTML を開く必要はありません。

| 変えたいもの | どこで変える | サイトのどこに出るか |
|---|---|---|
| 活動記録 | スプレッドシート「活動記録」シートの一番下に1行追加 | 活動記録ページ（Details2.html） |
| ニュース | スプレッドシート「ニュース」シートの一番下に1行追加 | トップページのニュース欄（下から3件） |
| 募集中／募集終了 | スプレッドシート「お知らせ」シートの「表示」を切り替え | トップページ上部の枠 |
| それ以外の文章・写真 | このリポジトリの HTML（GitHub上で直接編集できる） | 各ページ |

詳しい手順は引継ぎ資料（Word）にあります。

---

## ファイルの役割

| ファイル | 役割 | ふだん触る？ |
|---|---|---|
| `index.html` | トップページ | 触らない（ニュース・お知らせはシートで） |
| `First.html` / `Message.html` / `Q&A.html` | はじめに／主将メッセージ／Q&A | 年1回、文章を更新 |
| `Details.html` / `Details1.html` | 活動内容・活動紹介 | ほぼ触らない |
| `Details2.html` | 活動記録（シートから自動表示） | 触らない |
| `Link.html` | リンク集 | たまに |
| `js/sheet-config.js` | スプレッドシートのURL（公開CSV） | シートを作り直したときだけ |
| `js/sheet-loader.js` | シートを読み込んで表示するプログラム | 仕組みを変えるときだけ |
| `css/style.css` | サイト全体の見た目 | 見た目を変えるときだけ |
| `css/sheet.css` | 活動記録カード・お知らせ枠の見た目 | 見た目を変えるときだけ |
| `css/slide.css` | トップのスライドショー | 写真を入れ替えるときだけ |
| `images/` | 画像 | 写真を入れ替えるときだけ |

注意：ファイル名の大文字・小文字は区別されます（`Link.html` と `link.html` は別物）。

---

## 困ったとき（よくある症状）

- **活動記録ページに「読み込めませんでした」と出る**
  → 「管理者向けの詳細」を開くと原因が書いてあります。多いのは
  ①見出し行（1行目）が書き換えられた ②「ウェブに公開」が解除された ③`sheet-config.js` のURLが違う。
- **シートを直したのにサイトが変わらない**
  → 公開の反映に数分かかります。5〜10分待ってから再読み込み（Ctrl+F5）。
- **写真が出ない**
  → 写真の共有設定が「リンクを知っている全員」になっていないと表示されません。表示できないときは「写真を見る」リンクに自動で切り替わります。
- **トップのニュースやお知らせが古いまま**
  → 読み込みに失敗すると、HTMLに書いてある予備の表示が出ます。上の「読み込めませんでした」と同じ原因を確認してください。

---

## AIに手伝ってもらうとき

このファイル（README.md）と、関係するファイル（例：`js/sheet-loader.js`）をAIに渡して、
「このサイトで○○したい」と相談してください。各ファイルの先頭に【人向け】【AI向け】の説明があります。

### For AI assistants

- Static site on GitHub Pages. No build step, no framework, no npm. Keep it that way.
- Activity records, news and the recruiting notice come from a Google Sheet published to the web as CSV.
  `js/sheet-config.js` holds the CSV URLs; `js/sheet-loader.js` fetches, parses and renders them.
- HTML hooks use `data-sheet="activities" | "news" | "notice"`. News/notice keep their static HTML as a fallback when loading fails; activities show an error box with details.
- Columns are matched **by header name** (NFKC-normalized, whitespace removed), not by position. Header names are defined in `COLUMNS` in `sheet-loader.js` and must match row 1 of each sheet:
  - 活動記録: 年, 日付, 場所, 種類, 内容, 写真 (required: 年, 場所, 種類)
  - ニュース: 日付, 本文, NEW表示 (required: 日付, 本文)
  - お知らせ: 表示, 見出し, 本文, メモ (required: 表示, 見出し; メモ is not displayed)
- Row order in the sheet is oldest → newest (new rows are appended at the bottom). Rendering is newest first.
- 種類 values map to tag classes in `TYPE_CLASS`. Adding a type requires three edits: `TYPE_CLASS`, a color in `css/sheet.css` (`.tag-xxx` and `.record-card.type-xxx`), and the dropdown in the sheet.
- Always insert sheet text with `textContent`, never `innerHTML`.
- Many pages repeat the same header/menu markup by hand; when changing the menu, update every HTML file.
- Past pitfalls in this repo: CSS accidentally placed inside an `@media` block, missing closing `</div>` before `<footer>`, and filename case mismatches. Check brace balance and tag nesting after edits.
