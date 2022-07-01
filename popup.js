function notSupported(hostName, favicon) {
  const NoSupportFavicon = document.getElementById("noSupportFavicon");
  const NoSupportHostName = document.getElementById("noSupportHostName");
  NoSupportFavicon.onerror = () => {
    NoSupportFavicon.src = "images/error.svg";
  };
  NoSupportFavicon.src = favicon;
  NoSupportHostName.innerText = hostName;
  hideAllElements();
  showElement("WebsiteNotSupported");
}
function handleError(response) {
  pollForErrorResolve();
  const error = response.error;
  if (error === "NotSupported") {
    notSupported(response.hostName, response.favicon);
  } else if (error === "OutOfSync") {
    //outOfSync();
    generalError({ title: "Please reload this page to use Scaffoly" });
  } else {
    generalError(error);
  }
}
function pollForErrorResolve() {
  //Poll so that page can be updated if error is resolved
  const statusPoll = setInterval(() => {
    chrome.runtime.sendMessage({ status: "info" }, (response) => {
      if (response.error == null) {
        //If the error is resolved run the status handler and stop function
        statusInfo();
        clearInterval(statusPoll);
      }
    });
  }, 1500);
}
function generalError(errorInfo) {
  hideAllElements();
  if (errorInfo.icon != undefined) {
    document.getElementById("errorIcon").src = errorInfo.icon;
  }
  if (errorInfo.title != undefined) {
    document.getElementById("errorTitle").innerText = errorInfo.title;
  }
  if (errorInfo.description != undefined) {
    document.getElementById("errorDescription").innerText =
      errorInfo.description;
  }
  showElement("generalError");
}
function logIn() {
  hideAllElements();
  chrome.runtime.onMessage.addListener(function (
    request,
    sender,
    sendResponse
  ) {
    if (request.loginDone === "done") {
      //Dumb hack. makes sure that we don't get out of sync error when we log in. idk why this happens its sending a message to the popup instead of the active tab or something.
      setTimeout(() => {
        document
          .getElementById("Google-login-btn")
          .removeEventListener("click", logInMessage);
        statusInfo();
      }, 500);
    }
  });
  document
    .getElementById("Google-login-btn")
    .addEventListener("click", logInMessage);
  function logInMessage() {
    chrome.runtime.sendMessage({ logIn: "logIn" });
    console.log("logIn");
  }
  showElement("logIn");
}
function loggedIn(user) {
  hideAllElements();
  document.getElementById("profilepicture").src = user.photoURL;
  main();
  showElement("loggedIn");
}
document.getElementById("contactButton").addEventListener("click", () => {
  // chrome.tabs.create({
  //   url: "mailto:support@scaffoly.com",
  //   active: true,
  // });
  // var mail = "mailto:xxx@yyy.com?subject=Subject&body=Body";
  // var newWin = window.open(mail);
  // setTimeout(function () {
  //   newWin.close();
  // }, 100);
});
function statusInfo() {
  chrome.runtime.sendMessage({ status: "info" }, (response) => {
    console.log(response);
    if (response.error) {
      handleError(response);
    } else {
      if (response.user) loggedIn(response.user);
      if (!response.user) logIn();
    }
    return;
  });
}
statusInfo();
function hideAllElements() {
  const children = document.body.children;
  for (let i = 0; i < children.length; i++) {
    if (children[i].tagName === "DIV") {
      children[i].style.display = "none";
    }
  }
}
function showElement(id) {
  document.getElementById(id).style.display = "block";
}
function main() {
  document.getElementById("logOutbtn").addEventListener("click", function () {
    chrome.runtime.sendMessage({ logOut: "logOut" });
    statusInfo();
  });

  chrome.storage.local.get(["df", "wh", "def"], (result) => {
    console.log(result);
    if (result.df.status) {
      document.getElementById("df").checked = true;
    }
    if (result.wh.status) {
      document.getElementById("wh").checked = true;
    }
    if (result.def) {
      document.getElementById("def").checked = true;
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
        chrome.tabs.query({ currentWindow: true, active: true }, function (
          tabs
        ) {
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
  chrome.runtime.onMessage.addListener(function (
    request,
    sender,
    sendResponse
  ) {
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

  //updating a object in storage could go in helper file loaded in multiple scripts
  function updateStorageObject(objectName, property, newVal) {
    chrome.storage.local.get(objectName, (result) => {
      let data = result[objectName];
      data[property] = newVal;
      chrome.storage.local.set({ [objectName]: data });
    });
  }
  const dfBtn = document.getElementById("df");
  df.onclick = function () {
    updateStorageObject("df", "status", dfBtn.checked);
  };

  const def = document.getElementById("def");
  def.onclick = function () {
    console.log(def.checked);
    chrome.storage.local.set({ def: def.checked });
    // chrome.runtime.sendMessage({ def: def.checked }, function (response) {
    //   console.log(response);
    // });
    // setTimeout(function () {
    //   chrome.tabs.reload();
    //   window.close();
    // }, 2000);
  };

  const wh = document.getElementById("wh");
  wh.onclick = function () {
    updateStorageObject("wh", "status", wh.checked);
    // chrome.runtime.sendMessage({ wh: wh.checked }, function (response) {
    //   console.log(response);
    // });
    // chrome.tabs.reload();
    // window.close();
  };
}
