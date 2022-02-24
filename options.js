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
chrome.storage.sync.get(["wh_color"], function (result) {
  console.log(document.getElementById("wh-color-input").value);
  document.getElementById("wh-color-input").value = result.wh_color;
  console.log(result);
});
chrome.storage.sync.get(["df_font"], function (result) {
  console.log(document.getElementById("df-font-input").value);
  document.getElementById("df-font-input").value = result.df_font;
  console.log(result);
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
chrome.storage.sync.get(["tts_voice"], function (result) {
  console.log(document.getElementById("tts-voice-input").value);
  document.getElementById("tts-voice-input").value = result.tts_voice;
  console.log(result);
});
document.getElementById("wh-color-input").addEventListener("change", () => {
  wh_value = document.getElementById("wh-color-input").value;
  chrome.storage.sync.set({ wh_color: wh_value }, function (result) {
    console.log(result);
    chrome.tabs.reload();
  });
});

document.getElementById("df-font-input").addEventListener("change", () => {
  df_value = document.getElementById("df-font-input").value;
  chrome.storage.sync.set({ df_font: df_value }, function (result) {
    console.log(result);
    chrome.tabs.reload();
  });
});
document.getElementById("tts-voice-input").addEventListener("change", () => {
  tts_voice_value = document.getElementById("tts-voice-input").value;
  chrome.storage.sync.set({ tts_voice: tts_voice_value }, function (result) {
    console.log(result);
    chrome.tabs.reload();
  });
});
