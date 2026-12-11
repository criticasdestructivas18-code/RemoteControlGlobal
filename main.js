const { app, BrowserWindow, shell } = require("electron");
const path = require("path");
function createWindow(){
  const win = new BrowserWindow({
    width: 650, height: 650, minWidth: 500, minHeight: 520,
    title: "RemoteControl Global — Solicitud de asistencia",
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, "../public/share.html"));
  win.webContents.setWindowOpenHandler(({url})=>{shell.openExternal(url);return {action:"deny"}});
}
app.whenReady().then(()=>{createWindow();app.on("activate",()=>{if(BrowserWindow.getAllWindows().length===0)createWindow()})});
app.on("window-all-closed",()=>{if(process.platform!=="darwin")app.quit()});
