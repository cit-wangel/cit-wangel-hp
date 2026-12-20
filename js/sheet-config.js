/* ==========================================================================
   sheet-config.js ── スプレッドシートの「住所」を書いておく設定ファイル
   ==========================================================================

   【人向け】
   このサイトの「活動記録」「ニュース」「お知らせ（募集中/募集終了）」「主将メッセージ」は、
   Googleスプレッドシート「HP_data」から読み込んで表示しています。
   ここに書いてあるのは、そのスプレッドシートの中身をCSV（表のデータ）として取り出すURLです。

   ★ふだんの更新でこのファイルを触る必要はありません★
   触るのは、スプレッドシートを作り直した／別のものに引っ越したときだけです。
   そのときは、URLの途中の長い英数字（/d/ と /gviz の間＝スプレッドシートのID）を、
   4か所とも新しいIDに置き換えます。IDはスプレッドシートを開いたときのアドレスの
   https://docs.google.com/spreadsheets/d/【ここ】/edit の部分です。
   URLは必ず "（ダブルクォート）で囲んだまま、中身だけ貼り替えます。

   【AI向け】
   - window.WANGEL_SHEET_CONFIG を js/sheet-loader.js が読む。
   - gviz の CSV 出力を使っている：
     https://docs.google.com/spreadsheets/d/<ID>/gviz/tq?tqx=out:csv&headers=1&sheet=<タブ名をURLエンコード>
     スプレッドシートの共有が「リンクを知っている全員（閲覧者）」のときに動く。
   - 読むのは「公開_活動記録」「公開_ニュース」「公開_代替わり」「お知らせの文面」の4タブ。
     「公開_」タブは式で手入力タブとフォーム回答タブをまとめ、全部を文字に変換している
     （gviz は列の型が混ざると値を落とすことがあるため）。
   - URLが空文字のときは読み込みをせず、HTMLに書いてある予備の表示のまま。
   ========================================================================== */

window.WANGEL_SHEET_CONFIG = {

	// 「公開_活動記録」タブ（Details2.html で使う）
	activitiesCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E5%85%AC%E9%96%8B_%E6%B4%BB%E5%8B%95%E8%A8%98%E9%8C%B2",

	// 「公開_ニュース」タブ（index.html で使う）
	newsCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E5%85%AC%E9%96%8B_%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9",

	// 「公開_代替わり」タブ（募集状況：index.html、主将メッセージ：Message.html で使う）
	managerCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E5%85%AC%E9%96%8B_%E4%BB%A3%E6%9B%BF%E3%82%8F%E3%82%8A",

	// 「お知らせの文面」タブ（index.html で使う）
	noticeTextCsvUrl: "https://docs.google.com/spreadsheets/d/1b59A8YC_FyVCYgXBrKXurQQ93nY-kKKdzr3kPlsfUHQ/gviz/tq?tqx=out:csv&headers=1&sheet=%E3%81%8A%E7%9F%A5%E3%82%89%E3%81%9B%E3%81%AE%E6%96%87%E9%9D%A2",

	// トップページに出すニュースの件数
	newsCount: 3,

	// 読み込みをあきらめるまでの秒数
	timeoutSeconds: 10
};
