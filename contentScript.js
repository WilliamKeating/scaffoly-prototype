chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.status == "inSync") {
    sendResponse({ code: 200 });
  }
});
function stt_start() {
  chrome.runtime.sendMessage({ stt: "start" }, function (response) {
    if (response.status == "on") {
      recognition_start();
    } else if (response.status == "off") {
      recognition_end();
    }
  });
}
function recognition_start() {
  document.getElementById("stt_button").innerHTML =
    "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphoneActive.svg' height='100' width='100' style='z-index: 2147483642;' />";
}
function recognition_end() {
  document.getElementById("stt_button").innerHTML =
    "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' style='z-index: 2147483642;' />";
}
function recognition_error(error) {
  alert("Speech recognition error detected: " + error);
}
function stt_ui() {
  if (document.getElementById("stt_button") != null) {
    document.getElementById("stt_button").remove();
    document.getElementById("sttClose_button").remove();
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
      "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' style='z-index: 2147483642;' />";
    document
      .getElementById("stt_button")
      .addEventListener("click", function () {
        stt_start();
      });
    var btn = document.createElement("button");
    if (document.getElementById("body") != null) {
      document.getElementById("body").appendChild(btn);
    } else {
      document.body.appendChild(btn);
    }
    btn.type = "button";
    btn.id = "sttClose_button";
    btn.style.position = "fixed";
    btn.style.width = "20px";
    btn.style.height = "20px";
    btn.style.borderRadius = "50%";
    btn.style.border = "none";
    btn.style.padding = "0px";
    btn.style.lineHeight = "17.5px";
    btn.style.right = "100px";
    btn.style.top = "160px";
    //btn.style.backgroundColor = "#8ee4af";
    btn.innerHTML =
      "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/closeButton.svg' height='20' width='20' />";
    document
      .getElementById("sttClose_button")
      .addEventListener("click", function () {
        stt_ui();
      });
  }
}
//Workaround to read and write text without permission uses execCommand which is deprecated
function clipboardReadText() {
  // Create hidden input with text
  const el = document.createElement("textarea");
  el.value = "before paste";
  document.body.append(el);

  // Paste from clipboard into input
  el.select();
  const success = document.execCommand("paste");

  // The contents of the clipboard
  const text = el.value;
  el.remove();
  return text;
}
function clipboardWriteText(text) {
  // Create hidden input with text
  const el = document.createElement("textarea");
  el.value = text;
  document.body.append(el);

  // Select the text and copy to clipboard
  el.select();
  const success = document.execCommand("copy");
  el.remove();
  return text;
}
function insertTextIntoTextBox(text) {
  const oldActiveElement = document.activeElement;
  const oldClipboard = clipboardReadText();
  clipboardWriteText(text);
  //read/write text function unfocus text box so I refocus
  oldActiveElement.focus();
  if (
    document.activeElement.nodeName == "TEXTAREA" ||
    document.activeElement.nodeName == "INPUT" ||
    document.activeElement.isContentEditable
  ) {
    document.execCommand("paste");
  } else {
    alert("Place cursor in a text field");
  }
  clipboardWriteText(oldClipboard);
  //read/write text function unfocus text box so I refocus
  oldActiveElement.focus();
}
chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  //STT listeners
  if (request.transcript) {
    insertTextIntoTextBox(request.transcript);
  } else if (request.contextMenu == "contextMenu-stt") {
    stt_ui();
    sendResponse({ code: `200` });
  } else if (request.stt == "end") {
    recognition_end();
  }
  //TTS Get selection listener
  else if (request.TTS == "getSelection") {
    let selection1 = window.getSelection();
    selection1 = selection1.toString();
    console.log(selection1);
    sendResponse({ selection: selection1 });
  }
});
chrome.runtime.sendMessage({ wh: "status" }, function (response) {
  const whstatus = response.data.wh;
  elements = [];
  console.log(whstatus);
  if (whstatus == true) {
    console.log("word highlighting on");
    chrome.runtime.sendMessage({ wh_color: "status" }, function (response) {
      //save color of word highlighter
      wh_color = response.data.wh_color;
      // We need the body in order to get this started
      const rootNode = document.body;

      // This element becomes our highlight over a word
      let highlight = document.createElement("div");
      // Color and transparent
      highlight.style.background = `${wh_color}`;
      highlight.style.opacity = "0.5";
      /// This method returns the position of the word in screen coordinates, so we need this
      //highlight.style.position = "fixed";

      // We can use absolute for if we add window.scrollX/Y to it
      highlight.style.position = "absolute";

      // Allows clicks to go through the div
      highlight.style.pointerEvents = "none"; // OH NO MY IE 10 SUPPORT.
      // If important, do this https://web.archive.org/web/20160401052004/www.vinylfox.com/forwarding-mouse-events-through-layers/

      // Make sure the highlight is in the tree
      rootNode.append(highlight);

      // Track + Cache mouse position
      mousePosition = [0, 0];

      // Update Mouse Position
      rootNode.addEventListener("mousemove", (event) => {
        mousePosition = [event.clientX, event.clientY];
      });

      // Helper to turn hex values into css rgba
      function hexToRGBA(hex, opacity) {
        if (hex.length !== 6) {
          return null;
        }
        let rgba =
          "rgba(" +
          parseInt("0x" + hex.slice(0, 2)) +
          "," +
          parseInt("0x" + hex.slice(2, 4)) +
          "," +
          parseInt("0x" + hex.slice(4, 6)) +
          "," +
          opacity;
        return rgba;
      }

      // Helper function to determine if a point is in a rect
      function inRect(e, rect) {
        return (
          rect.x < e.clientX &&
          rect.x + rect.width > e.clientX &&
          rect.y < e.clientY &&
          rect.y + rect.height > e.clientY
        );
      }

      // Regenerates the highlight
      // Returns true on success and false on fail
      function regenHighlights(e, element) {
        // We will be using the Range API
        let range = document.createRange();

        // We get all the nodes inside of the tag
        // Inside a node, like a p tag, there are text nodes. The range API
        // only accepts textNodes for when we need to get word's xy
        let textNodes = Array.from(element.childNodes)
          // Only take TextNodes
          .filter((child) => {
            return child.nodeType === child.TEXT_NODE;
          })
          .filter((node) => {
            range.selectNode(node);
            // Verify that the cursor is inside the node
            let rects = range.getClientRects();
            for (let i = 0; i < rects.length; i++) {
              if (inRect(e, rects[i])) {
                return true;
              }
            }
            return false;
          });

        if (textNodes.length === 0) {
          return false;
        }

        // I see no reason for confilicting nodes here
        const node = textNodes[0];

        // Split the words and place them in an array with the form
        // [[String, IndexInString]...]
        // Note: This counts spaces
        let ctr = 0;
        const words = node.textContent.split(/(\s+)/g).map((word) => {
          ctr += word.length;
          return [word, ctr - word.length];
        });

        // Setup for binary search
        let index = parseInt(words.length / 2);
        let upperBound = words.length - 1;
        let lowerBound = 0;

        // Perform Binary search for the word under the mouse
        ctr = 0;
        // Better stop cases do work, but this is fine
        while (ctr < 100) {
          // [1] is the start position of the word in the string
          range.setStart(node, words[index][1]);
          // Add the word's length to get the end positon
          range.setEnd(node, words[index][1] + words[index][0].length);

          // This method returns the rectangle around the word. Except it returns a list.
          // It could cause future issues if we onlt take the first one, but I see no reason
          // for it to return multiple for a word
          const rect = range.getClientRects()[0];
          // Check if we over shot
          if (
            (rect.y + rect.height < e.clientY ||
              rect.x + rect.width < e.clientX) &&
            !(rect.y > e.clientY)
          ) {
            lowerBound = index + 1;
            index = parseInt((lowerBound + upperBound) / 2);
          } else if (rect.y > e.clientY || rect.x > e.clientX) {
            // Undershot
            upperBound = index;
            index = parseInt((lowerBound + upperBound) / 2);
          } else {
            // Otherwise we are perfect
            // Not a good practice to add ints and string, but it works here

            // If you are using React this will go in the return statement's
            // style tag
            highlight.style.top = rect.y + window.scrollY + "px";
            highlight.style.left = rect.x + window.scrollX + "px";
            highlight.style.width = rect.width + "px";
            highlight.style.height = rect.height + "px";
            break;
          }

          // Advance the counter
          ctr++;
        }

        // More expressive to write it this way
        // Instead of return ctr != 100
        if (ctr == 100) {
          return false;
        }
        return true;
      }

      // We use this to throtle the update speed
      window.setInterval(() => {
        // Get all the elements from under the cursor
        const elements = document.elementsFromPoint(
          mousePosition[0],
          mousePosition[1]
        );
        var i;
        for (i = 0; i < elements.length; i++) {
          // Finally generate highlights
          if (
            regenHighlights(
              { clientX: mousePosition[0], clientY: mousePosition[1] },
              elements[i]
            )
          ) {
            // Break on the first one that works
            break;
          }
        }
        if (i === elements.length) {
          highlight.style.width = "0";
        }
      }, 1000 / 30);
    });
  }
});
function insertCSSFile(id, link) {
  const cssId = id;
  const href = link;
  if (!document.getElementById(cssId)) {
    let head = document.getElementsByTagName("head")[0];
    let link = document.createElement("link");
    link.id = cssId;
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = href;
    link.media = "screen";
    head.appendChild(link);
  }
}
function insertStyleSheet(id, content) {
  let sheet = document.createElement("style");
  sheet.id = id;
  sheet.innerHTML = content;
  document.body.appendChild(sheet);
}
function removeElement(id) {
  document.getElementById(id).remove();
}
chrome.runtime.sendMessage({ df: "status" }, function (response) {
  const dfStatus = response.data.df;
  console.log(dfStatus);
  if (dfStatus == true) {
    insertCSSFile(
      "ScaffolyExtensionCustomFont",
      "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/Fonts/OpenDyslexic/OpenDyslexic.css"
    );
    chrome.runtime.sendMessage({ df_font: "status" }, function (response) {
      const dfFont = response.data.df_font;
      insertStyleSheet(
        "ScaffolyExtensionCustomFontStyle",
        `html *{font-family: ${dfFont} !important;}`
      );
      //opendyslexic method below. Works on less sites but does not break things
      /*
        let style = document.createElement('link');
        style.rel = 'stylesheet';
        style.type = 'text/css';
        style.setAttribute('id', 'opendyslexic');
  
        style.href = chrome.extension.getURL(
          `styles/core/${defaultFont.toLowerCase()}.css`
        );
  
        document.head.appendChild(style);
        */
    });
  }
});
chrome.runtime.sendMessage({ def: "status" }, function (response) {
  defStatus = response.data.def;
  console.log(defStatus);
  if (defStatus == true) {
    console.log("here");
    document.body.addEventListener("dblclick", function (e) {
      selection = window.getSelection();
      console.log(selection);
      if (selection != "") {
        if (document.getElementById("Scaffoly-Defcard")) {
          document.getElementById("Scaffoly-Defcard").remove();
        }
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${selection}`)
          .then((response) => {
            return response.json();
          })
          .then((definition) => {
            console.log(definition);
            fetch(chrome.runtime.getURL("/definitionCard.html"))
              .then((r) => r.text())
              .then((html) => {
                document.body.insertAdjacentHTML("afterend", html);
                var card = document.getElementById("Scaffoly-Defcard");
                oRange = selection.getRangeAt(0);
                oRect = oRange.getBoundingClientRect();
                console.log(oRect);
                card.style.position = "fixed";
                card.style.top = oRect.y + 20 + "px";
                card.width = "100%";
                card.height = "100%";
                card.style.zIndex = "2147483642";
                card.style.left = oRect.x + "px";
                function removeDef() {
                  document.getElementById("Scaffoly-Defcard").remove();
                  document.body.removeEventListener("click", removeDef);
                  window.removeEventListener("scroll", removeDef);
                  window.removeEventListener("resize", removeDef);
                }
                document.body.addEventListener("click", removeDef);
                window.addEventListener("scroll", removeDef);
                window.addEventListener("resize", removeDef);
                if (definition.title == "No Definitions Found") {
                  document.getElementById(
                    "Scaffoly-Defcard"
                  ).innerHTML = `<div id="Scaffoly-Defcard-footer" class="Tpadding-10">
                    <div id="Scaffoly-Defcard-footer-source" class="font-11 inline "> No definitions found.</div>
                    <div
                      id="Scaffoly-Defcard-footer-logo"
                      width="20.4505 px"
                      height="20.4773 px"
                      class="inline"
                    >
                      <img
                        src="chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/Def-logo.svg"
                        width="20.4505 px"
                        height="20.4773 px"
                      />
                    </div>
                    </div>`;
                  document.getElementById("Scaffoly-Defcard").style.width =
                    "auto";
                } else {
                  definition[0].meanings.forEach((item, index) => {
                    definition[0].meanings[index].definitions.forEach(
                      (item1, index1) => {
                        if (
                          definition[0].meanings[index].definitions[index1]
                            .example == undefined
                        ) {
                          definition[0].meanings[index].definitions[
                            index1
                          ].example =
                            "There is no example sentence for this definition";
                        }
                      }
                    );
                  });
                  //Alerts when csp stops audio. Can fix in the future via data urls generated by background page (https://medium.com/kifi-engineering/dont-let-a-content-security-policy-your-extension-s-images-e062d6b88eac)
                  //replace audio error even listener with csp test
                  function loadCspCheck(cb) {
                    var CSP_CHECK_URL =
                      "https://api.dictionaryapi.dev/media/pronunciations/en/egg-us.mp3";
                    var cspCheckImage = new Audio();
                    cspCheckImage.addEventListener(
                      "canplaythrough",
                      cb.bind(null, false)
                    );
                    cspCheckImage.addEventListener(
                      "error",
                      cb.bind(null, true)
                    );
                    cspCheckImage.src = CSP_CHECK_URL;
                  }
                  function selectAudioLink() {
                    if (definition[0].phonetics.length > 0) {
                      if (
                        definition[0].phonetics.length > 1 &&
                        definition[0].phonetics[1].audio != ""
                      ) {
                        return definition[0].phonetics[1].audio;
                      } else {
                        return definition[0].phonetics[0].audio;
                      }
                    } else {
                      return "";
                    }
                  }
                  loadCspCheck((csp) => {
                    audio = selectAudioLink();
                    if (csp) {
                      // If csp blocks defCard audio send to background to encode in data link base 64
                      chrome.runtime.onMessage.addListener(function (
                        request,
                        sender,
                        sendResponse
                      ) {
                        if (request.convertedUrl) {
                          //replace the link with the base 64 data link from background
                          document.getElementById("defAudio").src =
                            request.convertedUrl;
                        }
                      });
                      chrome.runtime.sendMessage({
                        encodeWebToBase64: audio,
                      });
                    } else {
                      document.getElementById("defAudio").src = audio;
                    }
                  });
                  document.getElementById("defButton").onclick = () => {
                    document
                      .getElementById("defAudio")
                      .play()
                      .catch((error) => {
                        console.log({
                          userMessage:
                            "Definition audio may be temporarily inaccessible or is not yet supported on this website",
                          error: error,
                        });
                        alert(
                          "Definition audio may be temporarily inaccessible or is not yet supported on this website"
                        );
                      });
                  };
                  document.getElementById("Scaffoly-Defcard-word").innerText =
                    definition[0].word;
                  document.getElementById("Scaffoly-Defcard-word").href =
                    definition[0].sourceUrls[0];
                  document.getElementById(
                    "Scaffoly-Defcard-pronunciation"
                  ).innerText = definition[0].phonetic;
                  if (definition[0].meanings.length > 1) {
                    if (definition[0].meanings[0].definitions.length >= 3) {
                      // If there are multiple parts of speech but one part of speech has at least 3 definitions (Means you have 3 definitions for one part of speech)
                      document.getElementById(
                        "Scaffoly-Defcard-Definition"
                      ).innerHTML += `<div id='Scaffoly-Defcard-partOfSpeech' class='font-11 Tpadding-10 gray'> ${definition[0].meanings[0].partOfSpeech} </div>`;
                      i = 0;
                      while (i < 3) {
                        document.getElementById(
                          "Scaffoly-Defcard-Definition"
                        ).innerHTML += `<div class="Scaffoly-Defcard-Def Tpadding-10 Lpadding-15">
                          <div>
                            <div class="Scaffoly-Defcard-Def-num font-11 inline">${
                              i + 1
                            }.</div>
                            <div class="Scaffoly-Defcard-Def-Def font-11 inline">
                            ${
                              definition[0].meanings[0].definitions[i]
                                .definition
                            }
                            </div>
                          </div>
                          <div class="Scaffoly-Defcard-Def-exsample font-11 gray Tpadding-1">
                          "${definition[0].meanings[0].definitions[i].example}"
                          </div>
                        </div>`;
                        i++;
                      }
                    } else {
                      // If there are multiple parts of speech but one part of speech does not have more than 3 definitions (means that you have defionions for two parts of spech)
                      i = 0;
                      while (i < 2) {
                        document.getElementById(
                          "Scaffoly-Defcard-Definition"
                        ).innerHTML += `<div id='Scaffoly-Defcard-partOfSpeech' class='font-11 Tpadding-10 gray'> ${definition[0].meanings[i].partOfSpeech} </div>`;
                        document.getElementById(
                          "Scaffoly-Defcard-Definition"
                        ).innerHTML += `<div class="Scaffoly-Defcard-Def Tpadding-10 Lpadding-15">
                        <div>
                          <div class="Scaffoly-Defcard-Def-num font-11 inline">${
                            i + 1
                          }.</div>
                          <div class="Scaffoly-Defcard-Def-Def font-11 inline">
                          ${definition[0].meanings[i].definitions[0].definition}
                          </div>
                        </div>
                        <div class="Scaffoly-Defcard-Def-exsample font-11 gray Tpadding-1">
                        "${definition[0].meanings[i].definitions[0].example}"
                        </div>
                      </div>`;
                        i++;
                      }
                    }
                  } else {
                    // If there is only one part of speech (means that you will only have definitions for one part of spech[up to 3 definitions])
                    document.getElementById(
                      "Scaffoly-Defcard-Definition"
                    ).innerHTML += `<div id='Scaffoly-Defcard-partOfSpeech' class='font-11 Tpadding-10 gray'> ${definition[0].meanings[0].partOfSpeech} </div>`;
                    i = 0;
                    while (i < 3) {
                      document.getElementById(
                        "Scaffoly-Defcard-Definition"
                      ).innerHTML += `<div class="Scaffoly-Defcard-Def Tpadding-10 Lpadding-15">
                        <div>
                          <div class="Scaffoly-Defcard-Def-num font-11 inline">${
                            i + 1
                          }.</div>
                          <div class="Scaffoly-Defcard-Def-Def font-11 inline">
                          ${definition[0].meanings[0].definitions[i].definition}
                          </div>
                        </div>
                        <div class="Scaffoly-Defcard-Def-exsample font-11 gray Tpadding-1">
                        "${definition[0].meanings[0].definitions[i].example}"
                        </div>
                      </div>`;
                      i++;
                    }
                  }
                }
              });
          });
      }
    });
  }
});
