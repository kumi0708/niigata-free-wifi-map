# Niigata Free Wi-Fi Map

**[Open the map on GitHub Pages](https://kumi0708.github.io/niigata-free-wifi-map/)** | [日本語 README](README.md)

An unofficial browser map for finding public Wi-Fi facilities across **all 30 municipalities in Niigata Prefecture, Japan**. The map opens in Shibata City. No app installation or account is required. The map interface is currently in Japanese.

<p align="center"><img src="docs/images/pc.webp" alt="Desktop view showing the prefecture-wide map and facility list" width="820"></p>

## What you can do

| Task | How |
| --- | --- |
| Find Wi-Fi in Shibata | The initial view shows Shibata. Select a map pin or a facility in the list. |
| Browse another municipality or the whole prefecture | Use **表示エリア** (Area) and choose a municipality or **新潟県全体** (All Niigata). Nearby pins are grouped at wider zoom levels. |
| Search for a place | Enter a facility name, address, or SSID. Try `イクネス` or `諏訪町`. |
| Find the closest listings | Choose **現在地から探す** (Use my location). With permission, listings in the selected region are sorted by straight-line distance. |
| Check details and directions | Select a listing to see the address, SSID, and source. **経路を開く** opens directions in Google Maps. |

<p align="center"><img src="docs/images/mobile.webp" alt="Mobile view showing a search for Ikunesu Shibata and the selected Wi-Fi facility" width="300"></p>

The facility list sits beside the map on desktop and below it on mobile. Search and the list remain usable if the basemap cannot load.

## Data coverage and limitations

The app contains **690 listings**. **682** have usable coordinates and appear on the map; the other 8 remain searchable in the list. This is not a complete inventory of every free Wi-Fi hotspot in the prefecture.

| Area | Snapshot | Source |
| --- | --- | --- |
| Shibata City | August 1, 2024 | [Shibata City Free Wi-Fi](https://www.city.shibata.lg.jp/machidukuri/opendata/1024525.html) |
| Other 29 municipalities | March 31, 2022 | [Niigata Prefecture public Wi-Fi availability dataset](https://www.pref.niigata.lg.jp/sec/ict/1356846452997.html) |

The data does not show live availability, current opening hours, or current connection requirements. Check with the facility before relying on a hotspot. [Shibata connection guide](https://www.city.shibata.lg.jp/machidukuri/joho/joho/1026357.html).

Location is optional. The app does not store your location; distances are calculated in your browser. Map tiles and directions links send requests to their respective providers.

## Run locally

This is a static HTML, CSS, and JavaScript site. No backend, API key, or npm installation is required.

```sh
git clone https://github.com/kumi0708/niigata-free-wifi-map.git
cd niigata-free-wifi-map
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Browser geolocation requires HTTPS or localhost.

## Update the data

Replace the city CSV and supply the snapshot date. Then import the prefecture CSV with its own date. The merge removes duplicate prefectural rows and uses the newer city dataset for Shibata.

```sh
# Reproduce the current snapshots; replace the files and dates for updates.
python3 scripts/import_csv.py data/source.csv --date 2024-08-01
curl -fL https://www.pref.niigata.lg.jp/uploaded/attachment/379607.csv -o /tmp/niigata-wifi.csv
python3 scripts/import_prefecture.py /tmp/niigata-wifi.csv --date 2022-03-31
node --test
```

## Credits

The city and prefecture datasets above are adapted under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [Niigata Prefecture's terms](https://www.pref.niigata.lg.jp/site/userguide/od-kiyaku.html). The basemap uses [GSI Japan's Pale Map tiles](https://maps.gsi.go.jp/development/ichiran.html). Map libraries: [Leaflet](https://leafletjs.com/) and [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster), with licenses in `vendor/`. The interface was informed by [evangelion-console-design](https://github.com/TakuroFukamizu/anime-design-skills); no official logos or anime imagery are used.
