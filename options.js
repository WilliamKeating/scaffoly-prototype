/*let page = document.getElementById('buttonDiv');
const kButtonColors = ['#3aa757', '#e8453c', '#f9bb2d', '#4688f1'];
function constructOptions(kButtonColors) {
  for (let item of kButtonColors) {
    let button = document.createElement('button');
    button.style.backgroundColor = item;
    button.addEventListener('click', function() {
      chrome.storage.sync.set({color: item}, function() {
        console.log('color is ' + item);
      })
    });
    page.appendChild(button);
  }
}
constructOptions(kButtonColors);*/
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
window.onbeforeunload = function () {
  value = document.getElementById("wh-color-input").value;
  chrome.storage.sync.set({ wh_color: value }, function (result) {
    console.log(result);
    chrome.tabs.reload();
  });
  df_value = document.getElementById("df-font-input").value;
  chrome.storage.sync.set({ df_font: df_value }, function (result) {
    console.log(result);
    chrome.tabs.reload();
  });
};
