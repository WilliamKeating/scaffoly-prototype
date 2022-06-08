chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  //STT listeners
  if (request.stt == "enable") {
    sttEnable();
    sendResponse({ code: `200` });
  } else if (request.stt == "disable") {
    sttDisable();
  }
});
function sttStart() {
  recognition.start();
}
var SpeechRecognition = SpeechRecognition || webkitSpeechRecognition;
var recognition = new SpeechRecognition();
recognition.continuous = true;
recognizing = false;
let resultNum = 0;
recognition.addEventListener("error", function (event) {
  alert("Speech recognition error detected: " + event.error);
});
recognition.onend = function () {};
recognition.onresult = function (event) {
  var transcript = event.results[resultNum][0].transcript;
  var confidence = event.results[resultNum][0].confidence;
  resultNum = resultNum + 1;
  console.log(confidence);
  insertTextIntoTextBox(transcript);
};
function Microphone() {
    start() {

    }
}