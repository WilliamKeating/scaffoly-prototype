function userStatus() {
  chrome.runtime.sendMessage({ user: "status" }, function (response) {
    console.log("user status");
    console.log(response);
    if (response.user != null) {
      console.log(response.user);
      user = response.user;
      document.getElementById("profilepicture").src = user.photoURL;
    } else {
      window.location.replace(
        "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/popup.html"
      );
    }
  });
}
userStatus();
document.body.style.background = "#fefefa";
chrome.storage.local.get(["wh", "df"], function (result) {
  document.getElementById("wh-color-input").value = result.wh.color;
  document.getElementById("df-font-input").value = result.df.font;
});
chrome.tts.getVoices(function (voices) {
  for (var i = 0; i < voices.length; i++) {
    console.log("Voice " + i + ":");
    console.log("  name: " + voices[i].voiceName);
    console.log("  lang: " + voices[i].lang);
    console.log("  extension id: " + voices[i].extensionId);
    console.log("  event types: " + voices[i].eventTypes);
    option = document.createElement("option");
    option.value = option.text = voices[i].voiceName;
    document.getElementById("tts-voice-input").add(option);
  }
});
chrome.storage.local.get(["tts"], function (result) {
  console.log(document.getElementById("tts-voice-input").value);
  document.getElementById("tts-voice-input").value = result.tts.voice;
  document.getElementById("tts-speed-slider").value = result.tts.speed;
  console.log(result);
});
function updateStorageObject(objectName, property, newVal) {
  chrome.storage.local.get(objectName, (result) => {
    let data = result[objectName];
    data[property] = newVal;
    chrome.storage.local.set({ [objectName]: data });
  });
}
document.getElementById("wh-color-input").addEventListener("change", () => {
  updateStorageObject(
    "wh",
    "color",
    document.getElementById("wh-color-input").value
  );
});

document.getElementById("df-font-input").addEventListener("change", () => {
  updateStorageObject(
    "df",
    "font",
    document.getElementById("df-font-input").value
  );
});
document.getElementById("tts-voice-input").addEventListener("change", () => {
  const ttsNewVoiceValue = document.getElementById("tts-voice-input").value;
  updateStorageObject("tts", "voice", ttsNewVoiceValue);
});
document.getElementById("tts-speed-slider").addEventListener("change", () => {
  const ttsNewSpeedValue = parseInt(
    document.getElementById("tts-speed-slider").value
  );
  updateStorageObject("tts", "speed", ttsNewSpeedValue);
});
