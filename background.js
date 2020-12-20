<!-- The core Firebase JS SDK is always required and must be listed first -->
<script src="https://www.gstatic.com/firebasejs/8.2.1/firebase-app.js"></script>

<!-- TODO: Add SDKs for Firebase products that you want to use
     https://firebase.google.com/docs/web/setup#available-libraries -->
<script src="https://www.gstatic.com/firebasejs/8.2.1/firebase-analytics.js"></script>

<script>
  // Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  var firebaseConfig = {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: "",
    measurementId: ""
  };
  // Initialize Firebase
  firebase.initializeApp(firebaseConfig);
  firebase.analytics();
</script>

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
