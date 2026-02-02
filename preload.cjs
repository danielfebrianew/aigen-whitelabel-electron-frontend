// preload.js
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  // Fungsi untuk mengirim data ke Main Process (satu arah)
  send: (channel, data) => {
    // Whitelist channel yang diperbolehkan demi keamanan
    const validChannels = ['app:minimize', 'app:maximize', 'app:close', 'auth:login']; 
    if (validChannels.includes(channel)) {
      ipcRenderer.send(channel, data);
    }
  },
  
  // Fungsi untuk menerima data dari Main Process
  on: (channel, func) => {
    const validChannels = ['app:update-available', 'download:progress'];
    if (validChannels.includes(channel)) {
      // Hapus event sender agar frontend tidak punya akses langsung ke electron internals
      ipcRenderer.on(channel, (event, ...args) => func(...args));
    }
  },

  // Fungsi untuk Request-Response (mirip fetch API / async await)
  invoke: (channel, data) => {
    const validChannels = ['db:get-users', 'file:save', 'auth:check'];
    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, data);
    }
  }
});