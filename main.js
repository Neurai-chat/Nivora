
const { app, BrowserWindow, WebContentsView, ipcMain } = require("electron");
const path = require("path");

let win;
let browser;

function resolveAddress(input) {
  const value = input.trim();

  if (!value) return "https://www.google.com";

  // Direct URL
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  // Local or domain-like address
  if (
    /^(localhost|[\w-]+\.[a-z]{2,})(:\d+)?(\/.*)?$/i.test(value)
  ) {
    return "https://" + value;
  }

  // Otherwise, Google search
  return "https://www.google.com/search?q=" +
    encodeURIComponent(value);
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 700,
    minHeight: 500,
    title: "Nivora",
    backgroundColor: "#101827",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.loadFile("index.html");

  browser = new WebContentsView({
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.contentView.addChildView(browser);

  function resizeBrowser() {
    if (!browser || browser.webContents.isDestroyed()) return;

    const [width, height] = win.getContentSize();

    browser.setBounds({
      x: 0,
      y: 64,
      width,
      height: Math.max(0, height - 64)
    });
  }

  win.on("resize", resizeBrowser);
  win.on("maximize", resizeBrowser);
  win.on("restore", resizeBrowser);

  resizeBrowser();

  browser.webContents.on("did-navigate", (_, url) => {
    win.webContents.send("address-changed", url);
  });

  browser.webContents.on("did-navigate-in-page", (_, url) => {
    win.webContents.send("address-changed", url);
  });

  browser.webContents.on("page-title-updated", (_, title) => {
    win.setTitle(title + " — Nivora");
  });

  // Keep new windows inside Nivora
  browser.webContents.setWindowOpenHandler(({ url }) => {
    browser.webContents.loadURL(url);
    return { action: "deny" };
  });

  browser.webContents.loadURL("https://www.google.com");

  win.on("closed", () => {
    win = null;
    browser = null;
  });
}

ipcMain.on("navigate", (_, address) => {
  if (browser && !browser.webContents.isDestroyed()) {
    browser.webContents.loadURL(resolveAddress(address));
  }
});

ipcMain.on("back", () => {
  if (browser?.webContents.canGoBack()) {
    browser.webContents.goBack();
  }
});

ipcMain.on("forward", () => {
  if (browser?.webContents.canGoForward()) {
    browser.webContents.goForward();
  }
});

ipcMain.on("reload", () => {
  browser?.webContents.reload();
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
