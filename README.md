# Onto FSE 零基礎英文實戰教材（Mobile-First PWA）

專為**英文零基礎（Pre-A1）成人**設計的半導體檢測量測設備 FSE（Onto Innovation 方向）專業英文、主管一面口說與英文 SOP 速讀手機網頁教材，支援 Android Chrome 與 iPhone Safari 瀏覽與離線加入主畫面。

## 核心特色
- **雙聲線本機 VoxCPM2 語音（48 kHz → 64 kbps -16 LUFS MP3）**：美式女老師教課與跟讀 ＋ 美式男主管模擬一面與 SOP 追問，支援 `0.75x / 0.85x / 1.0x` 不變調變速與循環跟讀。
- **4 檔學習鷹架滑桿**：`全輔助` → `中英對照` → `遮中文` → `盲測`，同一份教材從第 1 天用到第 90 天。
- **資料與引擎分離、隨時輕鬆更新教材**：所有課程、面試題、SOP 與閃卡皆存於 `data/*.json`，更新教材不影響手機端的學習進度、錯題本與個人案例筆記（保存於 `localStorage`）。

## 如何更新教材並推送到手機
1. 編輯或新增 `data/weeks/wNN.json`、`data/interview/*.json`、`data/sop/*.json` 或 `data/flashcards/*.json`，並在 `data/manifest.json` 調升 `version` 與 `releaseNotes`。
2. 執行本機語音批次生成（自動只補生新增或改字的 MP3）：
   ```powershell
   & 'G:\AI\VoxCPM\.venv\Scripts\python.exe' scripts\generate_audio.py
   ```
3. 執行自動化品質閘門（檢查 JSON、所有音檔存在、測驗題無重複與正解合法）：
   ```powershell
   & 'G:\AI\VoxCPM\.venv\Scripts\python.exe' scripts\check_site.py
   ```
4. 同步更新 `sw.js` 中的 `CACHE_NAME` 版本號後 `git push`，GitHub Pages 約 1 分鐘內自動上線，手機重整即提示載入新版教材。
