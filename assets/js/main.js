'use strict';

const header = document.querySelector('.site-header');
const menu = document.getElementById('navigation');
const toggle = document.querySelector('.menu-toggle');
const views = document.getElementById('views');
const home = document.getElementById('view-home');
const workModal = document.getElementById('work-modal');
const defaultTitle = document.title;

const serviceToggle = document.querySelector('.service-toggle');
const serviceLinks = document.getElementById('service-links');
const serviceMenu = serviceToggle.parentElement;
const floatingGuide = document.querySelector('.guide-float');
const hero = document.getElementById('hero');

function setServices(open) {
  serviceToggle.setAttribute('aria-expanded', String(open));
  serviceLinks.hidden = !open;
}
serviceToggle.addEventListener('click', () => setServices(serviceLinks.hidden));
serviceMenu.addEventListener('focusout', event => {
  if (event.relatedTarget && !serviceMenu.contains(event.relatedTarget)) setServices(false);
});
document.addEventListener('click', event => {
  if (!serviceMenu.contains(event.target)) setServices(false);
});

function setMenu(open) {
  setServices(false);
  if (header.classList.contains('open') === open) return;
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  if (open) menu.querySelector('a').focus({ preventScroll: true });
}

toggle.addEventListener('click', () => setMenu(!header.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (!serviceLinks.hidden) {
    setServices(false);
    serviceToggle.focus();
  } else if (header.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!header.contains(event.target)) setMenu(false);
});
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
});
window.matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

function updateHeader() {
  if (!home.classList.contains('is-active')) return;
  const bottom = hero.getBoundingClientRect().bottom;
  floatingGuide.classList.toggle('compact', window.scrollY > 100 || window.innerHeight < 610);
  floatingGuide.hidden = bottom < Math.min(hero.offsetHeight * .77, window.innerHeight * .67);
}

function showPage(hash, initial = false) {
  setMenu(false);
  if (workModal.open) workModal.close();
  document.querySelector('#consult-guide[open]')?.close();
  const target = document.getElementById(hash.slice(1));
  const page = target?.closest('.view') || home;
  for (const view of views.children) {
    view.classList.toggle('is-active', view === page);
  }
  for (const link of header.querySelectorAll('a')) {
    if (link.hash === hash) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = page === home ? defaultTitle : page.querySelector('h2 span').textContent + '｜ViFight';
  if (!initial) views.focus({ preventScroll: true });
  if (target?.matches('[tabindex="-1"]') && target.closest('.view')) {
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  } else if (!initial || page !== home) {
    window.scrollTo(0, 0);
  }
  updateHeader();
}

document.documentElement.classList.add('js');
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const hash = link.hash;
    if (!hash || !document.getElementById(hash.slice(1))) return;
    event.preventDefault();
    if (hash === '#views') {
      views.focus({ preventScroll: true });
      window.scrollTo(0, 0);
      return;
    }
    if (location.hash !== hash) history.pushState(null, '', hash);
    showPage(hash);
  });
});
window.addEventListener('popstate', () => showPage(location.hash));
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
showPage(location.hash, true);

const questions = document.querySelectorAll('.faq-question');
function expandQuestion(selected) {
  for (const question of questions) {
    const expanded = selected === question;
    question.setAttribute('aria-expanded', String(expanded));
    question.closest('.faq-item').classList.toggle('active', expanded);
  }
}
expandQuestion(null);
for (const question of questions) {
  question.addEventListener('click', () => {
    expandQuestion(question.getAttribute('aria-expanded') === 'true' ? null : question);
  });
}

const form = document.querySelector('.contact-form');
const submit = form.querySelector('.form-submit');
const statusText = form.querySelector('.form-status');
const endpoint = form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/');
let changedWhileSending = false;
form.addEventListener('input', () => {
  if (submit.disabled) changedWhileSending = true;
  else statusText.textContent = '';
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  changedWhileSending = false;
  statusText.textContent = '送信しています…';
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
      signal: AbortSignal.timeout?.(30000)
    });
    const data = await response.json();
    if (!response.ok || String(data.success) !== 'true') throw new Error('Submission failed');
    if (changedWhileSending) {
      statusText.textContent = '送信時の内容を受け付けました。その後の編集内容は未送信です。';
    } else {
      form.reset();
      statusText.textContent = 'お問い合わせを受け付けました。2営業日以内に返信します。';
    }
  } catch {
    statusText.textContent = '送信を確認できませんでした。時間をおいて再度お試しいただくか、ayumu.k@vifight.com へご連絡ください。';
  } finally {
    submit.disabled = false;
  }
});


