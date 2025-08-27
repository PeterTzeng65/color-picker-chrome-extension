// Color Picker Content Script
(function() {
    'use strict';
    
    let isPickingColor = false;
    let overlay = null;
    let magnifier = null;
    let colorInfo = null;
    
    // Listen for messages from popup/background
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'START_COLOR_PICKER') {
            startColorPicking();
            sendResponse({ success: true });
        }
        return true;
    });
    
    function startColorPicking() {
        if (isPickingColor) return;
        
        isPickingColor = true;
        document.body.style.cursor = 'crosshair';
        
        createOverlay();
        createMagnifier();
        createColorInfo();
        
        attachEventListeners();
    }
    
    function createOverlay() {
        overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            z-index: 2147483647 !important;
            cursor: crosshair !important;
            background: transparent !important;
            pointer-events: all !important;
        `;
        document.body.appendChild(overlay);
    }
    
    function createMagnifier() {
        magnifier = document.createElement('div');
        magnifier.style.cssText = `
            position: fixed !important;
            width: 100px !important;
            height: 100px !important;
            border: 3px solid white !important;
            border-radius: 50% !important;
            box-shadow: 0 0 0 2px black, 0 0 10px rgba(0,0,0,0.5) !important;
            pointer-events: none !important;
            z-index: 2147483648 !important;
            display: none !important;
        `;
        document.body.appendChild(magnifier);
    }
    
    function createColorInfo() {
        colorInfo = document.createElement('div');
        colorInfo.style.cssText = `
            position: fixed !important;
            background: rgba(0,0,0,0.8) !important;
            color: white !important;
            padding: 8px 12px !important;
            border-radius: 4px !important;
            font-family: monospace !important;
            font-size: 12px !important;
            pointer-events: none !important;
            z-index: 2147483649 !important;
            display: none !important;
            white-space: nowrap !important;
        `;
        document.body.appendChild(colorInfo);
    }
    
    function attachEventListeners() {
        overlay.addEventListener('mousemove', handleMouseMove);
        overlay.addEventListener('click', handleClick);
        overlay.addEventListener('contextmenu', handleRightClick);
        document.addEventListener('keydown', handleKeyPress);
    }
    
    function handleMouseMove(e) {
        const x = e.clientX;
        const y = e.clientY;
        
        // Update magnifier position
        magnifier.style.left = (x + 20) + 'px';
        magnifier.style.top = (y - 60) + 'px';
        magnifier.style.display = 'block';
        
        // Update color info position
        colorInfo.style.left = (x + 20) + 'px';
        colorInfo.style.top = (y + 20) + 'px';
        colorInfo.style.display = 'block';
        
        // Get color at cursor position
        const color = getColorAtPoint(x, y);
        if (color) {
            const hex = rgbToHex(color.r, color.g, color.b);
            magnifier.style.backgroundColor = `rgb(${color.r}, ${color.g}, ${color.b})`;
            colorInfo.textContent = `${hex} | rgb(${color.r}, ${color.g}, ${color.b})`;
        }
    }
    
    function handleClick(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const x = e.clientX;
        const y = e.clientY;
        const color = getColorAtPoint(x, y);
        
        if (color) {
            // Send color back to extension
            chrome.runtime.sendMessage({
                type: 'COLOR_PICKED',
                color: color
            });
        }
        
        cleanup();
    }
    
    function handleRightClick(e) {
        e.preventDefault();
        cleanup();
    }
    
    function handleKeyPress(e) {
        if (e.key === 'Escape') {
            e.preventDefault();
            cleanup();
        }
    }
    
    function getColorAtPoint(x, y) {
        try {
            // Temporarily hide overlay elements to get accurate color
            const originalDisplay = overlay.style.display;
            const originalMagnifierDisplay = magnifier.style.display;
            const originalColorInfoDisplay = colorInfo.style.display;
            
            overlay.style.display = 'none';
            magnifier.style.display = 'none';
            colorInfo.style.display = 'none';
            
            // Get element at point
            const element = document.elementFromPoint(x, y);
            
            // Restore overlay elements
            overlay.style.display = originalDisplay;
            magnifier.style.display = originalMagnifierDisplay;
            colorInfo.style.display = originalColorInfoDisplay;
            
            if (!element) return { r: 255, g: 255, b: 255 };
            
            // Try to get color from computed styles
            const computedStyle = window.getComputedStyle(element);
            let colorStr = computedStyle.backgroundColor;
            
            // If background is transparent, try text color
            if (!colorStr || colorStr === 'rgba(0, 0, 0, 0)' || colorStr === 'transparent') {
                colorStr = computedStyle.color;
            }
            
            // If still no color, traverse up the DOM
            if (!colorStr || colorStr === 'rgba(0, 0, 0, 0)' || colorStr === 'transparent') {
                let parent = element.parentElement;
                while (parent && parent !== document.body) {
                    const parentStyle = window.getComputedStyle(parent);
                    const parentBg = parentStyle.backgroundColor;
                    if (parentBg && parentBg !== 'rgba(0, 0, 0, 0)' && parentBg !== 'transparent') {
                        colorStr = parentBg;
                        break;
                    }
                    parent = parent.parentElement;
                }
            }
            
            return parseColor(colorStr) || { r: 255, g: 255, b: 255 };
            
        } catch (error) {
            console.error('Error getting color:', error);
            return { r: 255, g: 255, b: 255 };
        }
    }
    
    function parseColor(colorStr) {
        if (!colorStr) return null;
        
        // RGB format
        let match = colorStr.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3])
            };
        }
        
        // RGBA format
        match = colorStr.match(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*[\d.]+\s*\)/);
        if (match) {
            return {
                r: parseInt(match[1]),
                g: parseInt(match[2]),
                b: parseInt(match[3])
            };
        }
        
        // HEX format
        if (colorStr.startsWith('#')) {
            const hex = colorStr.slice(1);
            if (hex.length === 3) {
                return {
                    r: parseInt(hex[0] + hex[0], 16),
                    g: parseInt(hex[1] + hex[1], 16),
                    b: parseInt(hex[2] + hex[2], 16)
                };
            } else if (hex.length === 6) {
                return {
                    r: parseInt(hex.slice(0, 2), 16),
                    g: parseInt(hex.slice(2, 4), 16),
                    b: parseInt(hex.slice(4, 6), 16)
                };
            }
        }
        
        return null;
    }
    
    function rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }
    
    function cleanup() {
        isPickingColor = false;
        document.body.style.cursor = '';
        
        if (overlay) {
            overlay.removeEventListener('mousemove', handleMouseMove);
            overlay.removeEventListener('click', handleClick);
            overlay.removeEventListener('contextmenu', handleRightClick);
            if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
            overlay = null;
        }
        
        if (magnifier && magnifier.parentNode) {
            magnifier.parentNode.removeChild(magnifier);
            magnifier = null;
        }
        
        if (colorInfo && colorInfo.parentNode) {
            colorInfo.parentNode.removeChild(colorInfo);
            colorInfo = null;
        }
        
        document.removeEventListener('keydown', handleKeyPress);
    }
})();