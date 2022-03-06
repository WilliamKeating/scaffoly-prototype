function userStatus() {
  if (navigator.onLine) {
    chrome.runtime.sendMessage({ user: "refresh" }, (response) => {
      chrome.runtime.sendMessage({ user: "status" }, function (response) {
        console.log("user status");
        console.log(response);
        if (response.user != null) {
          console.log(response.user);
          user = response.user;
          document.getElementById("logIn").style.display = "none";
          document.getElementById("logedIn").style.display = "block";
          document.getElementById("profilepicture").src = user.photoURL;
          document.body.style.background = "#fefefa";
          chrome.runtime.onMessage.addListener(function (
            request,
            sender,
            sendResponse
          ) {
            console.log(request.inSync);
            if (request.inSync == 200) {
              document.body.style.display = "block";
            } else {
              window.location.replace(
                "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/error.html"
              );
            }
          });
          chrome.runtime.sendMessage(
            { status: "inSync" },
            function (response) {}
          );
        } else {
          document.getElementById("logIn").style.display = "block";
          document.getElementById("logedIn").style.display = "none";
        }
      });
    });
  } else {
    window.location.replace(
      "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/error.html"
    );
  }
}
userStatus();
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.loginDone == "done") {
    userStatus();
  }
});
document
  .getElementById("Google-login-btn")
  .addEventListener("click", function () {
    chrome.runtime.sendMessage({ logIn: "logIn" });
  });
document.getElementById("logOutbtn").addEventListener("click", function () {
  chrome.runtime.sendMessage({ logOut: "logOut" });
  window.location.replace("popup.html");
});

// something really weird is happening here. the first time i call wh status is returns nothing but then it works when i call it again but the one after wh status will not work if i do not call it first even though it does nothing. maybe the data base takes too long to respond the first time and then it is warmed up.
chrome.runtime.sendMessage({ wh: "status" }, function (response) {
  whstatus = response.data.wh;
  console.log("whstatus");
  if (whstatus == true) {
    document.getElementById("wh").checked = true;
  }
});
chrome.runtime.sendMessage({ df: "status" }, function (response) {
  dfstatus = response.data.df;
  console.log("dfstatus");
  if (dfstatus == true) {
    document.getElementById("df").checked = true;
  }
});
chrome.runtime.sendMessage({ def: "status" }, function (response) {
  dfstatus = response.data.def;
  console.log("defstatus");
  if (dfstatus == true) {
    document.getElementById("def").checked = true;
  }
});
chrome.runtime.sendMessage({ wh: "status" }, function (response) {
  whstatus = response.data.wh;
  console.log("whstatus");
  if (whstatus == true) {
    document.getElementById("wh").checked = true;
  }
});
// tts_button handles changing the image and functionality of the button for tts from and to play, pause, stop, etc.
function tts_button(element) {
  if (element == "pause_setup") {
    // pause_setup is used when something is playing but the button was pressed and then the window was reopened because the play button press usually triggers the pause button
    document.getElementById("tts_block").innerHTML =
      "<label class='inline ml-3'>Read highlighted text out loud</label> <button class='inline float-right mr-3 button' id='tts'><svg xmlns='http://www.w3.org/2000/svg' version='1.0' width='20' height='20' viewBox='0 0 75 75' > <path d='M39.389,13.769 L22.235,28.606 L6,28.606 L6,47.699 L21.989,47.699 L39.389,62.75 L39.389,13.769z'style='stroke: #111; stroke-width: 5;stroke-linejoin: round;fill: #111; ' /> <path d='M48,27.6a19.5,19.5 0 0 1 0,21.4M55.1,20.5a30,30 0 0 1 0,35.6M61.6,14a38.8,38.8 0 0 1 0,48.6'style=' fill: none; stroke: #111; stroke-width: 5; stroke-linecap: round;  '  /> </svg></button>";
    document.getElementById("tts").outerHTML =
      " <button class='inline float-right mr-3 button' id='tts_cancel'><img src='images/stop.svg' height='20' width='20' /></button> <button class='inline float-right mr-3 button' id='tts_pause'><img src='images/pause.svg' height='20' width='20' /></button>";
    tts_button("tts_pause");
    tts_button("tts_cancel");
  }
  if (element == "resume_setup") {
    // resume_setup is used when something is playing but the button was pressed and then the window was reopened because the pause button press usually triggers the resume button
    document.getElementById("tts_block").innerHTML =
      "<label class='inline ml-3'>Read highlighted text out loud</label> <button class='inline float-right mr-3 button' id='tts'><svg xmlns='http://www.w3.org/2000/svg' version='1.0' width='20' height='20' viewBox='0 0 75 75' > <path d='M39.389,13.769 L22.235,28.606 L6,28.606 L6,47.699 L21.989,47.699 L39.389,62.75 L39.389,13.769z'style='stroke: #111; stroke-width: 5;stroke-linejoin: round;fill: #111; ' /> <path d='M48,27.6a19.5,19.5 0 0 1 0,21.4M55.1,20.5a30,30 0 0 1 0,35.6M61.6,14a38.8,38.8 0 0 1 0,48.6'style=' fill: none; stroke: #111; stroke-width: 5; stroke-linecap: round;  '  /> </svg></button>";
    document.getElementById("tts").outerHTML =
      " <button class='inline float-right mr-3 button' id='tts_cancel'><img src='images/stop.svg' height='20' width='20' /></button> <button class='inline float-right mr-3 button' id='tts_resume'><img src='images/play.svg' height='20' width='20' /></button>";
    tts_button("tts_resume");
    tts_button("tts_cancel");
  }
  if (element == "tts") {
    document.getElementById("tts_block").innerHTML =
      "<label class='inline ml-3'>Read highlighted text out loud</label> <button class='inline float-right mr-3 button' id='tts'><svg xmlns='http://www.w3.org/2000/svg' version='1.0' width='20' height='20' viewBox='0 0 75 75' > <path d='M39.389,13.769 L22.235,28.606 L6,28.606 L6,47.699 L21.989,47.699 L39.389,62.75 L39.389,13.769z'style='stroke: #111; stroke-width: 5;stroke-linejoin: round;fill: #111; ' /> <path d='M48,27.6a19.5,19.5 0 0 1 0,21.4M55.1,20.5a30,30 0 0 1 0,35.6M61.6,14a38.8,38.8 0 0 1 0,48.6'style=' fill: none; stroke: #111; stroke-width: 5; stroke-linecap: round;  '  /> </svg></button>";
    tts = document.getElementById("tts");
    tts.onclick = function () {
      chrome.runtime.sendMessage(
        { contextMenu: "contextMenu-tts" },
        function (response) {
          console.log(response.code);
          if (response.code == "200") {
            document.getElementById("tts").outerHTML =
              " <button class='inline float-right mr-3 button' id='tts_cancel'><img src='images/stop.svg' height='20' width='20' /></button> <button class='inline float-right mr-3 button' id='tts_pause'><img src='images/pause.svg' height='20' width='20' /></button>";
            tts_button("tts_pause");
            tts_button("tts_cancel");
          }
        }
      );
    };
  } else if (element == "tts_pause") {
    tts_pause = document.getElementById("tts_pause");
    tts_pause.onclick = function () {
      chrome.runtime.sendMessage({
        contextMenu: "contextMenu-tts_pause",
      });
      document.getElementById("tts_pause").outerHTML =
        " <button class='inline float-right mr-3 button' id='tts_resume'><img src='images/play.svg' height='20' width='20' /></button>";
      tts_button("tts_resume");
    };
  } else if (element == "tts_resume") {
    tts_resume = document.getElementById("tts_resume");
    tts_resume.onclick = function () {
      chrome.runtime.sendMessage({
        contextMenu: "contextMenu-tts_resume",
      });
      document.getElementById("tts_resume").outerHTML =
        "<button class='inline float-right mr-3 button' id='tts_pause'><img src='images/pause.svg' height='20' width='20' /></button>";
      tts_button("tts_pause");
    };
  } else if (element == "tts_cancel") {
    tts_cancel = document.getElementById("tts_cancel");
    tts_cancel.onclick = function () {
      chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
        var activeTab = tabs[0];
        chrome.runtime.sendMessage({
          contextMenu: "contextMenu-tts_cancel",
        });
      });
      tts_button("tts");
    };
  }
}

