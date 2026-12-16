# 上線檢查清單

## GitHub Pages

- [ ] Repository 設為 Public（GitHub Pages 免費方案需要公開 repo，或使用付費方案）。
- [ ] Settings → Pages → Source 選擇「Deploy from a branch」，Branch 選 `main`、資料夾選 `/ (root)`。
- [ ] 等待部署完成，開啟 https://river-ye.github.io/tw-employer-cost-calculator/ 確認工具與文章可正常使用。
- [ ] 之後建議綁自有網域（例如 calc.riverye.com），對 SEO 與 AdSense 審核都比較有利；綁定後記得更新所有 canonical、sitemap 與 robots.txt 的網址。

## Google Search Console（讓 Google 搜尋得到）

1. 前往 https://search.google.com/search-console ，新增「網址前置字元」資源，填入網站完整網址。
2. 用 HTML 標記驗證：把 Google 給的 `<meta name="google-site-verification" ...>` 加到 `index.html` 的 `<head>`，推送後回 Search Console 按驗證。
3. 驗證成功後，到「Sitemap」提交 `sitemap.xml`。
4. 用「網址審查」逐一要求索引首頁與四篇文章。
5. 之後每週看一次「成效」報表，記錄哪些關鍵字有曝光，據此補文章。

注意：提交 sitemap 不保證立即收錄，新站通常需要數天到數週。社群分享帶來的真實流量有助於加速收錄。

## Google AdSense（廣告）

1. 前往 https://adsense.google.com 申請，網站填入 Pages 網址（綁自有網域後審核通過率較高）。
2. 依 AdSense 指示把驗證程式碼加到 `index.html`，等待審核（數天到數週）。
3. 審核通過後，把 publisher ID（ca-pub- 開頭）填入 `assets/site-config.js` 的 `adsenseClientId`。
4. 把 `ads.txt` 裡的發布商編號換成你的，並移除該行行首的 `#`。
5. 在 AdSense 建立廣告單元後，把 slot 編號填入 `site-config.js`，並在文章與工具頁的 `.ad-slot` 元素 `data-ad-slot` 填上對應編號；或直接開啟 AdSense 自動廣告。
6. 廣告上線後不要自己點擊廣告，違反政策會被停權。

## 上線後第一週

- [ ] 用 docs/share-copy.md 的文案分享到 Threads、Facebook 社團與 LINE 群組。
- [ ] 記錄每天的試算次數、匯入人數與匯出次數（可用 Search Console 與網站分析）。
- [ ] 收集使用者回報的計算差異，核對後修正並更新查核日期。
- [ ] 2027 年健保分級表公告後，第一時間更新參數與文章。
