var SpeechRecognition = SpeechRecognition || webkitSpeechRecognition;
var recognition = new SpeechRecognition();
recognition.continuous = true;
recognizing = false;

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

/*recognition.onspeechend = function () {
  // when user is done speaking
  recognition.stop();
};*/

recognition.onstart = function () {
  recognizing = true;
  resultnum = 0;
  document.getElementById("stt_button").innerHTML =
    "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphoneActive.svg' height='100' width='100' />";
};

recognition.onend = function () {
  recognizing = false;
  document.getElementById("stt_button").innerHTML =
    "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' />";
};

recognition.onerror = function (event) {
  recognizing = false;
  alert("Speech recognition error detected: " + event.error);
};

// This runs when the speech recognition service returns result
recognition.onresult = function (event) {
  var transcript = event.results[resultnum][0].transcript;
  var confidence = event.results[resultnum][0].confidence;
  resultnum = resultnum + 1;
  console.log(confidence);
  navigator.clipboard.readText().then(function (result) {
    console.log(navigator.clipboard.writeText(""));
    navigator.clipboard.writeText(transcript).then(
      function () {
        console.log(document.activeElement);
        activeElement = document.activeElement;
        if (
          document.activeElement.nodeName == "TEXTAREA" ||
          document.activeElement.nodeName == "INPUT" ||
          document.activeElement.isContentEditable
        ) {
          document.execCommand("paste");
        } else {
          alert("Place cursor in a text field");
        }
      },
      function () {
        console.log("clipbard error - try again");
      }
    );
    navigator.clipboard.writeText(result);
  });
};

function stt_start() {
  if (recognizing == true) {
    recognition.stop();
  } else {
    recognition.start();
  }
}

function stt_ui() {
  if (document.getElementById("stt_button") != null) {
    document.getElementById("stt_button").remove();
  } else {
    var btn = document.createElement("button");
    if (document.getElementById("body") != null) {
      document.getElementById("body").appendChild(btn);
    } else {
      document.body.appendChild(btn);
    }
    btn.type = "button";
    btn.id = "stt_button";
    btn.style.position = "fixed";
    btn.style.width = "100px";
    btn.style.height = "100px";
    btn.style.borderRadius = "50%";
    btn.style.border = "none";
    btn.style.padding = "0px";
    btn.style.lineHeight = "17.5px";
    btn.style.right = "100px";
    btn.style.top = "160px";
    //btn.style.backgroundColor = "#8ee4af";
    btn.innerHTML =
      "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' />";
    document
      .getElementById("stt_button")
      .addEventListener("click", function () {
        stt_start();
      });
  }
}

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
  if (request.contextMenu == "contextMenu-stt") {
    stt_ui();
    sendResponse({ code: `200` });
  }
});
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.TTS == "getSelection") {
    selection1 = window.getSelection();
    selection1 = selection1.toString();
    console.log(selection1);
    sendResponse({ selection: selection1 });
  }
});

// Soulution to messed up formating: use html element that does nothing so that i can add a class to each word. elemnt can not block css styles from parent div. or find a way to have new span inherent css of parent div.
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
  elements = [];
  console.log(whstatus);
  if (whstatus == true) {
    console.log("word higlighting on");
    chrome.runtime.sendMessage({ wh_color: "status" }, function (response) {
      console.log(response);
      wh_color = response.data.wh_color;
      console.log(wh_color);
      var cssId = "whCss";
      if (!document.getElementById(cssId)) {
        var head = document.getElementsByTagName("head")[0];
        var link = document.createElement("link");
        link.id = cssId;
        link.rel = "stylesheet";
        link.type = "text/css";
        link.href =
          "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/contentScript.css";
        link.media = "screen";
        head.appendChild(link);
      }
      var sheet = document.createElement("style");
      sheet.innerHTML = `.wordHighlight:hover {background-color: ${wh_color}; }`;
      document.body.appendChild(sheet);
    });
    /*element = document.querySelector("body");
    console.log(element);
    charming(element, {
      split: function (string) {
        return string.split(/(\w+)/g);
      },
      setClassName: function (index) {
        return `wordHighlight`;
      },
    });*/
    document.addEventListener("mousemove", (e) => {
      x = e.offsetX;
      y = e.offsetY;
      element = document.elementFromPoint(x, y);
      if (element != "") {
        charming(document.elementFromPoint(x, y), {
          split: function (string) {
            return string.split(/(\w+)/g);
          },
          setClassName: function (index) {
            return `wordHighlight`;
          },
        });
      }
    });
    /*console.log(element);
    charming(element, {
      split: function (string) {
        return string.split(/(\w+)/g);
      },
      setClassName: function (index) {
        return `wordHighlight`;
      },
    });*/
  }
});
chrome.runtime.sendMessage({ df: "status" }, function (response) {
  dfstatus = response.data.df;
  console.log(dfstatus);
  if (dfstatus == true) {
    var cssId = "myCss";
    if (!document.getElementById(cssId)) {
      var head = document.getElementsByTagName("head")[0];
      var link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.type = "text/css";
      link.href =
        "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/OpenDyslexic/OpenDyslexic.css";
      link.media = "screen";
      head.appendChild(link);
    }
    var sheet = document.createElement("style");
    chrome.runtime.sendMessage({ df_font: "status" }, function (response) {
      console.log(response);
      df_font = response.data.df_font;
      sheet.innerHTML = `html *{font-family: ${df_font} !important;}`;
      document.body.appendChild(sheet);
    });
  }
});
chrome.runtime.sendMessage({ def: "status" }, function (response) {
  defStatus = response.data.def;
  console.log(defStatus);
  if (defStatus == "true") {
    document.body.addEventListener("dblclick", function (e) {
      selection = window.getSelection().toString();
      console.log(selection);
      if (selection != "") {
        alert(selection.getRangeAt(0));
      }
    });
  }
});
