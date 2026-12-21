## 灰色剪影、風土問答好禮與完整玩法

正式出餐後，個人圖鑑才公開彩圖、菜名、做法和下載。灰色剪影可點開看食材數量及第一樣食材。取名留空自動沿用菜名。這是遊戲介面上的探索規則，離線資源仍包含完整內容。

每題首次答對得當地主產物 2 份，每鄉 4 題全對另得兩種特產各 2 份和 3 張市集券。原有答題章可在當地風土問答補領。空白鍵會啟動最近的工作，村務內的「完整玩法」有六頁圖解。新玩家入場維持兩頁簡介。

# 一桌雲林｜冬宴手帖　2026-12-22

## 本輪成果

現行 143 道、12 種產物，飯食 40、麵點 32、小菜 33、湯品 16、甜點及飲品各 11。逐道對照與檔名見 RECIPE_CHANGES.md。換圖 105 道，沿用 38 道，另有 16 張關卡水彩圖。新舊作品共用解鎖進度。新作保留同配方不同名稱，重複做同名同配方累計出餐。

外層 Yunlin3.html 為單機遊戲，冬宴手帖.html 可離線查閱。打開灶腳，點選或拖放食材，透過圖鑑帶入配方。點 × 移除，試味不扣料，名稱留白沿用預設。常備材料不佔庫存。舊作品請開圖鑑的「我的出餐手記」。插畫與食譜為遊戲創作，未實際試煮。

開發時由 YL2 執行 node server.js，採用終端機列出的網址。public/recipes.json 管理配方與插圖，public/menu.json 管理原始 36 筆。node pack.js 會呼叫 build-menu.cjs 重新生成資料及上一層離線遊戲。另附的手帖為本次靜態快照。

---

以下為歷次版本紀錄，規則以本頁上方為準。

## 143 道冬宴（前版）

進灶腳後點選不同食材，每樣只能放一次。咖啡、花生、蒜頭、烏魚子可自由搭配，其餘八種產物合計最多選一種，也可單獨出餐。點 × 移除。自動帶入菜名，可自行改名，留白採預設。圖鑑可依食材、類別及收藏篩選，點圖可下載或帶到灶腳。出餐手記保留歷史作品。有效食材組合歸入同一收藏，舊版不合規的作品不計入新圖鑑。

熱飯 40、麵食 32、小點 33、湯品 16、甜點 11、調飲 11。沿用 32 張圖，新增 111 張。先執行 node build-menu.cjs，再執行 node pack.js，離線檔輸出至上一層 Yunlin3.html。

本輪執行 node test.js、verify-browser.cjs、verify-menu.cjs、verify-secrets.cjs、verify-class.cjs 通過。390 與 1366 寬的離線 Chrome 注入測試庫存逐道出餐、核對圖片與重載，另以遊戲邏輯從空庫存採集兌換至全菜單。360、390、1440 寬測試篩選、下載與場景流程。本機暫存班級測試含 40 個客戶端、重啟、QR 與雙分頁扣料。尚未實測實體手機與正式部署。以下原有單味及 48 道規則僅供歷史參考。

# 一桌雲林 3.0 ｜入夜前，來辦桌

直接開 public/index.html。Windows VS Code 在 YL2 用 Node.js 24 執行 node test.js、node server.js，班級連線見下方。node pack.js 可在上一層建立單檔 Yunlin3.html，僅內嵌 public 素材。單檔、不同網址與瀏覽器各有自己的個人進度。

選外觀後點右側紅果、竹篩光點。點地、方向鍵或 WASD 移動，拖動畫面看遠處，Q/R 移到上一個或下一個地標，E 操作近物。點行囊兌換，回灶腳拖曳食材到杯盤或點食材替換，滑動杯身或按試味可看風味，單味每次選一種地方食材。正式出餐才扣料。點路牌或走到道路盡頭即可換區。點山徑或灶腳會自動繞過曬豆棚。手機可拖動畫面找候車亭、溪水與曬衣繩，螢幕邊緣箭頭能直接帶路。角色與職業為虛構形象。

## 第 2–5 階段

