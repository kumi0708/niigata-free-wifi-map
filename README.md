# 新潟 Free Wi-Fi マップ

新潟県30市町村の公共Wi-Fiを地図と一覧で探せる非公式Webアプリ。初期表示は新発田市。690件の掲載情報のうち、座標の有効な682件を地図に表示。新発田市は2024年8月1日基準、その他は県の2022年3月31日基準。稼働・営業時間はリアルタイムに確認していません。

- 県全体または市町村別に切り替え。縮尺に応じて近接ピンを集約
- 施設名・住所・SSIDで検索。ピンか一覧を選ぶと住所・SSID・電話・経路リンクを表示
- 「現在地から探す」は任意。許可した場合だけブラウザ内で直線距離を計算し、位置情報の送信・保存は行いません（地図配信元には表示タイルのリクエストが送られます）
- PC・スマホ向けの静的構成。背景タイルの取得に失敗しても施設一覧を利用できます

## 起動

Python 3 があれば、リポジトリ直下で以下を実行してください。外部npm依存のインストールは不要です。

```sh
python3 -m http.server 8000
```

ブラウザで http://localhost:8000/ を開きます。現在地機能にはHTTPSまたはlocalhostが必要です。公開する場合はGitHubの Settings → Pages で、公開可能なリポジトリの main ブランチ、ルートを選択できます。データ・ライブラリは相対パスです。

## データ更新・テスト

市のオープンデータから更新版CSVを取得して `data/source.csv` を入れ替え、基準日を明示してJSONを再生成します。

```sh
python3 scripts/import_csv.py data/source.csv --date YYYY-MM-DD
curl --fail --location https://www.pref.niigata.lg.jp/uploaded/attachment/379607.csv -o /tmp/niigata-wifi.csv
python3 scripts/import_prefecture.py /tmp/niigata-wifi.csv --date 2022-03-31
node --test
```

## 出典

- [新発田市オープンデータ](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html)「Shibata City Free Wi-Fi（令和6年8月1日時点）」：[原CSV](https://www.city.shibata.lg.jp/_res/projects/default_project/_page_/001/024/525/wifi_list_r060801.csv)。[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)。アプリ用に項目を抽出しJSONへ加工。
- [「県内公共施設での公衆無線LANサービス提供状況」新潟県](https://www.pref.niigata.lg.jp/sec/ict/1356846452997.html)（2022年3月31日基準、[利用規約](https://www.pref.niigata.lg.jp/site/userguide/od-kiyaku.html)、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja)）。市町村名・施設情報を抽出し、空行・重複を除外。新発田市分は市の新しいデータで置換。県内の範囲外または欠損の座標は地図に載せず一覧に残しています。
- 背景地図：[国土地理院の淡色地図](https://maps.gsi.go.jp/development/ichiran.html)。
- 地図ライブラリ：[Leaflet 1.9.4](https://leafletjs.com/)（ライセンスは `vendor/LICENSE-Leaflet.txt`）。近接ピンの集約：[Leaflet.markercluster 1.5.3](https://github.com/Leaflet/Leaflet.markercluster)（MIT、`vendor/markercluster/LICENSE.txt`）。
- 画面設計：[anime-design-skills / evangelion-console-design](https://github.com/TakuroFukamizu/anime-design-skills)。地図を主図、件数と検索状態を計器として構成。公式ロゴや作品素材は未使用。
