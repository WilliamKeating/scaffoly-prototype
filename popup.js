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
      document.getElementById("profilepicture").style.display = "none";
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
  chrome.identity.getAuthToken(
    { interactive: !!interactive },
    function (token) {
      if (chrome.runtime.lastError && !interactive) {
        console.log("It was not possible to get a token programmatically.");
      } else if (chrome.runtime.lastError) {
        console.error(chrome.runtime.lastError);
      } else if (token) {
        // Authorize Firebase with the OAuth Access Token.
        var credential = firebase.auth.GoogleAuthProvider.credential(
          null,
          token
        );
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
    }
  );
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
