// Background script for Color Picker extension

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'COLOR_PICKED') {
        // Forward the color picked message to the popup if it's open
        chrome.runtime.sendMessage(message).catch(() => {
            // Popup might be closed, store the color for next time
            console.log('Color picked:', message.color);
        });
        sendResponse({ success: true });
    }
    return true; // Keep the message channel open for async response
});

// Handle extension icon click
chrome.action.onClicked.addListener(async (tab) => {
    try {
        // Inject content script
        await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['content.js']
        });
        
        // Send message to start color picking
        setTimeout(async () => {
            try {
                await chrome.tabs.sendMessage(tab.id, { type: 'START_COLOR_PICKER' });
            } catch (error) {
                console.error('Failed to start color picker:', error);
            }
        }, 100);
        
    } catch (error) {
        console.error('Failed to inject script:', error);
    }
});