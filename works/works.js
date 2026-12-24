(() => {
  const WORKS = {
    "bluewalker": {
      logo: "./assets/logo-bluewalker.svg",
      category: { en: "Web Simulator · 3D / Audio", ja: "Webシミュレーター · 3D / 音響" },
      year: "2026",
      title: { en: "BLUEWALKER — Tactical Cyber-Operations Console", ja: "BLUEWALKER — Tactical Cyber-Operations Console" },
      description: {
        en: "A cinematic, technically grounded OS-style floating-window web hacking simulator built with Vite, React, TypeScript, Three.js, and the Web Audio API. Every keystroke advances live terminal commands linked to 10 synchronized tactical GUI modules.",
        ja: "映画的かつ技術的リアリティを追求した、OS風フローティングウィンドウ型Webハッキングシミュレーター（Vite + React + TypeScript + Three.js + Web Audio API）。1キー1文字のターミナル入力に連動し、10種のGUIモジュールと音響が同期展開します。",
      },
      highlights: {
        en: [
          "4 selectable mission scenarios (ERP/SWIFT ledger, BGP/SIP intercept, RTSP/HQ-9 radar jamming, super-resolution facial ID) plus endless LIVE-OPS mode",
          "Strict 1-key-per-character terminal engine with kill-chain timeline (ATT&CK tactics, trace meter) and animated command-to-window data links",
          "Free-floating window manager across 11 draggable, 8-way resizable windows with GRID / FOCUS / CASCADE / FREE layouts and dock",
          "10 rich GUI modules (3D globe, 4ch CCTV matrix, radar scope, 2ch spectrogram, hex dump/ROP, network topology) and zero-asset procedural Web Audio",
        ],
        ja: [
          "4つの作戦シナリオ（ERP/SWIFT改ざん、BGP/SIP傍受、RTSP/防空レーダージャミング、超解像顔認証）とエンドレス LIVE-OPS モードを搭載",
          "1キー1文字進行の厳密なターミナル入力エンジン、ATT&CK戦術・逆探知率のキルチェーンタイムライン、ウィンドウ連動演出",
          "全11ウィンドウの自由ドラッグ・8方向リサイズ・ピン留め対応と、GRID / FOCUS / CASCADE / FREE の4レイアウト切替",
          "3D地球儀・4ch監視カメラ・レーダースコープ・声紋スペクトログラム等10種のGUIモジュールと、外部音源ゼロのプロシージャル Web Audio 音響",
        ],
      },
      tags: ["TypeScript", "React", "Vite", "Three.js", "Web Audio API"],
      screenshots: [
        {
          url: "./assets/bluewalker-ui.jpg",
          caption: { en: "BLUEWALKER Tactical Cyber-Operations Console", ja: "BLUEWALKER コンソールイメージ" },
        },
      ],
      repo: "https://github.com/YutoNiki/bluewalker-console",
      demo: {
        url: "https://bluewalker.eucaly-labs.net/",
        label: { en: "Launch App ↗", ja: "アプリを開く ↗" },
      },
    },

    "kokkai": {
      logo: "./assets/logo-kokkai.svg",
      category: { en: "From-Scratch LLM · Self-Hosted", ja: "独自学習LLM · 自宅サーバ運用" },
      year: "2026",
      title: { en: "KokkAI — National Diet Answer Generator", ja: "KokkAI — 国会答弁生成システム" },
      description: {
        en: "A compact Japanese language model (~100M parameters, v2.1 trained on 3B cumulative tokens) built from scratch using National Diet minutes and public Japanese corpora, paired with a parliamentary-proceedings web UI conforming to Japan's Digital Agency Design System (DADS).",
        ja: "国会会議録および公開日本語コーパスを用いてゼロから事前学習した小型日本語言語モデル（約1億パラメータ・v2.1累計30億トークン）と、デジタル庁デザインシステム（DADS）準拠の国会答弁生成Webアプリケーションです。",
      },
      highlights: {
        en: [
          "From-scratch 100.1M-parameter Japanese LLM trained across multiple stages (Pre-training, SFT, and DPO)",
          "Switchable checkpoints (v2.1 DPO / SFT, pure v2 DPO without external models, v1 SFT, and base pre-trained model)",
          "Fine-grained generation controls including Temperature, max output tokens, continuation mode, and one-click sample questions",
          "Clean proceedings-style web interface styled after Japan's Digital Agency Design System, self-hosted on a home server",
        ],
        ja: [
          "100.1Mパラメータの小型日本語LLMをゼロから事前学習し、SFT・DPOまで一貫して構築（v2.1・累計30億トークン）",
          "v2.1最新DPO・SFT、外部モデル不使用の純血v2 DPO、v1、事前学習ベースモデルなど複数チェックポイントを切替可能",
          "Temperature・最大生成トークン数・続き書きモード・ワンクリック質疑例を備えた操作UI",
          "デジタル庁デザインシステム準拠の議事進行風インターフェースを自宅サーバ上でセルフホスト運用",
        ],
      },
      tags: ["Japanese LLM (100M)", "Pre-training", "SFT / DPO", "DADS UI", "Self-Hosted"],
      screenshots: [
        {
          url: "./assets/kokkai-ui.png",
          caption: { en: "KokkAI Web Interface", ja: "KokkAI 画面UI" },
        },
      ],
      note: {
        en: "Hosted privately on a home server — URL is not publicly listed (overview only).",
        ja: "自宅サーバ上で運用しているため、公開URLは掲載せず概要のみ紹介しています。",
      },
    },

    "pearl-peq": {
      logo: "./assets/logo-pearl-peq.svg",
      category: { en: "Android · Audio / USB HID", ja: "Android · オーディオ / USB HID" },
      year: "2026",
      title: { en: "PearlPEQ", ja: "PearlPEQ" },
      description: {
        en: "An unofficial, open-source Android controller app for the TRN Black Pearl USB DAC (Walkplay TE-C). Built from scratch with Kotlin and Jetpack Compose, it communicates directly with the hardware over Android's USB Host API using HID reports (Report ID 0x4B).",
        ja: "TRN Black Pearl USB DAC（Walkplay TE-C）向けの非公式・オープンソース Android コントローラーアプリ。Kotlin と Jetpack Compose でゼロから実装し、Android USB Host API（HID Report ID 0x4B）経由でハードウェアを直接制御します。",
      },
      highlights: {
        en: [
          "10-band Parametric EQ with real-time 20 Hz – 20 kHz frequency response visualization and PK / LS / HS / LP / HP filter support",
          "Now Playing view displaying current track, artist, album artwork, playback controls, and active signal path",
          "Preset management, one-tap EQ ON / BYPASS comparison, and DAC hardware settings",
          "Interactive web-based App UI Demo available without installation",
        ],
        ja: [
          "20 Hz〜20 kHz のリアルタイム周波数特性グラフを備えた10バンド・パラメトリックEQ（PK / LS / HS / LP / HP 対応）",
          "再生中の楽曲情報・アートワーク・操作コントロールと信号経路を表示する Now Playing 画面",
          "プリセット管理、ワンタップの EQ ON / BYPASS 比較、各種 DAC ハードウェア設定",
          "インストール不要で試せる Web 上の UI デモを公開",
        ],
      },
      tags: ["Kotlin", "Jetpack Compose", "Android USB Host API", "USB HID"],
      screenshots: [
        {
          url: "https://raw.githubusercontent.com/YutoNiki/pearl-peq/main/docs/screenshots/01_top.jpg",
          caption: { en: "Top", ja: "トップ" },
        },
        {
          url: "https://raw.githubusercontent.com/YutoNiki/pearl-peq/main/docs/screenshots/02_eq.jpg",
          caption: { en: "10-Band PEQ", ja: "10バンドPEQ" },
        },
        {
          url: "https://raw.githubusercontent.com/YutoNiki/pearl-peq/main/docs/screenshots/03_presets.jpg",
          caption: { en: "Presets", ja: "プリセット" },
        },
        {
          url: "https://raw.githubusercontent.com/YutoNiki/pearl-peq/main/docs/screenshots/04_dac.jpg",
          caption: { en: "DAC", ja: "DAC設定" },
        },
      ],
      repo: "https://github.com/YutoNiki/pearl-peq",
      demo: {
        url: "https://eucaly-labs.net/pearl-peq/",
        label: { en: "Try UI Demo ↗", ja: "UIデモを試す ↗" },
      },
    },

    "hands-up": {
      logo: "./assets/logo-hands-up.svg?v=2",
      category: { en: "Web Application · Edge / IoT", ja: "Webアプリ · 軽量運用" },
      year: "2026",
      title: { en: "HandsUp", ja: "HandsUp" },
      description: {
        en: "A lightweight real-time anonymous Q&A web application for lectures and events. Designed to run continuously on low-memory hardware such as a Raspberry Pi Zero 2 W (512 MB RAM) as a single Node.js process.",
        ja: "授業やイベントで参加者が匿名で質問の投稿・閲覧・いいねを行えるリアルタイムQ&A Webアプリ。Raspberry Pi Zero 2 W（512MB RAM）のような省リソース環境でも単一 Node.js プロセスで常駐稼働できるよう設計されています。",
      },
      highlights: {
        en: [
          "No-login anonymous posting via shared room URL or generated QR code",
          "Automatic sorting by upvotes with power-saving polling that pauses on hidden tabs",
          "JWT-authenticated admin dashboard for room creation, QR export, and archiving",
          "Single-process production architecture using Hono + better-sqlite3 serving static React 19 assets",
        ],
        ja: [
          "ログイン不要でルームURLやQRコードからすぐに匿名質問を投稿可能",
          "いいね数順の自動ソートと、タブ非表示時に自動停止する省電力ポーリング更新",
          "JWT認証付きの管理者ダッシュボード（ルーム作成・QR出力・アーカイブ）",
          "Hono + SQLite + React 19（Vite）を1プロセスで配信する軽量アーキテクチャ",
        ],
      },
      tags: ["TypeScript", "React 19", "Hono", "SQLite", "Raspberry Pi"],
      screenshots: [
        {
          url: "./assets/hands-up-ui.png",
          caption: { en: "HandsUp Q&A Room UI", ja: "HandsUp 質問ルーム画面" },
        },
      ],
      repo: "https://github.com/YutoNiki/hands-up",
    },

    "si-nsa": {
      logo: "./assets/logo-si-nsa.svg",
      category: { en: "Local LLM · Hackathon", ja: "ローカルLLM · ハッカソン" },
      year: "2026",
      title: { en: "SI-NSA", ja: "SI-NSA" },
      description: {
        en: "A privacy-preserving pre-submission academic paper self-review system built for the Okayama University Oitoma Hackathon. Running on the university's on-campus local LLM infrastructure ('Oitoma'), it ensures unpublished manuscripts never leave campus.",
        ja: "岡山大学の学内ローカルLLM基盤「おいとま」上で動作する、論文の投稿前セルフレビューシステム（岡大おいとまハッカソン開発作品）。「論文データを学外に出さない」設計で、査読前の論理・引用・ルール違反を先回りして検出します。",
      },
      highlights: {
        en: [
          "Detects logical leaps, premise-evidence gaps, style violations, and citation mismatches in Japanese and English papers",
          "Writes underlines, highlights, and revision suggestions directly onto PDFs alongside a review dashboard",
          "Network-isolated analysis container that only reaches the on-campus Oitoma LLM API",
          "Audited external search gateway with strict / standard / offline modes for bibliographic verification",
        ],
        ja: [
          "日英の投稿前論文から論理の飛躍・根拠不足・書式違反・引用ミスを自動検出",
          "PDFに直接下線・網掛け・改善案の注釈を書き込み、ダッシュボードで全体像を確認可能",
          "学外通信を遮断し学内おいとまAPIのみと通信する解析コンテナ分離設計",
          "書誌照合のみを許可・監査ログ記録する検索ゲートウェイ（strict / standard / offline の3モード）",
        ],
      },
      tags: ["Python", "Local LLM", "Docker", "Nginx", "PDF Annotation"],
      pdf: {
        url: "./assets/si-nsa-slides.pdf",
        title: { en: "SI-NSA Presentation Slides (PDF)", ja: "SI-NSA 発表スライド（PDF）" },
      },
      repo: "https://github.com/YutoNiki/si-nsa",
      demo: {
        url: "https://oitoma-hackathon.momoshita.jp/",
        label: { en: "Hackathon Page ↗", ja: "ハッカソン詳細 ↗" },
      },
    },

    "openpanet": {
      logo: "./assets/logo-openpanet.svg",
      category: { en: "Desktop / Web · Drawing", ja: "デスクトップ / Web · 描画" },
      year: "2026",
      title: { en: "OpenPanet", ja: "OpenPanet" },
      description: {
        en: "A free, open-source whiteboard app initiated in response to Microsoft Whiteboard's retirement. Works both as a zero-install standalone HTML file in the browser and as a Windows desktop build installable via winget.",
        ja: "Microsoft Whiteboard の終了をきっかけに開発を始めた、無料のオープンソース・ホワイトボードアプリ。ブラウザで即起動できる単体HTML版に加え、winget 対応の Windows インストーラ／ポータブル版を提供しています。",
      },
      highlights: {
        en: [
          "Runs standalone directly in modern browsers with no installation required",
          "Pressure-sensitive strokes driven by PointerEvent.pressure via Windows Ink",
          "High-frequency stroke capture using pointerrawupdate and getCoalescedEvents()",
          "Pen-tail eraser detection and automatic pen/touch switching for Wacom tablets",
        ],
        ja: [
          "インストール不要でブラウザから即試用できるスタンドアロン構成",
          "Windows Ink 経由の筆圧感知（PointerEvent.pressure）による滑らかな線幅制御",
          "pointerrawupdate と getCoalescedEvents() による高精度なペン追従",
          "Wacom ペンテールの消しゴム判定や自動ペン切替、winget ローカルマニフェスト対応",
        ],
      },
      tags: ["HTML5 Canvas", "JavaScript", "Pointer Events", "Windows / winget"],
      screenshots: [
        {
          url: "https://raw.githubusercontent.com/YutoNiki/OpenPanet/main/UI-image.png",
          caption: { en: "OpenPanet UI", ja: "OpenPanet 画面" },
        },
      ],
      repo: "https://github.com/YutoNiki/OpenPanet",
      demo: {
        url: "https://yutoniki.github.io/OpenPanet/openpanet.html",
        label: { en: "Try Live App ↗", ja: "ブラウザで試す ↗" },
      },
    },
  };

  const modal = document.getElementById("workModal");
  if (!modal) return;

  const metaEl = document.getElementById("modalMeta");
  const logoEl = document.getElementById("modalLogo");
  const titleEl = document.getElementById("modalTitle");
  const galleryEl = document.getElementById("modalGallery");
  const pdfEl = document.getElementById("modalPdf");
  const descEl = document.getElementById("modalDesc");
  const highlightsEl = document.getElementById("modalHighlights");
  const tagsEl = document.getElementById("modalTags");
  const repoEl = document.getElementById("modalRepo");
  const demoEl = document.getElementById("modalDemo");
  const noteEl = document.getElementById("modalNote");
  const closeBtn = document.getElementById("modalClose");

  let activeWorkId = null;
  let pdfRenderToken = 0;

  function renderPdfViewer(pdfInfo, lang) {
    pdfEl.innerHTML = "";
    const token = ++pdfRenderToken;

    const stage = document.createElement("div");
    stage.className = "work-pdf-stage";

    const canvas = document.createElement("canvas");
    canvas.className = "work-pdf-canvas";

    const status = document.createElement("div");
    status.className = "work-pdf-status";
    status.textContent = lang === "ja" ? "スライドを読み込み中..." : "Loading slides...";

    stage.appendChild(canvas);
    stage.appendChild(status);

    const controls = document.createElement("div");
    controls.className = "work-pdf-controls";

    const pager = document.createElement("div");
    pager.className = "work-pdf-pager";

    const prevBtn = document.createElement("button");
    prevBtn.type = "button";
    prevBtn.className = "work-pdf-btn";
    prevBtn.textContent = "← Prev";
    prevBtn.disabled = true;

    const pageIndicator = document.createElement("span");
    pageIndicator.className = "work-pdf-page";
    pageIndicator.textContent = "— / —";

    const nextBtn = document.createElement("button");
    nextBtn.type = "button";
    nextBtn.className = "work-pdf-btn";
    nextBtn.textContent = "Next →";
    nextBtn.disabled = true;

    pager.appendChild(prevBtn);
    pager.appendChild(pageIndicator);
    pager.appendChild(nextBtn);

    const openLink = document.createElement("a");
    openLink.className = "work-pdf-link";
    openLink.href = pdfInfo.url;
    openLink.target = "_blank";
    openLink.rel = "noreferrer";
    openLink.textContent = lang === "ja" ? "PDFを別タブで開く ↗" : "Open PDF in new tab ↗";

    controls.appendChild(pager);
    controls.appendChild(openLink);

    pdfEl.appendChild(stage);
    pdfEl.appendChild(controls);
    pdfEl.hidden = false;

    const pdfjsLib = window.pdfjsLib;
    if (!pdfjsLib) {
      status.textContent = lang === "ja" ? "PDFビューアを読み込めませんでした。" : "PDF preview unavailable.";
      return;
    }

    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

    let pdfDoc = null;
    let currentPage = 1;
    let rendering = false;
    let pendingPage = null;

    function updateButtons() {
      if (!pdfDoc) return;
      pageIndicator.textContent = `${currentPage} / ${pdfDoc.numPages}`;
      prevBtn.disabled = currentPage <= 1;
      nextBtn.disabled = currentPage >= pdfDoc.numPages;
    }

    function drawPage(num) {
      if (!pdfDoc || token !== pdfRenderToken) return;
      rendering = true;
      pdfDoc.getPage(num).then((page) => {
        if (token !== pdfRenderToken) return;
        const baseViewport = page.getViewport({ scale: 1 });
        const stageWidth = stage.clientWidth || 624;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const scale = (stageWidth / baseViewport.width) * dpr;
        const viewport = page.getViewport({ scale });

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const ctx = canvas.getContext("2d");
        return page.render({ canvasContext: ctx, viewport }).promise;
      }).then(() => {
        if (token !== pdfRenderToken) return;
        status.hidden = true;
        rendering = false;
        updateButtons();
        if (pendingPage !== null) {
          const next = pendingPage;
          pendingPage = null;
          drawPage(next);
        }
      }).catch(() => {
        if (token !== pdfRenderToken) return;
        status.hidden = false;
        status.textContent = lang === "ja" ? "PDFの表示に失敗しました。" : "Failed to render PDF.";
      });
    }

    function queuePage(num) {
      currentPage = num;
      updateButtons();
      if (rendering) {
        pendingPage = num;
      } else {
        drawPage(num);
      }
    }

    prevBtn.addEventListener("click", () => {
      if (pdfDoc && currentPage > 1) queuePage(currentPage - 1);
    });

    nextBtn.addEventListener("click", () => {
      if (pdfDoc && currentPage < pdfDoc.numPages) queuePage(currentPage + 1);
    });

    pdfjsLib.getDocument(pdfInfo.url).promise.then((doc) => {
      if (token !== pdfRenderToken) return;
      pdfDoc = doc;
      currentPage = 1;
      drawPage(1);
    }).catch(() => {
      if (token !== pdfRenderToken) return;
      status.textContent = lang === "ja" ? "PDFの読み込みに失敗しました。" : "Failed to load PDF.";
    });
  }

  function currentLang() {
    return document.documentElement.lang === "ja" ? "ja" : "en";
  }

  function populateModal(id) {
    const work = WORKS[id];
    if (!work) return;
    const lang = currentLang();

    metaEl.textContent = `${work.category[lang]} · ${work.year}`;
    titleEl.textContent = work.title[lang];

    if (logoEl) {
      if (work.logo) {
        logoEl.src = work.logo;
        logoEl.hidden = false;
      } else {
        logoEl.hidden = true;
      }
    }

    if (galleryEl) {
      galleryEl.innerHTML = "";
      galleryEl.className = "work-modal-gallery";
      if (Array.isArray(work.screenshots) && work.screenshots.length > 0) {
        galleryEl.classList.add(
          work.screenshots.length === 1
            ? "work-modal-gallery--single"
            : "work-modal-gallery--grid"
        );
        work.screenshots.forEach((shot) => {
          const figure = document.createElement("figure");
          figure.className = "work-shot";

          const link = document.createElement("a");
          link.className = "work-shot-link";
          link.href = shot.url;
          link.target = "_blank";
          link.rel = "noreferrer";

          const img = document.createElement("img");
          img.src = shot.url;
          img.alt = `${work.title[lang]} — ${shot.caption[lang]}`;
          img.loading = "lazy";

          link.appendChild(img);
          figure.appendChild(link);

          if (shot.caption && shot.caption[lang]) {
            const cap = document.createElement("figcaption");
            cap.className = "work-shot-caption";
            cap.textContent = shot.caption[lang];
            figure.appendChild(cap);
          }

          galleryEl.appendChild(figure);
        });
        galleryEl.hidden = false;
      } else {
        galleryEl.hidden = true;
      }
    }

    if (pdfEl) {
      if (work.pdf && work.pdf.url) {
        renderPdfViewer(work.pdf, lang);
      } else {
        pdfRenderToken++;
        pdfEl.innerHTML = "";
        pdfEl.hidden = true;
      }
    }

    descEl.textContent = work.description[lang];

    highlightsEl.innerHTML = "";
    work.highlights[lang].forEach((item) => {
      const li = document.createElement("li");
      li.textContent = item;
      highlightsEl.appendChild(li);
    });

    tagsEl.innerHTML = "";
    work.tags.forEach((tag) => {
      const li = document.createElement("li");
      li.className = "tag";
      li.textContent = tag;
      tagsEl.appendChild(li);
    });

    if (work.repo) {
      repoEl.href = work.repo;
      repoEl.textContent = lang === "ja" ? "GitHub で見る ↗" : "View on GitHub ↗";
      repoEl.hidden = false;
    } else {
      repoEl.hidden = true;
    }

    if (work.demo) {
      demoEl.href = work.demo.url;
      demoEl.textContent = work.demo.label[lang];
      demoEl.hidden = false;
    } else {
      demoEl.hidden = true;
    }

    if (noteEl) {
      if (work.note && work.note[lang]) {
        noteEl.textContent = work.note[lang];
        noteEl.hidden = false;
      } else {
        noteEl.hidden = true;
      }
    }
  }

  document.querySelectorAll("[data-work-id]").forEach((card) => {
    card.addEventListener("click", () => {
      const id = card.getAttribute("data-work-id");
      if (!id || !WORKS[id]) return;
      activeWorkId = id;
      populateModal(id);
      modal.showModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => modal.close());
  }

  modal.addEventListener("click", (event) => {
    const rect = modal.getBoundingClientRect();
    const clickedOutside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (clickedOutside) {
      modal.close();
    }
  });

  modal.addEventListener("close", () => {
    activeWorkId = null;
  });

  // Re-render open modal if language is toggled
  const observer = new MutationObserver(() => {
    if (activeWorkId && modal.open) {
      populateModal(activeWorkId);
    }
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
})();