每鄉有四個可重玩的工作。「手記」能直接引導人物到工作位置。左上「村務」提供市集、委託、來信及投票，下方「回灶腳」可料理。工作兩次有一張券。灶腳可滑動瀏覽材料、點擊或拖曳替換，切換類別時會重設基底與技法。點圖鑑的線索可看解鎖條件，備齊材料後直接套用。

遊戲精選共有 48 道，其中 36 道有冬宴菜單插畫。私房菜可用「複製再做」修改，列印時可選另存 PDF。相同配方改名後重新出餐會更新顯示名稱，出餐數加一。食材點選順序不影響配方識別，變更主味、份量、類別、基底、技法或有效飲品選項會產生新版本。

## 驗證

遊戲和 node test.js 不需安裝套件。選用的瀏覽器回歸測試需本機 Chrome、playwright-core。先執行 node pack.js。PowerShell 可使用以下指令在暫存目錄準備測試工具。

~~~powershell
npm.cmd install --prefix "$env:TEMP/ylcheck" playwright-core sharp jsqr
$env:NODE_PATH="$env:TEMP/ylcheck/node_modules"
node pack.js
node verify-browser.cjs
node verify-explore.cjs
node verify-class.cjs
~~~

測試會自建臨時房間，截圖與測試資料留在終端機顯示的暫存路徑。請勿分享資料庫、房間碼或瀏覽器儲存內容。

## 保存與素材

新增 public/paths.js 管理四區路網，public/work.js 和 work.css 管理工作、市集及成品圖，public/game.js 的 WORKS 與 DISH 定義內容。catalog36 在原 schemaVersion 3 上補登符合新精選的既有收藏。enrollment 表記錄匿名入席重送，舊單機存檔備份使用 -v2 或 -v3 後綴。核發、結算與扣料沿用 SQLite 和同一套離線規則。

第 2–5 階段新增 peanut.webp、garlic.webp、fish.webp（各 1536×1024）、market.webp（1774×887），皆為本次以 OpenAI 圖像生成製作的原創場景。天氣、水面與食材動效由本機程式繪製。


players.state 的 schemaVersion 3 保留 bag 數字索引，visitedOrder 記首次完成順序。inventory 與 everFound 以 GOODS 字串作鍵。stageStats、bonusMisses、tickets、round、serial 與 receipts 分別儲存次數、連空、券、回合、流水號及請求回執。book 保持原圖鑑編號，creations 以標準化配方鍵去重。舊狀態備份在同一 SQLite 的 backup_v2 表或瀏覽器原鍵加 -v2，仍需另外備份整個 data。

