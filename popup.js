chrome.runtime.sendMessage({ df: "status" }, function (response) {
  dfstatus = response.data.df;
  console.log(dfstatus);
  if (dfstatus == true) {
    document.getElementById("df").checked = true;
  }
});
chrome.runtime.sendMessage({ wh: "status" }, function (response) {
  whstatus = response.data.wh;
  console.log(whstatus);
  if (whstatus == true) {
    document.getElementById("wh").checked = true;
  }
});

tts = document.getElementById("tts");
tts.onclick = function () {
  chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
    var activeTab = tabs[0];
    chrome.tabs.sendMessage(activeTab.id, { contextMenu: "contextMenu-tts" });
  });
};

stt = document.getElementById("stt");
stt.onclick = function () {
  chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
    var activeTab = tabs[0];
    chrome.tabs.sendMessage(activeTab.id, { contextMenu: "contextMenu-stt" });
  });
};

df1 = document.getElementById("df");
df1.onclick = function () {
  chrome.runtime.sendMessage({ df: df1.checked }, function (response) {
    console.log(response.data);
  });
};

wh1 = document.getElementById("wh");
wh1.onclick = function () {
  chrome.runtime.sendMessage({ wh: wh1.checked }, function (response) {
    console.log(response.data);
  });
};
