# ViFight 公式サイト

北海道 中標津・札幌を拠点にWeb制作・システム開発を手がける **ViFight** の公式サイトです。
GitHub Pages + カスタムドメイン（ https://vifight.com/ ）で公開しています。

## 構成

```
index.html        トップページとハッシュで切り替える各詳細ページ
portfolio.html    分野別の制作事例
works.html        制作実績ギャラリー
privacy.html      プライバシーポリシー
tokushoho.html    特定商取引法に基づく表記
refund.html       返金・キャンセルポリシー
404.html          カスタム404ページ
sitemap.xml       サイトマップ
robots.txt        クローラー設定
site.webmanifest  Webアプリマニフェスト
CNAME             カスタムドメイン設定（vifight.com）
assets/
  css/site.css          トップ・共通表示・実績・会社情報
  css/machinery.css     機械式V、サービス、代表、問い合わせと各ページの製図
  css/exhibits.css      トップの実績4件、Vの分解図とファインダー
  css/motion.css        見出し・実績・メニュー・ボタンなどのアニメーション
  css/details.css       サービス・ご依頼の流れ・FAQ・お問い合わせ
  css/gallery-theme.css 分野別の事例と実績ギャラリーの共通スタイル
  css/legal.css         規約と404
  js/main.js            画面切替・実績・フォーム・メニュー
  js/motion.js          回転図・画面内での登場・スクロール連動
  js/assembly.js        機械式Vの分解・組立とスライダー
  js/gallery-motion.js  制作事例と実績ギャラリーの表示演出
  js/guide.js           相談診断（スタイルは css/guide.css）
  images/               ロゴ（ヘッダーは draft.svg、フッターは fold.svg）、写真、実績、シェア画像
  images/hero/          機械式Vの静止画・アニメーションと共有画像（vf01-share.jpg）
```

## 編集時のルール

- **キャッシュバージョン**: CSS / JavaScript を変更したら、読み込むHTMLの
  `?v=YYYYMMDDx` クエリを新しい値に更新してください（例: `?v=20260703b`）。
  これを忘れると訪問者に古いファイルが配信され続けます。
- **トップの機械式V**　社名は `.identity`、Vの静止画は `assets/images/hero/vf01.webp`。
  Blenderで動かした36コマを、各9コマ（3列×3行）の透過WebPシート4枚に格納しています。
  `vf01-0.webp` から `vf01-3.webp` は1コマ800×750、幅960px以下やデータ節約時に使う
  `vf01-sm-0.webp` から `vf01-sm-3.webp` は512×480です。画像の一部を読み込めないときは
  高解像度の静止画で表示します。動きを減らす設定では自動再生せず、手動で状態を選べます。
- **サービス欄の製図**　`index.html` の `.projection` は、同じVの輪郭を21枚重ねたSVGです。
  `assets/js/motion.js` の `project()` で回転中の座標を計算します。
  形状や視点を変更したら、静止時の行列と寸法線を更新してください。
  寸法は静止時のSVG座標で見た全体の幅と高さです。
- **アニメーションの方針**: 追加する動きは transform / opacity のみ
  （GPU合成可能なプロパティ）。常時走り続ける requestAnimationFrame ループは
  作らず、IntersectionObserver で画面外では停止させる。
  `prefers-reduced-motion` のユーザーには `@media` ブロックで無効化する。
- **タブ構成**: `index.html` 内の `.view` が1タブ。ハッシュ（`#about` 等）で
  ルーティングし、`main.js` の `showPage` が切り替えを担当。
  画面内の特定項目に移動するリンクは対象に `id` と `tabindex="-1"` を設定。

## お問い合わせフォーム

- [FormSubmit](https://formsubmit.co/) の AJAX エンドポイントを使用（サーバー不要）。
- 送信先アドレスは `index.html` の `<form action="...">` で指定。
  **変更した場合は、新アドレス宛の初回送信後に届く FormSubmit の
  確認メールのリンクを必ずクリックして有効化すること。**
- `_autoresponse` でお客様への自動返信（2営業日以内に返信する旨）を送信。
- プライバシーポリシー同意チェック（`privacy_consent`）は送信データに記録される。

## 公開

`main` ブランチへの push で GitHub Pages が自動デプロイします。
DNS は `vifight.com` の A/CNAME レコードで GitHub Pages を指しています。
