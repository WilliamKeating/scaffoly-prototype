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
speechStatus = "notSpeaking";
/*chrome.contextMenus.onClicked.addListener(function (info, tab) {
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
}); */
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  function startTTS(selection) {
    utterance = selection;
    console.log(utterance);

    // sends message to reset the buttons when tts ends
    speechStatus = "speaking";
    chrome.tts.speak(utterance, {
      onEvent: function (event) {
        console.log("Event " + event.type + " at position " + event.charIndex);
        if (event.type == "error") {
          console.log("Error: " + event.errorMessage);
        }
        if (event.type == "end") {
          speechStatus = "notSpeaking";
          chrome.runtime.sendMessage({ tts: "end" }, function (response) {});
        }
      },
    });
  }
  if (request.contextMenu == "contextMenu-tts") {
    console.log("triggered");
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      chrome.tabs.sendMessage(tabs[0].id, { TTS: "getSelection" }, function (
        response
      ) {
        console.log(response.selection);
        selection = response.selection;
        chrome.tts.isSpeaking(function (speaking) {
          if (speaking) {
            chrome.tts.stop();
          }
        });
        if (selection == "") {
          alert(
            "Dyslexia.ml can not detect any highlighted text. Please highlight text to have Dyslexia.ml read it. If you are geting this error and text is highlighted Dyslexia.ml may not be compatible with this website."
          );
        } else {
          startTTS(selection);
        }
        sendResponse({ code: `200` });
      });
    });

    /*utter = new window.SpeechSynthesisUtterance(`${selection}`);
    window.speechSynthesis.speak(utter);
    window.speechSynthesis.cancel(utter);
    utter = new window.SpeechSynthesisUtterance(`${selection}`);
    window.speechSynthesis.speak(utter);*/
  }
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log(request);
  if (request.contextMenu == "contextMenu-tts_pause") {
    speechStatus = "pausedSpeaking";
    chrome.tts.pause();
  }
  if (request.contextMenu == "contextMenu-tts_resume") {
    speechStatus = "speaking";
    chrome.tts.resume();
  }
  if (request.contextMenu == "contextMenu-tts_cancel") {
    speechStatus = "notSpeaking";
    chrome.tts.stop();
  }
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.contextMenu == "contextMenu-tts_status") {
    function speakingTrue() {
      console.log("yes");
    }
    if (speechStatus == "notSpeaking") {
      sendResponse({ speaking: false, paused: false });
    } else if (speechStatus == "speaking") {
      sendResponse({ speaking: true, paused: false });
    } else if ((speechStatus = "pausedSpeaking")) {
      sendResponse({ speaking: false, paused: true });
    }

    console.log(chrome.tts.isSpeaking());
    /*pending = window.speechSynthesis.pending;
    speaking = window.speechSynthesis.speaking;
    paused = window.speechSynthesis.paused;
    console.log(pending, speaking, paused);*/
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
