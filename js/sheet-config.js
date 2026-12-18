/* ==========================================================================
   sheet-config.js ── スプレッドシートの「住所」を書いておく設定ファイル
   ==========================================================================

   【人向け】
   このサイトの「活動記録」「ニュース」「お知らせ（募集中/募集終了）」は、
   サークル共用アカウントのGoogleスプレッドシートから読み込んで表示しています。
   ここに書いてあるのは、そのスプレッドシートの中身をCSV（表のデータ）として取り出すURLです。
   URLの途中の長い英数字（/d/ と /gviz の間）がスプレッドシートのIDです。
   スプレッドシートを作り直したら、そのIDだけを3か所とも新しいものに置き換えます。

   ★ふだんの更新でこのファイルを触る必要はありません★
   触るのは次のときだけです：
     ・スプレッドシートを作り直した／別のものに引っ越したとき
   スプレッドシートのIDは、スプレッドシートを開いたときのアドレスの
   https://docs.google.com/spreadsheets/d/【ここ】/edit の部分です。
   URLは必ず "（ダブルクォート）で囲んだまま、中身だけ貼り替えます。

   【AI向け】
   - window.WANGEL_SHEET_CONFIG を js/sheet-loader.js が読む。
   - 今は gviz の CSV 出力を使っている：
     https://docs.google.com/spreadsheets/d/<スプレッドシートID>/gviz/tq?tqx=out:csv&headers=1&sheet=<シート名をURLエンコード>
     これはスプレッドシートの共有が「リンクを知っている全員（閲覧者）」のときに動く。
     「ウェブに公開」のCSV URL（.../pub?gid=...&output=csv）に差し替えても動く。
   - URLが空文字のときは読み込みをせず、HTMLに書いてある予備の表示のまま。
   ========================================================================== */

window.WANGEL_SHEET_CONFIG = {

	// 「活動記録」シートのCSV公開URL（Details2.html で使う）
	activitiesCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E6%B4%BB%E5%8B%95%E8%A8%98%E9%8C%B2",

	// 「ニュース」シートのCSV公開URL（index.html で使う）
	newsCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9",

	// 「お知らせ」シートのCSV公開URL（index.html で使う）
	noticeCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E3%81%8A%E7%9F%A5%E3%82%89%E3%81%9B",

	// トップページに出すニュースの件数
	newsCount: 3,

	// 読み込みをあきらめるまでの秒数
	timeoutSeconds: 10
};
