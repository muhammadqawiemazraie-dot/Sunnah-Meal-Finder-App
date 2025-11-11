const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // CRITICAL: Use invoke to send a message to the main process
    navigateTo: (page) => ipcRenderer.invoke('navigate', page)
});