// ---------- WORK MODAL ----------
const workData = {
  'swiply': {
    cat: 'Webアプリ',
    label: 'Web App',
    title: 'SWIPLY｜求人マッチングアプリ',
    year: '2026',
    desc: '写真と30秒動画で求人を見て、スワイプで応募する求人マッチングアプリ。相互マッチからチャット、ビデオ面接、AIによる面接の振り返りまでをアプリ1つで完結させました。LIFFとMessaging APIを2チャネル構成で連携し、LINEからのプッシュ通知も実現しています。',
    meta: { Service: 'Webアプリ開発', Stack: 'Next.js / Firebase / LINE LIFF', Point: 'ビデオ面接＋AI分析レポート' },
    img: 'assets/images/portfolio/swiply.jpg',
    url: 'https://playmark0227-svg.github.io/swiply/',
    full: null
  },
  'grit': {
    cat: 'ECサイト',
    label: 'EC Site',
    title: 'Grit.｜古着店のオンラインストア',
    year: '2026',
    desc: '札幌・琴似の古着屋の公式サイト。店舗紹介とブログ、Stripe決済のオンラインストア、店主がスマホで運用できる管理画面までを一体で構築しました。一点物の古着を扱うため、購入手続きを始めた商品は30分間取り置きし、他の人が同時に購入できないようにしました。',
    meta: { Service: 'ECサイト構築', Stack: 'Firebase / Cloud Functions / Stripe', Point: '一点物の二重販売を防ぐ在庫管理' },
    img: 'assets/images/portfolio/grit.jpg',
    url: 'https://playmark0227-svg.github.io/grit/',
    full: 'assets/images/works-full/grit.webp'
  },
  'hokkaido': {
    cat: 'Webアプリ',
    label: 'AI App',
    title: 'ほっかいどう旅手帳｜AI旅程プランナー',
    year: '2026',
    desc: '北海道専門のAIプランナーと対話しながら旅程を組み立てるアプリ。地図・チャット・プランナーの3画面が連動し、行き先選びからプラン確定・共有まで完結します。AIの提案を構造化データで受け取ることで、確実に地図と連動させました。',
    meta: { Service: 'Webアプリ開発', Stack: 'Claude API / Cloudflare Workers / Leaflet', Point: 'AI応答のストリーミング表示' },
    img: 'assets/images/portfolio/hokkaido.jpg',
    url: 'https://playmark0227-svg.github.io/hokkaido/',
    full: null
  },
  'shogosan': {
    cat: 'コーポレートサイト',
    label: 'Corporate',
    title: 'ES Beauty｜札幌の複合ビューティーサロン',
    year: '2026',
    desc: 'ネイル・エステ・アイ・ピラティス・ドッグサロン・バーを展開する複合サロンのブランドサイト。8つのブランドを1つの世界観の下にまとめ、各サービスの詳細ページへ送客します。バーのページだけ配色をナイトモードに切り替え、ブランドごとの空気感を1サイトで両立させました。',
    meta: { Service: 'ブランドサイト制作', Scope: 'ブランド別 7ページ構成', Point: 'Instagram最新投稿の自動掲載' },
    img: 'assets/images/portfolio/shogosan.jpg',
    url: 'https://playmark0227-svg.github.io/shogosan/',
    full: 'assets/images/works-full/shogosan.webp'
  },
  'yolo': {
    cat: 'コーポレートサイト',
    label: 'Corporate',
    title: '株式会社YOLO｜イベント運営会社',
    year: '2026',
    desc: 'イベントの企画・運営とコンサルティングを行う会社の公式サイト。3つのコミュニティと全道の会場網を紹介するマルチページ構成です。会場情報をデータファイルに外出しし、追記するだけで地図のピンと一覧の両方が増える設計にしました。',
    meta: { Service: 'コーポレートサイト制作', Scope: 'トップ＋事業別LP 4ページ', Point: 'データ駆動の北海道会場マップ' },
    img: 'assets/images/portfolio/yolo.jpg',
    url: 'https://playmark0227-svg.github.io/yolo-hp/',
    full: 'assets/images/works-full/yolo.webp'
  },
  'tell': {
    cat: '業務ツール',
    label: 'Sales Tool',
    title: 'tell partner｜AI営業リスト生成',
    year: '2026',
    desc: '自社の商材を入力すると、AIが理想の顧客像を組み立て、ウェブ検索で実在企業を発見。各社のホームページをAIが実際に読み込んで、購入適合度を100点満点で採点する営業支援ツールです。点数の根拠まで提示するので、なぜその企業なのかが分かります。',
    meta: { Service: '業務ツール開発', Stack: 'Claude API / Cloudflare Workers / Brave Search', Point: '20種以上の購買シグナルで加点' },
    img: 'assets/images/portfolio/tell.jpg',
    url: 'https://playmark0227-svg.github.io/Tell/',
    full: null
  },
  'marukou': {
    cat: 'コーポレートサイト',
    label: 'Corporate',
    title: '丸幸木材店｜創業70余年の木材店',
    year: '2026',
    desc: '北海道旭川で昭和二十七年創業の木材店のコーポレートサイト。道産銘木の取り扱いと、木と歩んだ70年の理念を、設計者や工務店に向けて静かに伝えます。アニメーションを意図的に最小限にし、余白と速度で老舗の落ち着きを表現しました。',
    meta: { Service: 'コーポレートサイト制作', Scope: '設計 / デザイン / 実装', Point: '明朝体と文字組みで品格を表現' },
    img: 'assets/images/portfolio/marukou.jpg',
    url: 'https://playmark0227-svg.github.io/marukou/',
    full: 'assets/images/works-full/marukou.webp'
  },
  // Further case studies
  'kannakamuy': {"cat": "コーポレートサイト", "label": "Corporate", "title": "KANNA KAMUY｜遺品整理・生前整理", "year": "2026", "desc": "遺品整理・生前整理・ゴミ屋敷清掃・不用品買取・防災コンサルティングを行う事業者のサイト。「いまをまもり、これまでの歩みをのこし、未来に想いをつなぐ」というコンセプトを、火をモチーフにした表現で伝えます。", "meta": {"Service": "コーポレートサイト制作", "Stack": "HTML/CSS/JavaScript / Quill.js / HTML5 Video", "Point": "「火」を一貫したモチーフに"}, "img": "assets/images/portfolio/kannakamuy.jpg", "url": "https://playmark0227-svg.github.io/kannnakamui/", "full": "assets/images/works-full/kannakamuy.webp", "card": null},
  'sunnyway': {"cat": "コーポレートサイト", "label": "Corporate", "title": "株式会社Sunnyway｜韓国コスメPR会社", "year": "2026", "desc": "韓国コスメ・ビューティーブランドの日本マーケティングを支援するキャスティング・PR会社の公式サイト。インフルエンサー施策やSNS運用の提供内容を、明るく親しみやすいトーンで伝えます。", "meta": {"Service": "コーポレートサイト制作", "Stack": "HTML/CSS/JavaScript / Google Fonts / 構造化データ", "Point": "誰でも読めることを最優先"}, "img": "assets/images/portfolio/sunnyway.jpg", "url": "https://playmark0227-svg.github.io/sunnyway/", "full": "assets/images/works-full/sunnyway.webp", "card": null},
  'hec': {"cat": "ECサイト", "label": "EC Site", "title": "海愛 -UMIAI-｜北海道産直 海鮮EC", "year": "2026", "desc": "北海道オホーツク産のホタテ・カニ・タコ・イカを扱う海鮮ECサイト。お客様向けの店舗ページ、4ステップの注文フロー、店舗運営者向けの管理画面までをワンセットで制作しました。", "meta": {"Service": "ECサイト構築", "Stack": "HTML/CSS/JavaScript / localStorage / SVG生成", "Point": "入力途中でも消えない下書き保存"}, "img": "assets/images/portfolio/hec.jpg", "url": "https://playmark0227-svg.github.io/hEC/", "full": "assets/images/works-full/hec.webp", "card": null},
  'carfax': {"cat": "ツール・診断", "label": "Tool", "title": "クルマカルテ｜車両ヒストリーサービス", "year": "2026", "desc": "愛車日記と整備記録を蓄積し、車の使われ方や手入れの履歴を「クルマの物語」として残すサービスのコンセプトデモ。売却時の信頼と査定価値につなげる構想を、動くプロトタイプとして形にしました。", "meta": {"Service": "ツール開発", "Stack": "HTML/CSS/JavaScript / localStorage / Canvas", "Point": "サーバーなしで共有できる仕組み"}, "img": "assets/images/portfolio/carfax.jpg", "url": "https://playmark0227-svg.github.io/carfax-japan/", "full": "assets/images/works-full/carfax.webp", "card": null},
  'sunnyway-app': {"cat": "Webアプリ", "label": "Web App", "title": "Sunnyway App｜コスメ×インフルエンサー", "year": "2026", "desc": "コスメブランドと美容系インフルエンサーをつなぐマッチングプラットフォーム。案件に応募する人のアプリと、募集や選考を行う担当者の管理画面を作りました。採用後の投稿確認や報酬の振込も同じシステムで管理できます。", "meta": {"Service": "Webアプリ開発", "Stack": "Next.js / React / TypeScript", "Point": "利用者の役割に応じた操作制限"}, "img": "assets/images/portfolio/sunnyway-app.jpg", "url": "https://playmark0227-svg.github.io/sunnywayApp/", "full": null, "card": null},
  'iface': {"cat": "コーポレートサイト", "label": "Corporate", "title": "合同会社アイフェイス｜営業販売代行・環境商材", "year": "2026", "desc": "営業販売代行と環境商材を扱う会社の公式サイト。理念・事業内容・会社情報を伝えるトップページと、取り扱い商材のカタログページの2ページ構成です。", "meta": {"Service": "コーポレートサイト制作", "Stack": "HTML/CSS/JavaScript / IntersectionObserver", "Point": "黒×生成り×赤の3色に絞る"}, "img": "assets/images/portfolio/iface.jpg", "url": "https://playmark0227-svg.github.io/iface/", "full": null, "card": null},
  'sienn': {"cat": "ツール・診断", "label": "Tool", "title": "令翠学 運命周期診断｜無料診断LP", "year": "2026", "desc": "生年月日から「運命周期」を無料診断するランディングページ。診断結果を入口に、運命分析学講士による本鑑定（LINE公式アカウント）へ送客する導線を設計しました。", "meta": {"Service": "ツール開発", "Stack": "HTML/CSS/JavaScript / LINE LIFF SDK", "Point": "占術ロジックを自前で実装"}, "img": "assets/images/portfolio/sienn.jpg", "url": "https://playmark0227-svg.github.io/sienn/", "full": "assets/images/works-full/sienn.webp", "card": null},
  'risaie': {"cat": "Webアプリ", "label": "Web App", "title": "Risaie Connect｜不動産アプリ＋DX提案", "year": "2026", "desc": "中標津・別海・釧路エリアの物件を探せるお客様向けアプリと、不動産会社向けの導入提案LPの2点セット。「社内の物件管理とお客様向けアプリが、ひとつのデータでつながる」という不動産DXの構想を形にしました。", "meta": {"Service": "Webアプリ開発", "Stack": "HTML/CSS/JavaScript / PWA / インラインSVG", "Point": "スマホ実機に見えるモック表現"}, "img": "assets/images/portfolio/risaie.jpg", "url": "https://playmark0227-svg.github.io/risaie/", "full": null, "card": null},
  'satukoi': {"cat": "Webアプリ", "label": "Web App", "title": "サツコイ！｜札幌恋活マッチング", "year": "2026", "desc": "「まずは会う」「チャットしない」という設計方針の、札幌エリアに特化した恋活サービスのデモです。会員向けスマホアプリと運営管理システムの2システム構成で、申込みからデート後アンケートまでを一本の流れで扱います。", "meta": {"Service": "Webアプリ開発", "Stack": "Next.js / React / TypeScript", "Point": "業務ルールをコードで一元管理"}, "img": "assets/images/portfolio/satukoi.jpg", "url": "https://playmark0227-svg.github.io/satukoi/", "full": null, "card": null},
  'hoppo': {"cat": "Webアプリ", "label": "Web App", "title": "北方領土ステータス｜学習ゲーミフィケーションPWA", "year": "2026", "desc": "北方領土についてクイズやスタンプラリー、階級認定証で楽しく学べるアプリ。イベント会場でのQR読み取りを想定し、スマホアプリのように動作するPWAとして制作しました。", "meta": {"Service": "Webアプリ開発", "Stack": "HTML/CSS/JavaScript / PWA / Service Worker", "Point": "個人情報を外に出さない設計"}, "img": "assets/images/portfolio/hoppo.jpg", "url": "https://hoppo-status.vifight.com/", "full": null, "card": null},
  'tunagaru': {"cat": "業務システム", "label": "System", "title": "つながるCraft｜業務管理システム（試作）", "year": "2026", "desc": "顧客管理・メッセージ・案件管理・物販を1つに集約する、クラフト事業者向けシステムの試作版です。本部・作業者・クライアント・エンドユーザーの4つの立場それぞれに専用の入口を用意しました。", "meta": {"Service": "業務システム開発", "Stack": "Next.js / React / TypeScript", "Point": "「転記忘れ」をデータ構造で防ぐ"}, "img": "assets/images/portfolio/tunagaru.jpg", "url": "https://playmark0227-svg.github.io/tunagaru/", "full": null, "card": null},
  'vifight': {"cat": "コーポレートサイト", "label": "Corporate", "title": "ViFight｜旧コーポレートサイト", "year": "2026", "desc": "リニューアル前のViFight公式サイト。北海道の夜空とオーロラ、ドットで描いた北海道の地図をモチーフに、AIと開発の会社としての世界観を表現しました。SEOと問い合わせ導線を軸に設計しています。", "meta": {"Service": "コーポレートサイト制作", "Stack": "HTML/CSS/JavaScript / Canvas / Firebase", "Point": "検索で見つかる設計"}, "img": "assets/images/portfolio/vifight.jpg", "url": "https://vifight.com/", "full": null, "card": null}
};

