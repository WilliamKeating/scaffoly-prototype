chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log(request.inSync);
  if (request.inSync == 200) {
    window.location.replace(
      "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/popup.html"
    );
  } else {
    setTimeout(() => {
      chrome.runtime.sendMessage({ status: "inSync" });
    }, 100);
  }
});
chrome.runtime.sendMessage({ status: "inSync" });
