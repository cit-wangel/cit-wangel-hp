/* ==========================================================================
   sheet-loader.js ── スプレッドシートの中身をサイトに表示するプログラム
   ==========================================================================

   【人向け】
   ★ふだんの更新でこのファイルを触る必要はありません★
   活動記録・ニュースはSNS担当がフォームから、募集状況・主将メッセージはHP・SNS担当がフォームから更新します。
   フォームの回答はスプレッドシート「HP_data」に入り、「公開_」で始まるタブにまとめられ、
   このプログラムがそれを読んで表示します。
   このファイルを直すのは「スプレッドシートに新しい列を増やしたい」
   「種類（タグ）を増やしたい」など、仕組みそのものを変えたいときだけです。
   その場合は、このファイルと README.md をAIに渡して相談すると早いです。

     よくある変更と、直す場所：
       ・種類（タグ）を増やしたい → 下の TYPE_CLASS に1行足し、
                                     css/sheet.css に色を1行足し、
                                     スプレッドシートのプルダウンにも足す（3か所セット）
       ・ニュースの件数を変えたい   → js/sheet-config.js の newsCount
       ・列の名前を変えたい         → 下の COLUMNS と、スプレッドシートの見出しを両方変える
                                     （「公開_」タブの見出しは自分で書いた文字。フォームの質問名とは別）

   【AI向け】
   - 設定は js/sheet-config.js の window.WANGEL_SHEET_CONFIG（CSV公開URLなど）。
   - HTML側の差し込み先は data-sheet 属性で探す：
       data-sheet="activities" … Details2.html。活動記録カードを丸ごと描画する
       data-sheet="news"       … index.html の <dl>。中身を差し替える
       data-sheet="notice"     … index.html。お知らせ枠を差し替える
       data-sheet="captain"    … Message.html。歴代主将（年度・名前・写真・メッセージ）を新しい順に並べる
     news / notice / captain は、HTMLに書かれた中身が「予備の表示」。読み込みに失敗したら
     そのまま残す（＝サイトが空っぽにならない）。activities は失敗時にメッセージを出す。
   - 読むタブ（スプレッドシート「HP_data」）：
       公開_活動記録 … 活動記録_手入力 ＋ 回答_活動記録（フォーム）を式でまとめたもの
       公開_ニュース … ニュース_手入力 ＋ 回答_ニュース（フォーム）
       公開_募集主将     … 主将_手入力 ＋ 回答_募集主将（フォーム）。募集状況は「一番下の空でない値」。
                       主将は年度ごとに1人（同じ年度は一番下の行）で、新しい年度から順に全員表示
       お知らせの文面 … 状態（募集中/募集終了）ごとの見出し・本文
     「公開_」タブは列の位置で回答タブを参照しているので、フォームの質問名を変えても止まらない。
     質問の順番を変えたり消したりすると列がずれるので注意。
   - 列は「位置」ではなく「見出しの名前」で探す（COLUMNS）。見出しは
     NFKC正規化＋空白除去して比較するので、全角/半角や空白の違いは吸収する。
   - シートの行の順番：新しい記録ほど下。表示は新しい順（下の行が上）。
   - セルの文字は必ず textContent で入れる（innerHTMLは使わない＝HTMLとして解釈させない）。
   - 外部ライブラリなし。素のJavaScriptのみ。
   ========================================================================== */