本輪新增 grove.webp 1536×1024 古坑環形場景、rear.webp 與 produce.webp 各 1448×1086，分別是背面人物與食材。前一版 hill.webp 1774×887、cast.webp 1448×1086、fruit.webp 1536×1024、stove.webp 1672×941 為本次使用 OpenAI 圖像生成的原創場景與素材，WebP 本機載入。杯盤特效自繪。研究 [Carto](https://sunheadgames.com/en/press/carto/) 的方向辨識、[傾聽畫語](https://store.steampowered.com/app/1634150/) 的近距離操作、[廖添丁](https://research.taicca.tw/article/a50ab1d1-52db-3a68-9f72-a3bccdfe74ed) 的場景考據。以山路明暗、近景竹篩與貨車、晾衣等日常物件轉化，未取用其素材。詳見 PROGRESS.md。

## 原版教學與班級操作

這是四人共講的冬宴探索遊戲。以瀏覽器開啟 Guide.html，可查閱 16 頁簡報逐頁內容、4 人交棒講稿、手機入席步驟、全部解答、資料來源與擴充方式。

## 個人離線試玩

用新版桌面 Chrome 或 Edge 開啟 public/index.html，遊戲不需上網，外部閱讀連結需要網路。若瀏覽器限制檔案型儲存，進度只在本次頁面有效。點木牌會自動走到出口。開啟系統的減少動態效果可縮短行走過程。

## VS Code 與班級版

以 VS Code 開啟此 YL2 資料夾，建議 Node.js 24.x，無須安裝套件。先執行 node test.js，再執行 node server.js。用終端機顯示的兩條網址分別開啟學生版與投影看板。按 Ctrl+C 停止，在可信任且裝置可互通的區網執行 node server.js --lan。以筆電區網 IP 的投影網址開啟看板，手機掃碼。同一場次若要續用，請保持網址和瀏覽器不變。換班時先停機，執行 node server.js --lan --new，會切換新的房間，重新產生 QR Code。學生看見的是自己的角色，全班共享投票與圖鑑統計。

主機保存 data/class.sqlite、data/room.txt。請勿分享 data 資料夾。匿名座位、每席一票，適用於課堂展示，沒有正式身分驗證。第三方 QR 產生程式與授權保留在 QR 目錄。地圖與料理插圖為原創生成圖，人物使用立繪，石虎使用原創生成的四職業正背面立繪。配方為課堂創作，尚未試煮。詳細查核資料收在 Guide.html。

第六階段實測條件、已修正問題、課前演練與未驗項目見 [TEST_REPORT.md](TEST_REPORT.md)。verify-class.cjs 會在可信任區網開啟暫存服務。測試不需要使用正式 data。

追加驗證已在本機 Edge 使用 40 個獨立頁面完成 200 次採收與強制停機後讀檔。執行方式見 TEST_REPORT.md 的 verify-seats.cjs 一節。教室真機、正式 Railway 磁碟及長時間壓力仍待驗證。

## 風土問答

各區「手記」或當地人物可開啟三題知識與一題趣味。「去找」可帶路。答對紀錄使用個人存檔 noteMask 的 16 個位元，與原職業委託、食材和班級統計分開。教師本見 [網頁](FieldNotes.html) 與 [PDF](FieldNotes.pdf)。原始報告不隨附。

Node test.js 已驗證跨區限制、答錯和重答。Chrome verify-browser.cjs 在 360×800 單檔、390×844 觸控模擬與 1440×900 桌面跑完 16 題和 16 關，檢查解說出處、重載與兩席看板。390 另測四區人物帶路。未以實體手機驗收或測試所有外部連結的可用性。
全遊戲採用 Noto Serif TC 可變字型（Fontsource，SIL OFL 1.1）。字型分包及授權位於 public/fonts，node pack.js 會嵌入單檔。

## 冬宴水彩菜單

點「圖鑑」再開「食材搭配表」。預覽不扣料。分類可搭配多選食材，勾「食材完全相符」可排除額外食材。四味速查只列 23 道地圖配方。完整菜單另含 13 道加碼，皆可在新版出餐。遊戲原 36 道保留，附加 12 道，共 48 道。遊戲收藏序號與插畫編號分開。回到「冬宴精選」可從線索選擇帶配方到灶腳。

public/menu.json、public/food 來自使用者提供的 YUNLIN_MENU。public/game.js 的 menuIndex 連接 PDF 編號與舊存檔索引，menuId 連接插畫。menu48 用於一次性回查私房作品。舊版遊戲的基底與技法保留為遊戲判定選項，烹飪說明以原菜單為準。

修改菜單後執行 node build-menu.cjs 產生 menu-data.js 與直接開啟本機檔時供下載使用的 menu-download.js。node pack.js 會自動執行這步並產生上一層 Yunlin3.html。網頁版使用相對資源路徑。部署到靜態子路徑時開啟 index.html?solo。Node 24 啟動 node server.js。另可依前文安裝瀏覽器測試工具，執行 node verify-menu.cjs。

## 單味冬宴
自由料理每次選一種地方食材、一份。新點的食材會取代前一種。調飲合併成一個選項，單味鳳梨和火龍果為虛擬含酒精飲品，其餘單味為無酒精。原多食材菜色請從冬宴精選帶配方到灶腳。舊私房菜可以查看，重新出餐須符合新規則。單味食材和大類各算一次，在圖鑑的隱藏成就查看，不另外增加 48 道收藏分母。基底、技法與杯型保留為文字設定。

public/food/s0 至 s71 為 6 類 × 12 種的生成水彩插畫，依遊戲食材與大類排序。s72 至 s83 為收藏索引 24–35 的額外插畫。單味出餐若同時命中既有精選會優先展示精選原圖，隱藏成就展示單味圖。這些搭配為遊戲創作。
