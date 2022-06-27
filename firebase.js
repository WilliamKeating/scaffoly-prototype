var config = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: "",
};
// Initialize Firebase
firebase.initializeApp(config);
let provider = new firebase.auth.GoogleAuthProvider();
function checkAuthState() {
  firebase.auth().onAuthStateChanged((user) => {
    console.log(user);
    chrome.runtime.sendMessage({ user: user });
  });
}
firebase
  .auth()
  .setPersistence(firebase.auth.Auth.Persistence.LOCAL)
  .then(() => {})
  .catch((error) => {
    // Handle Errors here.
    var errorCode = error.code;
    var errorMessage = error.message;
    console.log(errorMessage);
  });
function GoogleLogin() {}
function LogoutUser() {
  console.log("Logout Btn Call");
  firebase
    .auth()
    .signOut()
    .then(() => {})
    .catch((e) => {
      console.log(e);
    });
}
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.logIn == "logIn") {
    firebase
      .auth()
      .signInWithPopup(provider)
      .then((res) => {
        console.log(res.user);
        chrome.runtime.sendMessage({ loginDone: "done" });
      })
      .catch((e) => {
        alert(e);
      });
  }
  if (request.logOut == "logOut") {
    LogoutUser();
  }
  if (request.user == "status") {
    console.log("status");
    sendResponse({ user: firebase.auth().currentUser });
  }
  if (request.user == "refresh") {
    refresh();
  }
});
function refreshFirebase() {
  if (firebase.auth().currentUser != null) {
    firebase
      .auth()
      .currentUser.getIdToken(true)
      .then(function (idToken) {
        //sendResponse({ token: idToken });
      })
      .catch(function (error) {
        //sendResponse({ error: error });
      });
  } else {
    //sendResponse({ token: null });
  }
  return true;
}
function statusFirebase() {
  return firebase.auth().currentUser;
}
