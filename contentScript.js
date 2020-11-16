const charming = require("charming");
body = document.getElementsByTagName("body");
charming(body);
var cssId = "myCss";
if (!document.getElementById(cssId)) {
  var head = document.getElementsByTagName("head")[0];
  var link = document.createElement("link");
  link.id = cssId;
  link.rel = "stylesheet";
  link.type = "text/css";
  link.href = "https://fontlibrary.org/face/opendyslexic";
  link.media = "screen";
  head.appendChild(link);
}
var SpeechRecognition = SpeechRecognition || webkitSpeechRecognition;
var recognition = new SpeechRecognition();
//console.log(document.getElementsByTagName("BODY")[0].style)
chrome.runtime.sendMessage({ df: "status" }, function (response) {
  dfstatus = response.data.df;
  console.log(dfstatus);
  if (dfstatus == true) {
    document.getElementsByTagName("BODY")[0].style.fontFamily =
      "OpenDyslexicRegular";
    document.getElementsByTagName("BODY")[0].style.fontweight = "normal";
    document.getElementsByTagName("BODY")[0].style.fontstyle = "normal";
  }
});

document.onmousemove = function () {
  var x = window.event.clientX;
  var y = window.event.clientY;
  element = document.elementFromPoint(x, y);
  console.log(document.elementFromPoint(x, y));
  if ((element != null) & (element.hidden != true)) {
    oldcolor = document.elementFromPoint(x, y).style.backgroundColor;
    document.elementFromPoint(x, y).textContent.style.backgroundColor =
      "yellow";
    console.log(element.textContent);
  }
};

textboxquery = (function (array, glue) {
  return array.join(glue + ",") + glue;
})(
  [
    "[spellcheck]",
    "[autocomplete]",
    '[contentEditable]:not([contentEditable="false"])',
    'input:not([readonly]):not([type="hidden"]):not([type="radio"]):not([type="button"]):not([type="file"]):not([type="checkbox"]):not([type="image"]):not([type="reset"]):not([type="submit"])',
    "textarea:not([readonly])",
    "form",
  ],
  "" +
    ":not([disabled]):not([hidden])" +
    ':not([spellcheck="true"]):not([autocomplete="on"])' +
    ':not([style*="display:none"]):not([style*="visibility:hidden"]):not([style*="display: none"]):not([style*="visibility: hidden"])' +
    ":not([done-spellcheckautocompleteenabler])"
);
var textboxs = document.querySelectorAll(textboxquery);
textboxsarray = Array.prototype.slice.call(textboxs);
console.log(textboxs);
recognition.onspeechend = function () {
  // when user is done speaking
  recognition.stop();
};

// This runs when the speech recognition service returns result
recognition.onresult = function (event) {
  var transcript = event.results[0][0].transcript;
  var confidence = event.results[0][0].confidence;
  navigator.clipboard.writeText("");
  navigator.clipboard.writeText(` ${transcript}`).then(
    function () {
      document.execCommand("paste");
    },
    function () {
      console.log("clipbard error - try again");
    }
  );
};
window.addEventListener(
  "focus",
  function () {
    console.log("focused: ", document.activeElement);
    if (textboxsarray.includes(document.activeElement) == true) {
      console.log("is text box");
    }
    if (
      document.activeElement.isContentEditable == true ||
      document.activeElement.tagName == "TEXTAREA" ||
      document.activeElement.getAttribute("role") == "textbox"
    ) {
      console.log("is og text");
      textbox = document.activeElement;
    }
  },
  true
);
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.contextMenu == "contextMenu-tts") {
    selection = window.getSelection();
    selection = selection.toString();
    utter = new window.SpeechSynthesisUtterance(`${selection}`);
    window.speechSynthesis.speak(utter);
    sendResponse({ code: `200` });
  }
  if (request.contextMenu == "contextMenu-stt") {
    recognition.start();
    sendResponse({ code: `200` });
  }
});
