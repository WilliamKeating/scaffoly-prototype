var config = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: "",
};
firebase.initializeApp(config);
firebase.analytics();
chrome.identity.getAuthToken({ interactive: true }, function (token) {
  var credential = firebase.auth.GoogleAuthProvider.credential(null, token);
  firebase.auth().signInWithCredential(credential);
});

chrome.contextMenus.create({
  id: "contextMenu-tts",
  title: "Read text out loud",
  contexts: ["all"],
});
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId == "contextMenu-tts") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { contextMenu: "contextMenu-tts" },
        function (response) {
          console.log(response.code);
        }
      );
    });
  }
  if (info.menuItemId == "contextMenu-tts_pause") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { contextMenu: "contextMenu-tts_pause" },
        function (response) {
          console.log(response.code);
        }
      );
    });
  }
  if (info.menuItemId == "contextMenu-tts_resume") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { contextMenu: "contextMenu-tts_resume" },
        function (response) {
          console.log(response.code);
        }
      );
    });
  }
  if (info.menuItemId == "contextMenu-tts_cancel") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { contextMenu: "contextMenu-tts_cancel" },
        function (response) {
          console.log(response.code);
        }
      );
    });
  }
});
chrome.contextMenus.create({
  id: "contextMenu-stt",
  title: "Voice typing",
  contexts: ["all"],
});
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId == "contextMenu-stt") {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { contextMenu: "contextMenu-stt" },
        function (response) {
          console.log(response.code);
        }
      );
    });
  }
});
chrome.contextMenus.create({
  id: "contextMenu-definition",
  title: "Get definition",
  contexts: ["all"],
});
chrome.contextMenus.onClicked.addListener(function (info, tab) {
  if (info.menuItemId == "contextMenu-definition") {
    console.log("yay!");
  }
});

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.df == "status")
    chrome.storage.sync.get(["df"], function (result) {
      sendResponse({ data: result });
    });
  return true;
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.wh == "status")
    chrome.storage.sync.get(["wh"], function (result) {
      sendResponse({ data: result });
    });
  return true;
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.df != "status")
    chrome.storage.sync.set({ df: request.df }, function (result) {
      sendResponse({ data: result });
    });
  return true;
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.wh != "status")
    chrome.storage.sync.set({ wh: request.wh }, function (result) {
      sendResponse({ data: result });
    });
  return true;
});

chrome.runtime.onInstalled.addListener(function (details) {
  chrome.storage.sync.set({ df: "false" });
  chrome.storage.sync.set({ wh: "false" });
});
