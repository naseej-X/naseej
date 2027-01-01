const { contextBridge, ipcRenderer } = require('electron');
/* the only things the site can ask of the program */
if (location.origin === 'https://naseej-x.github.io') contextBridge.exposeInMainWorld('naseejDesktop', { googleSignIn: () => ipcRenderer.invoke('google-sign-in', document.documentElement.lang), dictate: () => ipcRenderer.invoke('dictate') });