// See if tts is running when popup is opened so the correct buttons can be displayed

chrome.runtime.sendMessage(
  { contextMenu: "contextMenu-tts_status" },
  function (result) {
    paused = result.paused;
    speaking = result.speaking;
    console.log("paused: " + paused + " speaking: " + speaking);
    if (speaking == false && paused == false) {
      tts_button("tts");
      console.log("tts");
    }
    if (paused == true) {
      tts_button("resume_setup");
      console.log("resume");
    }
    if (speaking == true && paused == false) {
      tts_button("pause_setup");
      console.log("pause");
    }
  }
);

// resets the buttons when tts ends
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.tts == "end") {
    tts_button("tts");
    window.close();
  }
});

stt = document.getElementById("stt");
stt.onclick = function () {
  chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
    var activeTab = tabs[0];
    chrome.tabs.sendMessage(activeTab.id, {
      contextMenu: "contextMenu-stt",
    });
  });
};

df = document.getElementById("df");
df.onclick = function () {
  console.log(df.checked);
  chrome.runtime.sendMessage({ df: df.checked }, function (response) {
    console.log(response);
  });
  // chrome.tabs.reload();
  // window.close();
};

def = document.getElementById("def");
def.onclick = function () {
  console.log(def.checked);
  chrome.runtime.sendMessage({ def: def.checked }, function (response) {
    console.log(response);
  });
  // setTimeout(function () {
  //   chrome.tabs.reload();
  //   window.close();
  // }, 2000);
};

wh1 = document.getElementById("wh");
wh1.onclick = function () {
  chrome.runtime.sendMessage({ wh: wh1.checked }, function (response) {
    console.log(response);
  });
  // chrome.tabs.reload();
  // window.close();
};
