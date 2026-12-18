
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("nivora", {
  navigate: (address) => ipcRenderer.send("navigate", address),
  back: () => ipcRenderer.send("back"),
  forward: () => ipcRenderer.send("forward"),
  reload: () => ipcRenderer.send("reload"),

  onAddressChanged: (callback) => {
    ipcRenderer.on("address-changed", (_, url) => callback(url));
  }
});
