# 新潟 Free Wi-Fi マップ

**[地図を開く（GitHub Pages）](https://kumi0708.github.io/niigata-free-wifi-map/)** ｜ [English README](README.en.md)

新発田を起点に、**新潟県内30市町村の公共Wi-Fi設置施設**を地図で探せる非公式Webアプリです。出先で使えるWi-Fiの候補を、施設名だけでなく住所・SSID・現在地から探せます。アプリのインストールやアカウント登録は不要です。

<p align="center"><img src="docs/images/pc.webp" alt="PC画面。新潟県全体モードの地図と市町村名を含む施設一覧" width="820"></p>

## できること

| やりたいこと | 操作 |
| --- | --- |
| 新発田のWi-Fiを探す | 開いた直後は **新発田市** を表示。ピンか施設一覧を選択 |
| 別の市町村や県全体を見たい | 上部の **表示エリア** で市町村または **新潟県全体** を選択。近接するピンは件数付きでまとめて表示 |
| 目的の施設をすぐに見つけたい | 検索欄に施設名・住所・SSIDを入力。例：`イクネス` や `諏訪町` |
| 近い場所を知りたい | **現在地から探す** を押して位置情報の利用を許可。選択中の地域内で **直線距離の近い順** に表示 |
| 住所や接続先を確認したい | 施設を選択すると住所・SSID・データ出典を確認可能。**経路を開く** で Google マップへ |

<p align="center"><img src="docs/images/mobile.webp" alt="スマホ画面。新発田市でイクネスしばたを検索し、地図上で住所とSSIDを表示" width="300"></p>

PCでは地図の横に一覧、スマホでは地図の下に一覧が表示されます。背景地図を読み込めない場合も、検索と施設一覧は利用できます。

## 収録範囲と注意点

**690件**を収録し、座標のある**682件**を地図に表示します。座標がない、または県内の範囲外と判定した8件は、誤った場所にピンを出さず一覧に残しています。民間店舗を含む県内すべてのフリーWi-Fiを網羅するものではありません。

| 範囲 | データ基準日 | 出典 |
| --- | --- | --- |
| 新発田市 | 2024年8月1日 | [「Shibata City Free Wi-Fi」新発田市](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html) |
| その他29市町村 | 2022年3月31日 | [「県内公共施設での公衆無線LANサービス提供状況」新潟県](https://www.pref.niigata.lg.jp/sec/ict/1356846452997.html) |

現在の稼働状況・営業時間・接続条件はリアルタイムではありません。利用前に施設で確認してください。[新発田市の接続案内](https://www.city.shibata.lg.jp/machidukuri/joho/joho/1026357.html)。

位置情報の利用は任意です。アプリは位置を保存せず、距離はブラウザ内で計算します。背景地図の読み込みや経路リンクの利用時は、各外部サービスにリクエストが送られます。

## ローカルで起動

HTML・CSS・JavaScriptとLeafletで作った静的アプリです。サーバー側の処理、APIキー、npmでの依存関係のインストールは不要です。

```sh
git clone https://github.com/kumi0708/niigata-free-wifi-map.git
cd niigata-free-wifi-map
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000/` を開いてください。現在地機能にはHTTPSまたはlocalhostが必要です。

## データを更新する

1. 市の更新版CSVを `data/source.csv` に置き、実際の基準日を指定します。
2. 県のCSVを入手し、県版の基準日を指定して統合します。同一の市町村・施設名・住所・SSIDの重複を除外し、新発田市分を市のデータで置き換えます。
3. テストを実行します。

```sh
# 現在収録している版を再生成する例。更新時はCSVと日付を差し替える。
python3 scripts/import_csv.py data/source.csv --date 2024-08-01
curl -fL https://www.pref.niigata.lg.jp/uploaded/attachment/379607.csv -o /tmp/niigata-wifi.csv
python3 scripts/import_prefecture.py /tmp/niigata-wifi.csv --date 2022-03-31
node --test
```

- `index.html` / `app.js` / `style.css`: 画面と検索・地図の操作
- `data/niigata.json`: 画面で利用する統合済みデータ
- `scripts/` / `test/`: データ変換と検証

## クレジット

新発田市・新潟県の上記データを [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) に基づいて加工しています。[新潟県オープンデータ利用規約](https://www.pref.niigata.lg.jp/site/userguide/od-kiyaku.html)。背景地図は[国土地理院の淡色地図](https://maps.gsi.go.jp/development/ichiran.html)。地図表示は [Leaflet](https://leafletjs.com/) と [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster) を利用。各ライセンスは `vendor/` に同梱しています。UI設計は [evangelion-console-design](https://github.com/TakuroFukamizu/anime-design-skills) を参照し、公式ロゴや作品の画像は使用していません。
