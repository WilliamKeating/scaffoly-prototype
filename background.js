// // function microphonePermissions(url, status)
// //   chrome.contentSettings.microphone.get({ primaryUrl: url }, function (
// //     details
// //   ) {
// //     console.log(details);
// //     chrome.contentSettings.microphone.set({primaryUrl: url, setting: details.setting == "allow"})
// // });
// //window.location.origin + "/*"
//Clear permissions at background script start and on offload
// chrome.contentSettings.microphone.set({
//   primaryPattern: "https://www.w3schools.com/*",
//   setting: "ask",
// });
// chrome.contentSettings.microphone.get(
//   { primaryUrl: "https://www.w3schools.com/js/js_window_location.asp" },
//   function (details) {
//     console.log(details);
//   }
// );
// chrome.contentSettings.microphone.set({
//   primaryPattern: "https://www.w3schools.com/*",
//   setting: "allow",
// });
// chrome.contentSettings.microphone.get(
//   { primaryUrl: "https://www.w3schools.com/js/js_window_location.asp" },
//   function (details) {
//     console.log(details);
//   }

// );
try {
  self.importScripts("firebase.js");
} catch (e) {}
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.status === "info") {
    const promise = new Promise(async (resolve) => {
      const message = await statusInfoHandler();
      resolve(message);
    });

    promise.then((message) => {
      console.log(message);
      sendResponse(message);
    });
    return true;
  }
});
async function statusInfoHandler() {
  let message = {
    inSync: null,
    user: null,
    hostName: null,
    favicon: null,
  };
  //Detects internet
  const online = navigator.onLine;
  if (!online) {
    message.error = "NotOnline";
  }
  //See if user is logged in
  try {
    refreshFirebase();
    message.user = statusFirebase();
  } catch (error) {}
  //content script loaded check
  try {
    const syncStatus = await contentScriptLoaded();
    message.inSync = syncStatus.inSync;
  } catch (error) {
    console.log(error);
    message.error = error.error;
    message.inSync = error.inSync;
  }
  //Check if site is supported
  try {
    const supportedStatus = await activeTabSupported();
    message.hostName = supportedStatus.hostName;
    message.favicon = supportedStatus.favicon;
  } catch (error) {
    message.hostName = error.hostName;
    message.favicon = error.favicon;
    message.error = error.error;
  }
  return message;
}
function contentScriptLoaded() {
  return new Promise((resolve, reject) => {
    //Tests to see if current content script is loaded on page
    try {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        console.log(tabs);
        if (tabs.length != 0) {
          chrome.tabs.sendMessage(
            tabs[0].id,
            { status: "inSync" },
            (response) => {
              console.log(response);
              try {
                resolve({ inSync: response.status });
              } catch (error) {
                reject({ error: "OutOfSync", inSync: false });
              }
            }
          );
        } else {
          reject({ error: "OutOfSync" });
        }
      });
    } catch (error) {
      console.log(error);
      reject({ error: "OutOfSync" });
    }
  });
}
function activeTabSupported() {
  return new Promise((resolve, reject) => {
    try {
      //See if domain is supported
      chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
        console.log(tabs);
        if (tabs.length != 0) {
          const tab = tabs[0];
          const url = new URL(tab.url);
          const hostName = url.hostname;
          const favicon = tab.favIconUrl;
          fetch("NotSupported.json")
            .then((response) => response.json())
            .then((json) => {
              if (json.hostNames.includes(url.hostname)) {
                reject({
                  error: "NotSupported",
                  hostName: hostName,
                  favicon: favicon,
                });
              } else {
                resolve({ hostName: hostName, favicon: favicon });
              }
            });
        }
      });
    } catch (error) {
      reject({ error: error, hostName: hostName, favicon: favicon });
    }
  });
}
chrome.contextMenus.create({
  id: "contextMenu-tts",
  title: "Read text out loud",
  contexts: ["all"],
});
speechStatus = "notSpeaking";
console.log(speechStatus);
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  function startTTS(selection) {
    speechStatus = "speaking";
    utterance = selection;
    // Break selection into sentences to avoid audio cut off glitch while maintaining flow
    utterance = utterance.replace(/([.?!])\s*(?=[A-Z])/g, "$1|").split("|");
    sentenceChunks = [];
    // Breaks up sentences that are still too long into chunks less than 200 char (does not break words into parts)
    console.log(utterance);
    utterance.forEach((utterance, index) => {
      var len = 200;
      var curr = len;
      var prev = 0;
      while (utterance[curr]) {
        if (utterance[curr++] == " ") {
          sentenceChunks.push(utterance.substring(prev, curr));
          prev = curr;
          curr += len;
        }
      }
      sentenceChunks.push(utterance.substr(prev));
    });
    console.log(sentenceChunks);
    // Breaks up words that are longer than 210 char (does not work on long numbers because they take to long to say so they need to break into chunks smaller than 210 but if we break everything to 50 char. words are cut in half that dont need to be.)
    utterances = sentenceChunks;
    sentenceChunks.forEach((sentenceChunk, index) => {
      if (sentenceChunk.length > 210) {
        sentenceChunk = sentenceChunk.match(/.{1,200}/g);
        sentenceChunk.forEach((sentenceChunk1, index1) => {
          utterances[index + index1] = sentenceChunk1;
        });
      }
    });
    console.log(utterances);

    //speak sentences in a row and set up necessary listeners for each speech instance
    utterances.forEach((utterance, index, utterances) => {
      //refresh prams between chunks
      chrome.storage.local.get(["tts"], function (result) {
        const ttsVoice = result.tts.voice;
        const ttsRate = result.tts.rate;
        if (ttsVoice == "Auto select") {
          ttsVoice = null;
        }
        chrome.tts.speak(utterance, {
          enqueue: true, //enqueue makes sure they speak in order
          voiceName: ttsVoice,
          rate: ttsRate,
          onEvent: function (event) {
            console.log(
              "Event " + event.type + " at position " + event.charIndex
            );
            if (event.type == "error") {
              console.log("Error: " + event.errorMessage);
              speechStatus = "notSpeaking";
              chrome.runtime.sendMessage({ tts: "end" }, function (
                response
              ) {});
            }
            if (event.type == "end") {
              console.log(index == utterances.length - 1);
              if (index == utterances.length - 1) {
                speechStatus = "notSpeaking";
                console.log(speechStatus);
                chrome.runtime.sendMessage({ tts: "end" }, function (
                  response
                ) {});
              }
            }
          },
        });
      });
    });
  }
  if (request.contextMenu == "contextMenu-tts") {
    console.log("1");
    function first() {
      code = "test";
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
              "Dyslexia.ml can not detect any highlighted text. Please highlight text to have Dyslexia.ml read it. If you are getting this error and text is highlighted Dyslexia.ml may not be compatible with this website."
            );
            chrome.runtime.sendMessage({ tts: "end" }, function (response) {});
            console.log("2");
            code = 400;
          } else {
            startTTS(selection);
            console.log("2");
            code = 200;
          }
        });
      });
    }
    first();
    console.log(code);
    sendResponse({ code: `200` });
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
    if (speechStatus == "notSpeaking") {
      sendResponse({ speaking: false, paused: false });
    } else if (speechStatus == "speaking") {
      sendResponse({ speaking: true, paused: false });
    } else if ((speechStatus = "pausedSpeaking")) {
      sendResponse({ speaking: false, paused: true });
    }
  }
});
chrome.contextMenus.create({
  id: "contextMenu-stt",
  title: "Voice typing",
  contexts: ["all"],
});
var SpeechRecognition = SpeechRecognition || webkitSpeechRecognition;
var recognition = new SpeechRecognition();
recognition.continuous = true;
recognizing = false;
resultnum = 0;
recognition.addEventListener("error", function (event) {
  alert("Speech recognition error detected: " + event.error);
});
recognition.onend = function () {
  //might not always be in sync
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    chrome.tabs.sendMessage(tabs[0].id, { stt: "end" });
  });
};
recognition.onresult = function (event) {
  var transcript = event.results[resultnum][0].transcript;
  var confidence = event.results[resultnum][0].confidence;
  resultnum = resultnum + 1;
  console.log(confidence);
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    chrome.tabs.sendMessage(tabs[0].id, { transcript: transcript });
  });
};
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log(request);
  if (request.stt == "start") {
    if (recognizing == true) {
      sendResponse({ status: "off" });
      recognition.stop();
      recognizing = false;
    } else {
      resultnum = 0;
      recognizing = true;
      recognition.start();
      sendResponse({ status: "on" });
    }
  }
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
function urlToBase64(url, callback) {
  var xhr = new XMLHttpRequest();
  xhr.onload = function () {
    var reader = new FileReader();
    reader.onloadend = function () {
      callback(reader.result);
    };
    reader.readAsDataURL(xhr.response);
  };
  xhr.open("GET", url);
  xhr.responseType = "blob";
  xhr.send();
}
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.encodeWebToBase64) {
    urlToBase64(request.encodeWebToBase64, (url) => {
      chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
        chrome.tabs.sendMessage(tabs[0].id, { convertedUrl: url });
      });
    });
  }
  return true;
});
chrome.runtime.onInstalled.addListener(function (details) {
  if (details.reason == "install") {
    chrome.tabs.create({
      url: chrome.extension.getURL("welcome.html"),
      active: true,
    });
    chrome.storage.local.set({
      df: { status: false, font: "OpenDyslexicRegular" },
    });
    chrome.storage.local.set({ def: false });
    chrome.storage.local.set({ wh: { status: false, color: "#FFFF00" } });
    chrome.tts.getVoices(function (voices) {
      console.log(voices);
      chrome.storage.local.set({ tts: { voice: "Auto select", rate: 1 } });
      //If Google voice is option on install change to that instead of system auto select
      voices.forEach((voice) => {
        if (voice.voiceName === "Google US English") {
          chrome.storage.local.set({
            tts: { voice: voice.voiceName, rate: 1 },
          });
        }
      });
    });
  }
});
