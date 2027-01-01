# Shusuke Takahama — Portfolio

GitHub Pages で公開する静的なプロフィールサイトです。ビルドは不要です。

## 編集

トップの顔写真、名前、リンクは `index.html` にあります。軌跡の本文は `journey.html` にあります。章を追加するときは、同じ ID へのリンクを `walk-stops` に追加します。

共通の配色とトップの見た目は `style.css`、軌跡のレイアウトは `journey.css` にあります。スクロールに合わせた道の描画と章の切り替えは `journey.js` で管理しています。

公開用の写真は `assets/` に WebP で保存しています。写真の出典はページ内のキャプションから辿れます。

ローカルで確認するときは、`index.html` をブラウザで開きます。トップの「これまでの軌跡」から道のページに移動できます。

## GitHub Pages

公開先は `shutakahama/shutakahama.github.io` です。リポジトリの **Settings → Pages** で **Deploy from a branch → main → / (root)** を選択します。設定後は `main` への push で更新されます。

公開 URL は <https://shutakahama.github.io/> です。
