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
var db = firebase.firestore();
/**
 * initApp handles setting up the Firebase context and registering
 * callbacks for the auth status.
 *
 * The core initialization is in firebase.App - this is the glue class
 * which stores configuration. We provide an app name here to allow
 * distinguishing multiple app instances.
 *
 * This method also registers a listener with firebase.auth().onAuthStateChanged.
 * This listener is called when the user is signed in or out, and that
 * is where we update the UI.
 *
 * When signed in, we also authenticate to the Firebase Realtime Database.
 */
function initApp() {
  // Listen for auth state changes.
  firebase.auth().onAuthStateChanged(function (user) {
    if (user) {
      document.getElementById("profilepicture").style.display = "none"; // Have this predone in html not javascript
      // User is signed in.
      var displayName = user.displayName;
      var email = user.email;
      var emailVerified = user.emailVerified;
      var photoURL = user.photoURL;
      var isAnonymous = user.isAnonymous;
      var uid = user.uid;
      var providerData = user.providerData;
      document.getElementById("profilepicture").src = photoURL;
      document.getElementById("profilepicture").style.display = "inline";
      firebase.analytics().logEvent("User signed in");
      document.getElementById("quickstart-button").textContent = "Sign out";
      document.getElementById("quickstart-sign-in-status").textContent =
        "Signed in";
      document.getElementById(
        "quickstart-account-details"
      ).textContent = JSON.stringify(user, null, "  ");
    } else {
      chrome.identity.getAuthToken({ interactive: true }, function (token) {
        var credential = firebase.auth.GoogleAuthProvider.credential(
          null,
          token
        );
        firebase.auth().signInWithCredential(credential);
      });
      document.getElementById("profilepicture").style.display = "none";
      document.getElementById("main").innerHTML = "<h1>Plese sign in</h1>";
      document.getElementById("quickstart-button").textContent =
        "Sign-in with Google";
      document.getElementById("quickstart-sign-in-status").textContent =
        "Signed out";
      document.getElementById("quickstart-account-details").textContent =
        "null";
    }
    document.getElementById("quickstart-button").disabled = false;
  });

  //document
  // .getElementById("quickstart-button")
  // .addEventListener("click", startSignIn, false);
}

/**
 * Start the auth flow and authorizes to Firebase.
 * @param{boolean} interactive True if the OAuth flow should request with an interactive mode.
 */
function startAuth(interactive) {
  // Request an OAuth token from the Chrome Identity API.
  chrome.identity.getAuthToken({ interactive: !!interactive }, function (
    token
  ) {
    if (chrome.runtime.lastError && !interactive) {
      console.log("It was not possible to get a token programmatically.");
    } else if (chrome.runtime.lastError) {
      console.error(chrome.runtime.lastError);
    } else if (token) {
      // Authorize Firebase with the OAuth Access Token.
      var credential = firebase.auth.GoogleAuthProvider.credential(null, token);
      firebase
        .auth()
        .signInWithCredential(credential)
        .catch(function (error) {
          // The OAuth token might have been invalidated. Lets' remove it from cache.
          if (error.code === "auth/invalid-credential") {
            chrome.identity.removeCachedAuthToken(
              { token: token },
              function () {
                startAuth(interactive);
              }
            );
          }
        });
    } else {
      console.error("The OAuth Token was null");
    }
  });
}

/**
 * Starts the sign-in process.
 */
function startSignIn() {
  document.getElementById("quickstart-button").disabled = true;
  if (firebase.auth().currentUser) {
    firebase.auth().signOut();
  } else {
    startAuth(true);
  }
}

window.onload = function () {
  initApp();
};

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
      chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
        var activeTab = tabs[0];
        chrome.tabs.sendMessage(activeTab.id, {
          contextMenu: "contextMenu-tts",
        });
      });
      document.getElementById("tts").outerHTML =
        " <button class='inline float-right mr-3 button' id='tts_cancel'><img src='images/stop.svg' height='20' width='20' /></button> <button class='inline float-right mr-3 button' id='tts_pause'><img src='images/pause.svg' height='20' width='20' /></button>";
      tts_button("tts_pause");
      tts_button("tts_cancel");
    };
  } else if (element == "tts_pause") {
    tts_pause = document.getElementById("tts_pause");
    tts_pause.onclick = function () {
      chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
        var activeTab = tabs[0];
        chrome.tabs.sendMessage(activeTab.id, {
          contextMenu: "contextMenu-tts_pause",
        });
      });
      document.getElementById("tts_pause").outerHTML =
        " <button class='inline float-right mr-3 button' id='tts_resume'><img src='images/play.svg' height='20' width='20' /></button>";
      tts_button("tts_resume");
    };
  } else if (element == "tts_resume") {
    tts_resume = document.getElementById("tts_resume");
    tts_resume.onclick = function () {
      chrome.tabs.query({ currentWindow: true, active: true }, function (tabs) {
        var activeTab = tabs[0];
        chrome.tabs.sendMessage(activeTab.id, {
          contextMenu: "contextMenu-tts_resume",
        });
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
        chrome.tabs.sendMessage(activeTab.id, {
          contextMenu: "contextMenu-tts_cancel",
        });
      });
      tts_button("tts");
    };
  }
}

// See if tts is running when popup is opened so the correct buttons can be displayed
chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
  chrome.tabs.sendMessage(
    tabs[0].id,
    { contextMenu: "contextMenu-tts_status" },
    function (result) {
      paused = result.paused;
      pending = result.pending;
      speaking = result.speaking;
      if (speaking == false && pending == false && paused == false) {
        tts_button("tts");
      }
      if (paused == true) {
        tts_button("resume_setup");
      }
      if ((speaking == true && paused == false) || pending == true) {
        tts_button("pause_setup");
      }
    }
  );
});

// resets the buttons when tts ends
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.tts == "end") {
    tts_button("tts");
    return true;
  }
});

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
