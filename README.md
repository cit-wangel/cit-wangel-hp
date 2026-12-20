# 千葉工業大学ワンダーフォーゲル同好会 ホームページ

公開URL: https://cit-wangel.github.io/

リポジトリ名を `cit-wangel.github.io` にしているので、一番上の住所で公開されます（名前を変えると住所も変わるので注意）。

GitHub Pages で公開している、HTML/CSS/JavaScript だけのサイトです（ビルド作業なし）。
`main` ブランチの中身が変わると、1〜3分でサイトに反映されます。

---

## ふだんの更新に、このリポジトリ（GitHub）は使いません

| だれが | 何をする | 使うもの |
|---|---|---|
| HP・SNS担当 | 活動記録を追加 | Googleフォーム「活動記録フォーム」 |
| HP・SNS担当 | ニュースを追加 | Googleフォーム「ニュースフォーム」 |
| HP・SNS担当 | 募集中／募集終了の切り替え、新しい主将の年度・名前・メッセージ・写真 | Googleフォーム「募集・主将フォーム」 |
| HP・SNS担当 | 間違った投稿の修正・削除、お知らせの文面の変更 | スプレッドシート「HP_data」 |
| 緊急時だけ | デザイン変更、サイトが壊れたときの修理 | このリポジトリ（GitHubのWeb画面）＋ AI |

### データの流れ

```
フォーム → スプレッドシート「HP_data」の「回答_〇〇」タブ
         → 式で「公開_〇〇」タブにまとまる
         → サイトを開いた人のブラウザが「公開_〇〇」を読み込んで表示
```

---

## 緊急時（サイトが壊れた・デザインを変えたい）

**まず「元に戻す」。直すのはその後。**

1. GitHub（このページ）で、上の「Commits」または各ファイルの「History」を開き、最後に正しく動いていた版を探す
2. その版のファイルを開き、中身をコピーして、今のファイルに貼り付けて「Commit changes」
3. それでもわからなければ、このREADMEと関係しそうなファイルをAIに渡して相談する（下の「AIに渡す説明」）

GitHubの操作はすべてブラウザでできます（ファイルを開く → 右上の鉛筆マーク → 書き換え → Commit changes）。
VSCode や git コマンドは使わなくて大丈夫です。

注意：ファイル名の大文字・小文字は区別されます（`Link.html` と `link.html` は別物）。

---

## ファイルの役割

| ファイル | 役割 |
|---|---|
| `index.html` | トップページ（ニュース・お知らせはシートから自動表示） |
| `First.html` / `Q&A.html` | はじめに／Q&A（文章は直接書いてある） |
| `Message.html` | 主将メッセージ（シートから自動表示） |
| `Details.html` / `Details1.html` | 活動内容・活動紹介 |
| `Details2.html` | 活動記録（シートから自動表示） |
| `Link.html` | リンク集 |
| `js/sheet-config.js` | 読み込むスプレッドシートのURL |
| `js/sheet-loader.js` | シートを読み込んで表示するプログラム |
| `css/style.css` | サイト全体の見た目 |
| `css/sheet.css` | 活動記録カード・お知らせ枠の見た目 |
| `css/slide.css` | トップのスライドショー |
| `images/` | 画像 |

---

## よくある症状

- **活動記録ページに「読み込めませんでした」と出る** → 「担当者向けの詳細」に原因が出る。多いのは ①スプレッドシートのタブ名や見出しが変えられた ②共有の「リンクを知っている全員（閲覧者）」が外された。
- **フォームで送ったのにサイトに出ない** → 数分待つ。それでも出ないなら、スプレッドシートの「公開_」タブにその行が出ているか確認。出ていなければ、フォームの質問の順番が変わっていないか確認。
- **写真が出ない** → 写真が入っているドライブのフォルダが「リンクを知っている全員」で共有されていないと表示できない。表示できないときは「写真を見る」リンクに自動で切り替わる。
- **トップのニュース・お知らせ、主将メッセージが古い内容のまま** → 読み込みに失敗すると、HTMLに書いてある予備の表示が出る。上の①②を確認。

---

## AIに渡す説明（For AI assistants）

The person asking you for help is probably not a programmer. Give step-by-step instructions that can be done in the GitHub web UI (open file → pencil icon → edit → "Commit changes"). Prefer restoring a previous working version over writing new code.

- Static site on GitHub Pages. No build step, no framework, no npm. Keep it that way.
- Activity records, news, the recruiting notice and the captain's message come from the Google Sheet "HP_data", read in the browser as CSV via the gviz endpoint (`.../gviz/tq?tqx=out:csv&headers=1&sheet=<tab>`). The sheet must be shared as "anyone with the link: viewer".
- Tabs in the sheet:
  - `回答_活動記録`, `回答_ニュース`, `回答_募集主将`: Google Form response tabs (A = timestamp, then questions in form order).
  - `活動記録_手入力`, `ニュース_手入力`, `主将_手入力`: records entered by hand (data up to 2026).
  - `公開_活動記録` (年, 日付, 場所, 種類, 内容, 写真), `公開_ニュース` (日付, 本文, NEW表示), `公開_募集主将` (募集状況, 主将の名前, メッセージ, 写真, 年度): formula tabs that stack the manual tab and the response tab **by column position** and convert everything to text. The site reads only these, plus `お知らせの文面` (状態, 見出し, 本文, メモ).
- `js/sheet-config.js` holds the four CSV URLs; `js/sheet-loader.js` fetches, parses and renders them into elements marked `data-sheet="activities" | "news" | "notice" | "captain"`.
- Columns are matched **by header name** in the 公開_ tabs (NFKC-normalized, whitespace removed). Names are listed in `COLUMNS` in `sheet-loader.js`.
- Row order: oldest at the top, newest at the bottom. Activities and news render newest first. `公開_募集主将` (募集状況, 主将の名前, メッセージ, 写真, 年度) stacks `主将_手入力` and `回答_募集主将`. 募集状況 uses the last non-empty value. Message.html lists every captain, newest 年度 first; for each 年度 the last row with a name, message or photo wins (re-sending fixes typos). Only the newest news item can show NEW.
- 種類 values map to tag classes in `TYPE_CLASS`. Adding a type needs three edits: `TYPE_CLASS`, colors in `css/sheet.css`, and the choices in the activity form.
- news / notice / captain keep their static HTML as a fallback when loading fails; activities show an error box with details.
- Always insert sheet text with `textContent`, never `innerHTML`.
- Many pages repeat the same header/menu markup by hand; when changing the menu, update every HTML file.
- Past pitfalls in this repo: CSS accidentally placed inside an `@media` block, missing closing `</div>` before `<footer>`, filename case mismatches, and Google Sheets turning "6/20" into a date serial number (handled in the formulas and in `formatActivityDate`).