const $ = (id) => document.getElementById(id);
const modalCat = $('work-modal-cat'), modalTitle = $('work-modal-title'), modalYear = $('work-modal-year');
const modalDesc = $('work-modal-desc'), modalMeta = $('work-modal-meta');
const design = $('wm-design'), shot = $('wm-shot'), live = $('wm-live'), frame = $('wm-frame'), iframe = $('wm-iframe');
const urlEl = $('wm-url'), openLink = $('wm-open'), hint = $('wm-hint');
const tabs = workModal.querySelectorAll('[data-wm-mode]');
const devicesBox = workModal.querySelector('.wm-devices');
const devices = workModal.querySelectorAll('[data-wm-device]');
let current = null, mode = 'design', device = 'pc';

// ---- live view: the real site in an iframe, scaled into a PC or phone frame ----
const SIZES = { pc: [1440, 900], sp: [390, 844] };
const fitFrame = () => {
  if (mode !== 'live' || !workModal.open) return;
  const [w, h] = SIZES[device];
  const box = live.getBoundingClientRect();
  const pad = device === 'sp' ? 24 : 0;
  const sc = device === 'pc' ? box.width / w : Math.min((box.height - pad * 2) / h, (box.width - pad * 2) / w);
  frame.style.width = w + 'px';
  frame.style.height = (device === 'pc' ? box.height / sc : h) + 'px';
  frame.style.transform = `scale(${sc})`;
  frame.style.left = device === 'pc' ? '0px' : ((box.width - w * sc) / 2) + 'px';
  frame.style.top = device === 'pc' ? '0px' : ((box.height - h * sc) / 2) + 'px';
};
const setDevice = (d) => {
  device = d;
  devices.forEach(b => { const on = b.dataset.wmDevice === d; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  live.classList.toggle('is-sp', d === 'sp');
  fitFrame();
};
const setMode = (m) => {
  mode = m;
  tabs.forEach(b => { const on = b.dataset.wmMode === m; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  const isLive = m === 'live';
  design.hidden = isLive; live.hidden = !isLive; devicesBox.hidden = !isLive;
  if (isLive) {
    if (iframe.getAttribute('src') !== current.url) iframe.src = current.url;
    hint.textContent = 'サイトが表示されない場合は、新しいタブで開いてください。';
    requestAnimationFrame(fitFrame);
  } else {
    hint.textContent = current.full ? '画面内をスクロールして続きをご覧いただけます。' : '';
  }
};
tabs.forEach(b => b.addEventListener('click', () => setMode(b.dataset.wmMode)));
devices.forEach(b => b.addEventListener('click', () => setDevice(b.dataset.wmDevice)));
window.addEventListener('resize', fitFrame);

const openWorkModal = (id) => {
  const data = workData[id];
  if (!data) return;
  current = data;
  modalCat.textContent = data.cat;
  modalTitle.textContent = data.title;
  modalYear.textContent = data.year;
  modalDesc.textContent = data.desc;
  modalMeta.innerHTML = '';
  for (const [k, v] of Object.entries(data.meta)) {
    const div = document.createElement('div');
    const dt = document.createElement('dt'); dt.textContent = { Service: '担当', Stack: '使用技術', Point: '工夫した点', Scope: '制作範囲' }[k] || k;
    const dd = document.createElement('dd'); dd.textContent = v;
    div.append(dt, dd);
    modalMeta.appendChild(div);
  }
  urlEl.textContent = data.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  openLink.href = data.url;
  const archived = id === 'vifight';
  workModal.querySelector('.wm-tabs').hidden = archived;
  workModal.querySelector('.wm-bar').hidden = archived;
  openLink.firstElementChild.textContent = archived ? '現在のサイトを新しいタブで開く' : 'サイトを新しいタブで開く';
  design.classList.toggle('is-app', !data.full);
  shot.src = data.full || data.img;
  shot.alt = data.title + ' のデザイン';
  iframe.removeAttribute('src');
  setMode('design');
  setDevice(window.innerWidth < 700 ? 'sp' : 'pc');
  workModal.showModal();
  workModal.querySelector('.work-modal-dialog').scrollTop = 0;
  document.body.classList.add('modal-open');
  design.scrollTop = 0;
};

for (const item of document.querySelectorAll('[data-work-id]')) {
  item.addEventListener('click', () => openWorkModal(item.dataset.workId));
}
workModal.querySelector('[data-modal-close]').addEventListener('click', () => workModal.close());
workModal.addEventListener('click', event => {
  if (event.target === workModal) workModal.close();
});
workModal.addEventListener('close', () => {
  iframe.removeAttribute('src');
  document.body.classList.remove('modal-open');
});

// ---------- AURORA STORM (hidden easter egg) ----------
// A secret full-screen northern-lights reveal. Triggers: the Konami code
// (↑↑↓↓←→←→ B A), typing "aurora" / "vifight", or 5 quick taps on the logo.
(function auroraStorm() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isSmall = window.matchMedia('(max-width: 700px)').matches;
  const overlay = document.getElementById('aurora-storm-overlay');
  const canvas = document.getElementById('aurora-storm');
  if (!overlay || !canvas) return;
  const sctx = canvas.getContext('2d');
  let active = false;
  let rafId = 0;
  let bands = [];
  let sparks = [];
  let startT = 0;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  // Soft ascending shimmer. User-initiated (a keypress/tap), so this respects
  // browser autoplay policy. Wrapped in try/catch — silent if audio is blocked.
  function chime() {
    try {
      const AC = window.AudioContext;
      if (!AC) return;
      const ac = new AC();
      [392, 523.25, 659.25, 783.99].forEach((f, i) => {   // G4 C5 E5 G5
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'sine';
        o.frequency.value = f;
        const t0 = ac.currentTime + i * 0.12;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(0.06, t0 + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
        o.connect(g).connect(ac.destination);
        o.start(t0);
        o.stop(t0 + 1.7);
      });
      setTimeout(() => { try { ac.close(); } catch (e) {} }, 2600);
    } catch (e) { /* audio unavailable — no-op */ }
  }

  function build() {
    const w = canvas.width, h = canvas.height;
    const cols = [
      [80, 236, 180], [86, 190, 255], [110, 130, 255], [168, 112, 255], [255, 120, 200]
    ];
    bands = [];
    const n = reduceMotion ? 2 : 4;
    for (let i = 0; i < n; i++) {
      bands.push({
        y: h * (0.12 + i * 0.14),
        h: h * (0.18 + Math.random() * 0.12),
        amp: h * (0.04 + Math.random() * 0.05),
        freq: 0.004 + Math.random() * 0.004,
        speed: 0.5 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        c: cols[i % cols.length],
        a: 0.5 + Math.random() * 0.5
      });
    }
    sparks = [];
    const sn = reduceMotion ? 0 : (isSmall ? 40 : 90);
    for (let i = 0; i < sn; i++) {
      sparks.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.4,
        v: 0.3 + Math.random() * 0.9,
        tw: Math.random() * Math.PI * 2
      });
    }
  }

  function frame(now) {
    if (!active) return;
    const w = canvas.width, h = canvas.height;
    const tt = (now - startT) / 1000;
    sctx.clearRect(0, 0, w, h);
    sctx.globalCompositeOperation = 'lighter';

    const step = Math.max(16, w / 48);
    for (const band of bands) {
      const g = sctx.createLinearGradient(0, band.y - band.amp, 0, band.y + band.h + band.amp);
      g.addColorStop(0,    `rgba(${band.c[0]},${band.c[1]},${band.c[2]},0)`);
      g.addColorStop(0.45, `rgba(${band.c[0]},${band.c[1]},${band.c[2]},${0.2 * band.a})`);
      g.addColorStop(1,    `rgba(${band.c[0]},${band.c[1]},${band.c[2]},0)`);
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.moveTo(0, band.y + band.h);
      for (let x = 0; x <= w; x += step) {
        const y = band.y
          + Math.sin(x * band.freq + tt * band.speed + band.phase) * band.amp
          + Math.sin(x * band.freq * 0.5 - tt * band.speed * 0.7) * band.amp * 0.4;
        sctx.lineTo(x, y);
      }
      for (let x = w; x >= 0; x -= step) {
        const y = band.y + band.h
          + Math.sin(x * band.freq + tt * band.speed + band.phase + 1) * band.amp * 0.8;
        sctx.lineTo(x, y);
      }
      sctx.closePath();
      sctx.fill();
    }

    for (const s of sparks) {
      s.y -= s.v;
      s.tw += 0.05;
      if (s.y < -5) { s.y = h + 5; s.x = Math.random() * w; }
      sctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(s.tw));
      sctx.fillStyle = 'rgba(232, 250, 245, 1)';
      sctx.beginPath();
      sctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      sctx.fill();
    }
    sctx.globalAlpha = 1;
    sctx.globalCompositeOperation = 'source-over';
    rafId = requestAnimationFrame(frame);
  }

  function trigger() {
    if (active) return;
    active = true;
    resize();
    build();
    chime();
    overlay.classList.add('active');
    requestAnimationFrame(() => overlay.classList.add('show-msg'));
    if (!reduceMotion) {
      startT = performance.now();
      rafId = requestAnimationFrame(frame);
    }
    setTimeout(() => overlay.classList.remove('show-msg'), 5600);
    setTimeout(() => overlay.classList.remove('active'), 6500);
    setTimeout(() => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      sctx.clearRect(0, 0, canvas.width, canvas.height);
    }, 7600);
  }

  window.addEventListener('resize', () => { if (active) resize(); });

  // Konami code + typed-word triggers
  const konami = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65];
  let kIdx = 0;
  let typed = '';
  document.addEventListener('keydown', (e) => {
    // never hijack typing in form fields (e.g. the contact form)
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const code = e.keyCode || e.which;
    kIdx = (code === konami[kIdx]) ? kIdx + 1 : (code === konami[0] ? 1 : 0);
    if (kIdx === konami.length) { kIdx = 0; trigger(); }
    if (e.key && e.key.length === 1) {
      typed = (typed + e.key.toLowerCase()).slice(-7);
      if (typed.endsWith('aurora') || typed.endsWith('vifight')) trigger();
    }
  });

  // Mobile-friendly trigger: 5 quick taps on the logo
  const logo = document.querySelector('.nav-logo');
  if (logo) {
    let taps = 0, tapT = 0;
    logo.addEventListener('click', () => {
      const now = performance.now();
      taps = (now - tapT < 600) ? taps + 1 : 1;
      tapT = now;
      if (taps >= 5) { taps = 0; trigger(); }
    });
  }
})();

