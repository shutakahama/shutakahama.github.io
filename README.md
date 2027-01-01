# Shusuke Takahama — Portfolio

GitHub Pages で公開する静的なプロフィールサイトです。ビルドは不要です。

## 編集

トップの顔写真、名前、リンクは `index.html` にあります。出来事を追加するときは、`journey.html` の `chapter` を時系列に並べて、固有の `id` と `data-year` を付けます。期間や月を表示する場合は `data-date` に記入します。右側の年表は本文から生成され、同じ年の2件目以降は小さな点で表示されます。

共通の配色とトップの見た目は `style.css`、軌跡のレイアウトは `journey.css` にあります。道と年表の動きは `journey.js`、道上のローポリモデルは `road-objects.js` にあります。モデルを割り当てるときは `data-object` に `paint`、`microscope`、`trophy`、`steel`、`fish` のいずれかを指定します。省略時は共通の目印が表示されます。

公開用の写真は `assets/` に WebP で保存しています。写真の出典はページ内のキャプションから辿れます。

ローカルで確認するときは、`index.html` をブラウザで開きます。トップの「これまでの軌跡」から道のページに移動できます。

## GitHub Pages

公開先は `shutakahama/shutakahama.github.io` です。リポジトリの **Settings → Pages** で **Deploy from a branch → main → / (root)** を選択します。設定後は `main` への push で更新されます。

公開 URL は <https://shutakahama.github.io/> です。
