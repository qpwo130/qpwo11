// renderer.js
// This file is loaded in the renderer process and has access to the DOM.

// You can access Node.js APIs in the renderer process with contextBridge
// and ipcRenderer if contextIsolation is enabled in webPreferences.

// Example of accessing Node.js APIs in the renderer process:
// const { ipcRenderer } = require('electron');

// Example of sending a message to the main process:
// ipcRenderer.send('message', 'Hello from renderer process!');

// Example of receiving a message from the main process:
// ipcRenderer.on('reply', (event, arg) => {
//   console.log(arg);
// });

// Example of accessing the DOM:
document.addEventListener('DOMContentLoaded', () => {
  // Your code here
});

// Example of accessing the window object:
// console.log(window.location);