(function () {
	"use strict";

	/* ---- スプレッドシートの見出し名（1行目）。ここを変えたらシート側も同じ名前に ---- */
	var COLUMNS = {
		activities: { required: ["年", "場所", "種類"], optional: ["日付", "内容", "写真"] },
		news:       { required: ["日付", "本文"],       optional: ["NEW表示"] },
		manager:    { required: ["募集状況"],           optional: ["主将の名前", "メッセージ", "写真", "年度"] },
		noticeText: { required: ["状態", "見出し"],     optional: ["本文"] }
	};

	/* ---- 「種類」の値 → タグの色クラス（色そのものは css/style.css と css/sheet.css） ---- */
	var TYPE_CLASS = {
		"登山": "tag-climb",
		"ハイキング": "tag-hike",
		"スキー・スノボ": "tag-ski",
		"合宿": "tag-camp",
		"イベント": "tag-event",
		"その他": "tag-other"
	};

	var CONFIG = window.WANGEL_SHEET_CONFIG || {};

	/* ======================== CSVの読み込み ======================== */

	// CSV文字列 → 2次元配列。"..." で囲まれたカンマ・改行・"" にも対応
	function parseCsv(text) {
		text = String(text).replace(/^\uFEFF/, "");
		var rows = [], row = [], field = "", inQuotes = false;
		for (var i = 0; i < text.length; i++) {
			var ch = text[i];
			if (inQuotes) {
				if (ch === '"') {
					if (text[i + 1] === '"') { field += '"'; i++; }
					else { inQuotes = false; }
				} else { field += ch; }
			} else if (ch === '"') { inQuotes = true; }
			else if (ch === ",") { row.push(field); field = ""; }
			else if (ch === "\n" || ch === "\r") {
				if (ch === "\r" && text[i + 1] === "\n") { i++; }
				row.push(field); rows.push(row); row = []; field = "";
			} else { field += ch; }
		}
		if (field !== "" || row.length) { row.push(field); rows.push(row); }
		return rows;
	}

	// 見出しの比較用：全角/半角をそろえ、空白を消す
	function normalizeHeader(s) {
		s = String(s || "");
		if (s.normalize) { s = s.normalize("NFKC"); }
		return s.replace(/\s+/g, "");
	}

	function clean(s) { return String(s == null ? "" : s).trim(); }

	// 2次元配列 → [{年:..., 場所:...}, ...]。必須の列が無ければエラーを投げる
	function toObjects(rows, spec, sheetLabel) {
		if (!rows.length) { throw new Error("「" + sheetLabel + "」シートが空です。"); }
		var header = rows[0].map(normalizeHeader);
		var index = {};
		spec.required.concat(spec.optional).forEach(function (name) {
			var pos = header.indexOf(normalizeHeader(name));
			if (pos >= 0) { index[name] = pos; }
		});
		var missing = spec.required.filter(function (name) { return !(name in index); });
		if (missing.length) {
			throw new Error("「" + sheetLabel + "」シートに見出し「" + missing.join("」「") +
				"」が見つかりません。1行目（見出し行）が書き換えられていないか確認してください。");
		}
		var items = [];
		for (var r = 1; r < rows.length; r++) {
			var obj = {}, hasValue = false;
			Object.keys(index).forEach(function (name) {
				obj[name] = clean(rows[r][index[name]]);
				if (obj[name] !== "") { hasValue = true; }
			});
			if (hasValue) { items.push(obj); } // 空行は無視
		}
		return items;
	}

	function fetchCsv(url) {
		var seconds = CONFIG.timeoutSeconds || 10;
		var controller = window.AbortController ? new AbortController() : null;
		var timer = controller ? setTimeout(function () { controller.abort(); }, seconds * 1000) : null;
		return fetch(url, { cache: "no-store", signal: controller ? controller.signal : undefined })
			.then(function (res) {
				if (!res.ok) { throw new Error("スプレッドシートの取得に失敗しました（HTTP " + res.status + "）。「ウェブに公開」が解除されていないか確認してください。"); }
				return res.text();
			})
			.then(function (text) {
				if (/^\s*<(!doctype|html)/i.test(text)) {
					throw new Error("CSVではなくWebページが返ってきました。sheet-config.js のURLが「ウェブに公開」のCSV用URLか確認してください。");
				}
				return parseCsv(text);
			})
			.catch(function (err) {
				if (err && err.name === "AbortError") {
					throw new Error(seconds + "秒以内に読み込めませんでした（通信が遅いか、Googleに接続できません）。");
				}
				throw err;
			})
			.then(function (rows) { if (timer) { clearTimeout(timer); } return rows; },
			      function (err) { if (timer) { clearTimeout(timer); } throw err; });
	}

	function el(tag, className, text) {
		var node = document.createElement(tag);
		if (className) { node.className = className; }
		if (text != null) { node.textContent = text; }
		return node;
	}

	/* ======================== 値の整え方 ======================== */

	// 年：「2027」「２０２７年」などから4桁の数字を取り出す。無ければ null
	function parseYear(value, dateText) {
		var s = normalizeHeader(value) + " " + normalizeHeader(dateText);
		var m = s.match(/(19|20)\d{2}/);
		return m ? parseInt(m[0], 10) : null;
	}

	// 日付：シート側で日付形式に変わってしまった「2026/06/20」なども「6/20」に戻す
	function formatActivityDate(raw) {
		var s = normalizeHeader(raw);
		var m;
		if (s === "" || s === "不明" || s === "日付不明") { return "日付不明"; }
		if (/^\d{5}$/.test(s)) { // 日付が数字（シリアル値）になってしまった場合
			var d = new Date(Date.UTC(1899, 11, 30) + parseInt(s, 10) * 86400000);
			return (d.getUTCMonth() + 1) + "/" + d.getUTCDate();
		}
		if ((m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})$/))) { return (+m[2]) + "/" + (+m[3]); }
		if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) { return (+m[1]) + "/" + (+m[2]); }
		if ((m = s.match(/^(\d{4})\/(.+)$/))) { return m[2]; } // 「2026/9/1,2,3」→「9/1,2,3」
		return clean(raw);
	}

	function formatNewsDate(raw) {
		var s = normalizeHeader(raw);
		var m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
		return m ? m[1] + "/" + (+m[2]) + "/" + (+m[3]) : clean(raw);
	}

	// 写真：Googleドライブの共有リンクは表示用の画像URLに変換する
	//   戻り値 { img: 画像として表示するURL or null, link: クリック先URL }
	function photoInfo(raw) {
		var s = clean(String(raw || "").split(/[,\s]+/)[0]); // フォームで複数枚送られたら1枚目
		if (!s) { return null; }
		if (/^images\//.test(s)) { return { img: s, link: s }; }      // サイト内の画像
		if (!/^https?:\/\//i.test(s)) { return null; }                 // URLでなければ無視
		var drive = s.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=|thumbnail\?(?:.*&)?id=)([\w-]{10,})/);
		if (drive) { return { img: "https://drive.google.com/thumbnail?id=" + drive[1] + "&sz=w1000", link: s }; }
		if (/\.(jpe?g|png|gif|webp)(\?|$)/i.test(s)) { return { img: s, link: s }; }
		return { img: null, link: s };                                 // Googleフォトのアルバムなど
	}

	/* ======================== 活動記録（Details2.html） ======================== */

	function buildCard(item) {
		var type = clean(item["種類"]);
		var tagClass = TYPE_CLASS[type] || "tag-other";
		var card = el("article", "record-card " + tagClass.replace("tag-", "type-"));
		var body = el("div", "record-body");
		var photo = photoInfo(item["写真"]);
		var link = photo && photo.link ? photo.link : null;

		function addPhotoLink() {
			if (!link || body.querySelector(".record-photo-link")) { return; }
			var a = el("a", "record-photo-link", "📷 写真を見る");
			a.href = link; a.target = "_blank"; a.rel = "noopener";
			body.appendChild(a);
		}

		if (photo && photo.img) {
			card.classList.add("has-photo");
			var frame = el("a", "record-photo");
			frame.href = link; frame.target = "_blank"; frame.rel = "noopener";
			var img = el("img");
			img.loading = "lazy";
			img.alt = clean(item["場所"]) + "の写真";
			img.src = photo.img;
			img.onerror = function () { // 画像が表示できない（共有設定ミスなど）→ リンクだけ残す
				card.classList.remove("has-photo");
				if (frame.parentNode) { frame.parentNode.removeChild(frame); }
				addPhotoLink();
			};
			frame.appendChild(img);
			card.appendChild(frame);
		}

		body.appendChild(el("p", "record-date", formatActivityDate(item["日付"])));
		body.appendChild(el("p", "record-place", clean(item["場所"]) || "場所未記入"));
		var meta = el("p", "record-meta");
		meta.appendChild(el("span", "tag " + tagClass, type || "その他"));
		if (clean(item["内容"])) { meta.appendChild(el("span", "record-note", clean(item["内容"]))); }
		body.appendChild(meta);
		if (photo && !photo.img) { addPhotoLink(); }
		card.appendChild(body);
		return card;
	}

	function renderActivities(root, items) {
		// 年ごとにまとめる（シートの下の行ほど新しい → 逆順にして新しい順）
		var groups = {}, years = [];
		items.slice().reverse().forEach(function (item) {
			var y = parseYear(item["年"], item["日付"]);
			var key = y === null ? "unknown" : String(y);
			if (!groups[key]) { groups[key] = []; years.push(key); }
			groups[key].push(item);
		});
		years.sort(function (a, b) {
			if (a === "unknown") { return 1; }
			if (b === "unknown") { return -1; }
			return b - a;
		});

		root.innerHTML = "";
		if (!years.length) {
			root.appendChild(el("p", "sheet-message", "まだ活動記録がありません。"));
			return;
		}

		var nav = el("ul", "year-nav");
		years.forEach(function (key) {
			var li = el("li");
			var a = el("a", null, key === "unknown" ? "年不明" : key + "年");
			a.href = "#y" + key;
			li.appendChild(a);
			nav.appendChild(li);
		});
		root.appendChild(nav);

		years.forEach(function (key) {
			var section = el("section", "year-block");
			section.id = "y" + key;
			section.appendChild(el("h3", null, (key === "unknown" ? "年不明" : key + "年") + "（" + groups[key].length + "件）"));
			var grid = el("div", "record-grid");
			groups[key].forEach(function (item) { grid.appendChild(buildCard(item)); });
			section.appendChild(grid);
			root.appendChild(section);
		});
	}

	function showActivitiesError(root, err) {
		root.innerHTML = "";
		var box = el("div", "sheet-error");
		box.appendChild(el("p", null, "活動記録を読み込めませんでした。時間をおいてページを再読み込みしてください。"));
		var details = el("details");
		details.appendChild(el("summary", null, "担当者向けの詳細"));
		details.appendChild(el("p", null, err && err.message ? err.message : String(err)));
		box.appendChild(details);
		root.appendChild(box);
	}

	/* ======================== ニュース（index.html） ======================== */

	function renderNews(dl, items) {
		var count = CONFIG.newsCount || 3;
		var latest = items.slice(-count).reverse(); // 一番下の行が最新
		if (!latest.length) { return; }
		dl.innerHTML = "";
		latest.forEach(function (item, i) {
			dl.appendChild(el("dt", null, formatNewsDate(item["日付"])));
			var dd = el("dd", null, item["本文"]);
			// NEWは一番新しいニュースにだけ付ける（古いNEWは自動で消える）
			if (i === 0 && normalizeHeader(item["NEW表示"]) === "あり") { dd.appendChild(el("span", "newicon", "NEW")); }
			dl.appendChild(dd);
		});
	}

	/* ======================== 募集・主将フォームの更新（お知らせ・主将） ======================== */

	// 歴代主将の一覧を作る
	//   名前・メッセージ・写真のどれかが入っている行を1人分として、年度ごとに「一番下の行」を使う
	//   （同じ年度で送り直したら、新しい方で上書き＝打ち間違いの修正になる）
	//   並びは年度の新しい順。年度が空の行は、いちばん上に出す（年度の入れ忘れでも表示はされる）
	function captainList(items) {
		var byYear = {}, noYear = [];
		items.forEach(function (item) {
			var entry = {
				year: parseYear(item["年度"], ""),
				name: clean(item["主将の名前"]),
				message: clean(item["メッセージ"]),
				photo: clean(item["写真"])
			};
			if (!entry.name && !entry.message && !entry.photo) { return; }
			if (entry.year === null) { noYear.unshift(entry); }
			else { byYear[entry.year] = entry; }
		});
		var years = Object.keys(byYear).map(Number).sort(function (x, y) { return y - x; });
		return noYear.concat(years.map(function (y) { return byYear[y]; }));
	}

	// 列ごとに「一番下の、空でない値」を取り出す（募集状況に使う＝HP・SNS担当が最後に選んだ状態）
	function latestValues(items) {
		var latest = {};
		items.forEach(function (item) {
			Object.keys(item).forEach(function (key) {
				if (clean(item[key]) !== "") { latest[key] = clean(item[key]); }
			});
		});
		return latest;
	}

	// お知らせ枠（index.html）
	function renderNotice(root, status, templates) {
		if (!status) { return; }                          // まだ募集・主将フォームの回答がない → 予備の表示のまま
		var key = normalizeHeader(status);
		if (key === "表示しない") { root.innerHTML = ""; return; }
		var t = templates.filter(function (row) { return normalizeHeader(row["状態"]) === key; })[0];
		if (!t) {
			console.warn("[sheet-loader] お知らせの文面に「" + status + "」の行がありません");
			return;
		}
		root.innerHTML = "";
		var section = el("section", "notice-box");
		section.appendChild(el("h2", null, t["見出し"]));
		if (clean(t["本文"])) { section.appendChild(el("p", null, t["本文"])); }
		root.appendChild(section);
	}

	// 歴代主将の写真・名前・メッセージ（Message.html）。新しい年度が上
	function renderCaptains(root, list) {
		if (!list.length) { return; }                    // まだ回答がない → 予備の表示のまま
		root.innerHTML = "";
		list.forEach(function (c) {
			var entry = el("article", "captain-entry");
			var title = (c.year ? c.year + "年度 " : "") + "主将" + (c.name ? " " + c.name : "");
			entry.appendChild(el("h3", "captain-title", title));
			var photo = photoInfo(c.photo);
			if (photo && photo.img) {
				var wrap = el("div", "staff-photo-wrap");
				var img = el("img");
				img.src = photo.img;
				img.alt = title;
				img.loading = "lazy";
				img.onerror = function () { if (wrap.parentNode) { wrap.parentNode.removeChild(wrap); } };
				wrap.appendChild(img);
				entry.appendChild(wrap);
			}
			var box = el("div", "message-box");
			// 空行で段落を分け、段落の中の改行はそのまま改行にする
			c.message.split(/\n\s*\n/).forEach(function (para) {
				if (!clean(para)) { return; }
				var p = el("p");
				clean(para).split("\n").forEach(function (line, i) {
					if (i > 0) { p.appendChild(document.createElement("br")); }
					p.appendChild(document.createTextNode(line));
				});
				box.appendChild(p);
			});
			if (c.name) {
				box.appendChild(el("p", "message-signature",
					"千葉工業大学ワンダーフォーゲル同好会 " + (c.year ? c.year + "年度 " : "") + "主将 " + c.name));
			}
			entry.appendChild(box);
			root.appendChild(entry);
		});
	}

	/* ======================== 起動 ======================== */

	function load(kind, url, label, onSuccess, onError) {
		if (!url) {
			var msg = "js/sheet-config.js に「" + label + "」のURLが設定されていません。";
			console.warn("[sheet-loader] " + msg);
			if (onError) { onError(new Error(msg)); }
			return;
		}
		fetchCsv(url)
			.then(function (rows) { onSuccess(toObjects(rows, COLUMNS[kind], label)); })
			.catch(function (err) {
				console.error("[sheet-loader] " + label + ": " + err.message);
				if (onError) { onError(err); }
			});
	}

	function start() {
		var activities = document.querySelector('[data-sheet="activities"]');
		if (activities) {
			load("activities", CONFIG.activitiesCsvUrl, "公開_活動記録",
				function (items) { renderActivities(activities, items); },
				function (err) { showActivitiesError(activities, err); });
		}
		var news = document.querySelector('[data-sheet="news"]');
		if (news) { // 失敗したらHTMLに書いてある予備のニュースのまま
			load("news", CONFIG.newsCsvUrl, "公開_ニュース", function (items) { renderNews(news, items); });
		}
		var notice = document.querySelector('[data-sheet="notice"]');
		var captain = document.querySelector('[data-sheet="captain"]');
		if (notice || captain) { // 失敗したらHTMLに書いてある予備の表示のまま
			load("manager", CONFIG.managerCsvUrl, "公開_募集主将", function (items) {
				var latest = latestValues(items);
				if (captain) { renderCaptains(captain, captainList(items)); }
				if (notice) {
					load("noticeText", CONFIG.noticeTextCsvUrl, "お知らせの文面", function (templates) {
						renderNotice(notice, latest["募集状況"], templates);
					});
				}
			});
		}
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", start);
	} else {
		start();
	}
})();
