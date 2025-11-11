const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// Global reference to the main window
let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1000,
        height: 700,
        minWidth: 800,
        minHeight: 600,
        webPreferences: {
            // Path must point to the preload.js file relative to THIS main.js file
            preload: path.join(__dirname, 'preload.js'), 
            nodeIntegration: false,
            contextIsolation: true, 
        }
    });

    // Load the initial HTML file (index.html is one level UP from sunnah-meal-app)
    mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));

    // Open the DevTools for debugging (you can uncomment this to check for errors)
    // mainWindow.webContents.openDevTools(); 

    // Handle window closure
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// IPC Listener for Navigation 
ipcMain.handle('navigate', (event, page) => {
    // The path for the HTML page (one level UP)
    const fullPath = path.join(__dirname, '..', page);
    
    if (mainWindow) {
        mainWindow.loadURL(`file://${fullPath}`);
    }
});


app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});