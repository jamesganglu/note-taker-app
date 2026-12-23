const { contextBridge, ipcRenderer } = require('electron');

const api = {};
for (const key of ['load', 'save', 'remove', 'addImage', 'pickImages', 'tags', 'ask', 'quit']) {
  api[key] = (...args) => ipcRenderer.invoke(key, ...args);
}
api.onClosing = fn => ipcRenderer.on('closing', () => fn());
contextBridge.exposeInMainWorld('notes', api);
