# Color Picker Chrome Extension 🎨

一個功能完整的 Chrome 擴充功能，可以選取網頁上任意位置的顏色，支援多種顏色格式並提供顏色歷史記錄功能。

## 功能特色 ✨

- 🎨 **顏色選取** - 點擊網頁任意位置選取顏色
- 🔍 **放大鏡預覽** - 即時預覽選取位置的顏色
- 📋 **多格式支援** - 支援 HEX、RGB、HSL 格式
- 📱 **一鍵複製** - 快速複製顏色值到剪貼簿  
- 📚 **顏色歷史** - 記錄最近選取的 20 個顏色
- ✨ **美觀介面** - 漸變設計的現代化界面
- ⌨️ **快捷操作** - 支援 ESC 取消、右鍵退出

## 安裝方法 📦

### 方法一：手動安裝（開發版）
1. 下載或複製此專案到本地
2. 開啟 Chrome 瀏覽器
3. 進入 `chrome://extensions/`
4. 開啟右上角「開發人員模式」
5. 點擊「載入未封裝項目」
6. 選擇此專案的資料夾
7. 擴充功能安裝完成！

## 使用方法 🚀

1. **啟動顏色選取器**
   - 點擊瀏覽器工具列的 Color Picker 圖示
   - 點擊「選取顏色」按鈕

2. **選取顏色**
   - 滑鼠游標變為十字準星
   - 移動滑鼠可看到放大鏡和顏色預覽
   - 點擊任意位置選取該位置的顏色

3. **退出選取模式**
   - 右鍵點擊任意位置
   - 或按下 ESC 鍵

4. **使用顏色值**
   - 選取後可查看 HEX、RGB、HSL 格式
   - 點擊「複製」按鈕一鍵複製到剪貼簿
   - 查看和重用顏色歷史記錄

## 專案結構 📁

```
Color Picker/
├── manifest.json      # 擴充功能配置檔案
├── popup.html         # 彈出視窗介面
├── popup.css          # 彈出視窗樣式
├── popup.js           # 彈出視窗功能邏輯
├── content.js         # 內容腳本（顏色選取功能）
├── content.css        # 內容腳本樣式
├── background.js      # 背景腳本（消息處理）
├── icons/            # 擴充功能圖示
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md         # 專案說明文件
```

## 技術特點 🔧

- **Manifest V3** - 使用最新的 Chrome 擴充功能標準
- **Service Worker** - 高效的背景處理
- **動態腳本注入** - 確保在任何網頁都能正常工作
- **消息傳遞** - popup、content script 和 background 之間的通信
- **本地存儲** - 使用 Chrome Storage API 保存顏色歷史
- **響應式設計** - 適應不同螢幕尺寸

## 權限說明 🔒

此擴充功能需要以下權限：
- `activeTab` - 訪問當前活動標籤頁
- `scripting` - 注入內容腳本
- `storage` - 保存顏色歷史記錄

## 瀏覽器支援 🌐

- ✅ Chrome 88+
- ✅ Edge 88+ (Chromium)
- ✅ 其他基於 Chromium 的瀏覽器

## 開發資訊 👨‍💻

### 開發環境
- JavaScript (ES6+)
- Chrome Extension APIs
- HTML5 & CSS3

### 建議改進
- [ ] 增加更多顏色格式支援 (HSV, CMYK)
- [ ] 新增顏色分析功能
- [ ] 支援顏色調色盤匯出
- [ ] 新增暗黑模式

## 授權條款 📄

本專案採用 MIT 授權條款。

## 貢獻指南 🤝

歡迎提交 Issue 和 Pull Request！

1. Fork 此專案
2. 創建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交變更 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 開啟 Pull Request

## 更新日誌 📝

### v1.0.0 (2025-08-27)
- 🎉 初始版本發布
- ✨ 基本顏色選取功能
- 🔍 放大鏡預覽
- 📋 多格式顏色顯示
- 📚 顏色歷史記錄

---

**🎨 讓設計工作更加便利！**