// The two project rails use native scrolling, including touch and keyboard.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const rail of document.querySelectorAll('.rail')) {
    const track = rail.querySelector('.track');
    const control = rail.querySelector('.playback');
    let timer;
    let onScreen = false;
    let paused = motion.matches;
    let hovering = false;

    function schedule() {
      clearTimeout(timer);
      if (paused || hovering || !onScreen || document.hidden ||
          track.contains(document.activeElement) || document.querySelector('dialog[open]')) return;
      timer = setTimeout(() => move(1), 5600);
    }
    function move(direction) {
      const max = track.scrollWidth - track.clientWidth;
      const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
      const x = track.scrollLeft;
      let left = x + step * direction;
      if (direction === 1 && x >= max - 2) left = 0;
      if (direction === -1 && x <= 2) left = max;
      track.scrollTo({ left, behavior: motion.matches ? 'auto' : 'smooth' });
      schedule();
    }
    function setPaused(value) {
      paused = value;
      control.classList.toggle('paused', paused);
      control.setAttribute('aria-label', paused ? '自動送りを再生' : '自動送りを停止');
      schedule();
    }
    control.addEventListener('click', () => setPaused(!paused));
    rail.querySelector('.prev').addEventListener('click', () => move(-1));
    rail.querySelector('.next').addEventListener('click', () => move(1));
    track.addEventListener('pointerenter', event => {
      hovering = event.pointerType === 'mouse';
      schedule();
    });
    track.addEventListener('pointerleave', () => { hovering = false; schedule(); });
    track.addEventListener('focusin', schedule);
    track.addEventListener('focusout', () => queueMicrotask(schedule));
    track.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    document.addEventListener('close', schedule, true);
    motion.addEventListener('change', () => setPaused(motion.matches));
    setPaused(paused);
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    }).observe(track);
  }

  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const node = entry.target;
      if (node.id === 'selected-title') {
        // Keep an intact accessible name while the title appears letter by letter.
        node.setAttribute('aria-label', node.textContent);
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
        const parts = [];
        while (walker.nextNode()) parts.push(walker.currentNode);
        let delay = 0;
        for (const part of parts) {
          part.replaceWith(...[...part.textContent].map(letter => {
            const span = document.createElement('span');
            span.textContent = letter;
            span.style.animationDelay = (delay++ * 36) + 'ms';
            span.setAttribute('aria-hidden', 'true');
            return span;
          }));
        }
      } else {
        node.classList.add('arriving');
      }
      reveal.unobserve(node);
    }
  });
  document.querySelectorAll('[data-reveal], #selected-title').forEach(el => reveal.observe(el));

  const strips = document.querySelector('.voices');
  const lines = [...strips.children];
  const distances = [16, -24, 11, -18, 26];
  function positionLines() {
    const y = strips.getBoundingClientRect();
    const progress = (innerHeight - y.top) / (innerHeight + y.height) - .5;
    lines.forEach((el, i) => {
      el.style.transform = motion.matches ? '' : 'translateX(' + (progress * distances[i]) + 'vw)';
    });
  }
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      positionLines();
      window.addEventListener('scroll', positionLines, { passive: true });
    } else {
      window.removeEventListener('scroll', positionLines);
    }
  }).observe(strips);

  const diagram = [...document.querySelectorAll('.service-map a')];
  function highlight(id) {
    for (const link of diagram) link.classList.toggle('current', link.hash === '#' + id);
  }
  highlight('offer-web');
  const activeService = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) highlight(entry.target.id);
  }, { rootMargin: '-25% 0px -58% 0px' });
  document.querySelectorAll('.departments article').forEach(el => activeService.observe(el));
})();
