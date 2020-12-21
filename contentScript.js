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
      // User is signed in.
      var displayName = user.displayName;
      var email = user.email;
      var emailVerified = user.emailVerified;
      var photoURL = user.photoURL;
      var isAnonymous = user.isAnonymous;
      var uid = user.uid;
      var providerData = user.providerData;
      document.getElementById("quickstart-button").textContent = "Sign out";
      document.getElementById("quickstart-sign-in-status").textContent =
        "Signed in";
      document.getElementById(
        "quickstart-account-details"
      ).textContent = JSON.stringify(user, null, "  ");
    } else {
      // Let's try to get a Google auth token programmatically.
      document.getElementById("quickstart-button").textContent =
        "Sign-in with Google";
      document.getElementById("quickstart-sign-in-status").textContent =
        "Signed out";
      document.getElementById("quickstart-account-details").textContent =
        "null";
    }
    document.getElementById("quickstart-button").disabled = false;
  });

  document
    .getElementById("quickstart-button")
    .addEventListener("click", startSignIn, false);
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

/*tboxquery = (function (array, glue) {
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
*/
//var textboxs = document.querySelectorAll(textboxquery);
//textboxsarray = Array.prototype.slice.call(textboxs);
//console.log(textboxs);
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
/*window.addEventListener(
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
*/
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

charming = function (
  element,
  {
    tagName = "span",
    split,
    setClassName = function (index) {
      return "char" + index;
    },
  } = {}
) {
  element.normalize();
  let index = 1;
  function inject(element) {
    const parentNode = element.parentNode;
    const nodeValue = element.nodeValue;
    const array = split ? split(nodeValue) : nodeValue.split("");
    array.forEach(function (string) {
      const node = document.createElement(tagName);
      const className = setClassName(index++, string);
      if (className) {
        node.className = className;
      }
      node.appendChild(document.createTextNode(string));
      node.setAttribute("aria-hidden", "true");
      parentNode.insertBefore(node, element);
    });
    if (nodeValue.trim() !== "") {
      parentNode.setAttribute("aria-label", nodeValue);
    }
    parentNode.removeChild(element);
  }
  (function traverse(element) {
    // `element` is itself a text node
    if (element.nodeType === 3) {
      return inject(element);
    }
    // `element` has a single child text node
    const childNodes = Array.prototype.slice.call(element.childNodes); // static array of nodes
    const length = childNodes.length;
    if (length === 1 && childNodes[0].nodeType === 3) {
      return inject(childNodes[0]);
    }
    // `element` has more than one child node
    childNodes.forEach(function (childNode) {
      traverse(childNode);
    });
  })(element);
};
chrome.runtime.sendMessage({ wh: "status" }, function (response) {
  whstatus = response.data.wh;
  console.log(whstatus);
  if (whstatus == true) {
    console.log("word higlighting on");
    element = document.querySelector("body");
    charming(element, {
      split: function (string) {
        return string.split(/(\s+)/);
      },
      setClassName: function (index) {
        return `wordHighlight`;
      },
    });
  }
});
