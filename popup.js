document.addEventListener('DOMContentLoaded', function() {
    const pickColorBtn = document.getElementById('pickColorBtn');
    const colorDisplay = document.getElementById('colorDisplay');
    const colorPreview = document.getElementById('colorPreview');
    const hexValue = document.getElementById('hexValue');
    const rgbValue = document.getElementById('rgbValue');
    const hslValue = document.getElementById('hslValue');
    const colorHistory = document.getElementById('colorHistory');
    const clearHistory = document.getElementById('clearHistory');

    let colorHistoryArray = [];

    loadColorHistory();

    pickColorBtn.addEventListener('click', async function() {
        try {
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            
            // First, inject the content script if it's not already there
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['content.js']
                });
            } catch (e) {
                console.log('Content script may already be injected');
            }
            
            // Small delay to ensure script is loaded
            setTimeout(async () => {
                try {
                    // Send message to content script to start color picking
                    await chrome.tabs.sendMessage(tab.id, { type: 'START_COLOR_PICKER' });
                    // Close popup
                    window.close();
                } catch (msgError) {
                    console.error('Message error:', msgError);
                    showNotification('無法啟動顏色選取器 - 請重新整理頁面後再試', 'error');
                }
            }, 100);
            
        } catch (error) {
            console.error('Error starting color picker:', error);
            showNotification('無法啟動顏色選取器', 'error');
        }
    });

    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            
            navigator.clipboard.writeText(input.value).then(() => {
                showNotification('已複製到剪貼簿！');
                this.textContent = '已複製';
                setTimeout(() => {
                    this.textContent = '複製';
                }, 1000);
            }).catch(err => {
                console.error('複製失敗:', err);
                showNotification('複製失敗', 'error');
            });
        });
    });

    clearHistory.addEventListener('click', function() {
        colorHistoryArray = [];
        saveColorHistory();
        renderColorHistory();
        showNotification('歷史記錄已清除');
    });

    // Listen for messages from content script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'COLOR_PICKED') {
            displayColor(message.color);
            addToHistory(message.color);
            sendResponse({ success: true });
        }
    });

    function displayColor(color) {
        const { r, g, b } = color;
        const hex = rgbToHex(r, g, b);
        const hsl = rgbToHsl(r, g, b);
        
        colorPreview.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        hexValue.value = hex;
        rgbValue.value = `rgb(${r}, ${g}, ${b})`;
        hslValue.value = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
        
        colorDisplay.classList.add('show');
    }

    function addToHistory(color) {
        const { r, g, b } = color;
        const hex = rgbToHex(r, g, b);
        
        const existingIndex = colorHistoryArray.findIndex(c => c.hex === hex);
        if (existingIndex !== -1) {
            colorHistoryArray.splice(existingIndex, 1);
        }
        
        colorHistoryArray.unshift({ r, g, b, hex });
        
        if (colorHistoryArray.length > 20) {
            colorHistoryArray = colorHistoryArray.slice(0, 20);
        }
        
        saveColorHistory();
        renderColorHistory();
    }

    function renderColorHistory() {
        colorHistory.innerHTML = '';
        
        colorHistoryArray.forEach((color, index) => {
            const colorDiv = document.createElement('div');
            colorDiv.className = 'history-color';
            colorDiv.style.backgroundColor = `rgb(${color.r}, ${color.g}, ${color.b})`;
            colorDiv.setAttribute('data-hex', color.hex);
            colorDiv.title = color.hex;
            
            colorDiv.addEventListener('click', () => {
                displayColor({ r: color.r, g: color.g, b: color.b });
            });
            
            colorHistory.appendChild(colorDiv);
        });
        
        clearHistory.disabled = colorHistoryArray.length === 0;
    }

    function saveColorHistory() {
        chrome.storage.local.set({ colorHistory: colorHistoryArray });
    }

    function loadColorHistory() {
        chrome.storage.local.get(['colorHistory'], (result) => {
            if (result.colorHistory) {
                colorHistoryArray = result.colorHistory;
                renderColorHistory();
            }
        });
    }

    function rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }

    function rgbToHsl(r, g, b) {
        r /= 255;
        g /= 255;
        b /= 255;
        
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }
        
        return {
            h: Math.round(h * 360),
            s: Math.round(s * 100),
            l: Math.round(l * 100)
        };
    }

    function showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 2000);
    }
});