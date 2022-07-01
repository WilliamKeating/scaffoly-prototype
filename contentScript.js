chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  if (request.status == "inSync") {
    sendResponse({ status: true });
  }
});
chrome.runtime.sendMessage({ status: "info" }, (response) => {
  if (response.user && !response.error) {
    main();
  } else {
    pollForErrorResolve();
  }
});
function pollForErrorResolve() {
  //Poll so that page can be updated if error is resolved
  const statusPoll = setInterval(() => {
    chrome.runtime.sendMessage({ status: "info" }, (response) => {
      console.log(response);
      if (response.error == null && response.user) {
        //If the error is resolved run the status handler and stop function
        main();
        clearInterval(statusPoll);
      }
    });
  }, 3000);
}
async function main() {
  // function statusPoll() {
  //   new Promise((resolve, reject) => {
  //     const statusPoll = setInterval(() => {
  //       chrome.runtime.sendMessage({ status: "info" }, (response) => {
  //         console.log(response);
  //         if (response.error != null || !response.user) {
  //           //If the error is resolved run the status handler and stop function
  //           console.log("error");
  //           resolve(response);
  //           clearInterval(statusPoll);
  //         }
  //       });
  //     }, 3000);
  //   });
  // }
  // try {
  //   const statusError = await statusPoll();
  //   console.log(statusError);
  //   if (statusError.error != null || !statusError.user) {
  //     pollForErrorResolve();
  //     return false;
  //   }
  // } catch (error) {}
  // statusPoll();
  let STT_BUTTON = null;
  let STT_CLOSE_BUTTON;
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
    STT_BUTTON.innerHTML =
      "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphoneActive.svg' height='100' width='100' />";
  }
  function recognition_end() {
    STT_BUTTON.innerHTML =
      "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' />";
  }
  function recognition_error(error) {
    alert("Speech recognition error detected: " + error);
  }
  function stt_ui() {
    if (STT_BUTTON != null) {
      document.getElementById("scaffoly-stt-root").remove();
      STT_BUTTON = null;
    } else {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.id = "stt_button";
      btn.style.position = "fixed";
      btn.style.width = "100px";
      btn.style.height = "100px";
      btn.style.borderRadius = "50%";
      btn.style.border = "none";
      btn.style.padding = "0px";
      btn.style.right = "100px";
      btn.style.top = "160px";
      btn.style.zIndex = "2147483642";
      STT_BUTTON = btn;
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
      btn.style.zIndex = "2147483643";
      btn.style.lineHeight = "17.5px";
      btn.style.right = "100px";
      btn.style.top = "160px";
      STT_CLOSE_BUTTON = btn;
      btnShadowRoot = InsertElementViaShadowRoot(
        [STT_BUTTON, STT_CLOSE_BUTTON],
        "scaffoly-stt-root"
      );
      //btn.style.backgroundColor = "#8ee4af";

      STT_BUTTON.innerHTML =
        "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/microphone.svg' height='100' width='100' />";
      STT_BUTTON.addEventListener("click", function () {
        stt_start();
      });

      //btn.style.backgroundColor = "#8ee4af";
      btn.innerHTML =
        "<img src='chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/images/closeButton.svg' height='20' width='20' />";
      STT_CLOSE_BUTTON.addEventListener("click", function () {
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
  function InsertElementViaShadowRoot(elements, elementId) {
    //Allows elements to be inserted without being affected by site styling returns the shadow root so it can be accessed easily
    if (!Array.isArray(elements)) {
      elements = [elements];
    }
    let host = document.createElement("div");
    host.className = "scaffoly-extension-div";
    host.id = elementId;
    document.body.insertAdjacentElement("afterend", host);
    host = document.getElementById(elementId);
    let root = host.attachShadow({ mode: "open" });
    //If list of multiple elements
    elements.forEach((element) => {
      //If element is an HTMLElement(preferred) append if its plane text use inner html
      if (element instanceof HTMLElement) {
        root.appendChild(element);
      } else {
        root.innerHTML += element;
      }
    });
    //Return the Shadow root Node so that complex serries of reference ids to penetrate the shadow root not necessary
    return document.getElementById(elementId).shadowRoot;
  }
  function showTemplateContent(id, cloneNode, targetNode, variables) {
    const template = cloneNode.getElementById(id);
    const clone = template.content.cloneNode(true);
    console.log(variables);
    console.log(objectContainUndefined(variables));
    if (variables && objectContainUndefined(variables)) {
      // If the function is trying to insert a template with variables but the variables are null don't insert anything
      return false;
    }
    if (variables) {
      // Insert variables into the template
      injectViaDataAttributes(clone, variables);
    }
    if (!(targetNode instanceof HTMLElement)) {
      targetNode = cloneNode.getElementById(targetNode);
    }
    targetNode.appendChild(clone);
  }
  function objectContainUndefined(obj) {
    for (var key in obj) {
      console.log(obj[key]);
      if (obj[key].includes(undefined) || obj[key].includes('"undefined"')) {
        return true;
      }
    }
    return false;
  }
  function injectViaDataAttributes(rootNode, variables) {
    const DATA_ATTRIBUTE = "data-scaffoly-part";
    //Loop over every data variable we are replacing with content
    Object.keys(variables).forEach((dataAttributeKey) => {
      //If there are multiple of the same component loop over each of them
      rootNode
        .querySelectorAll(`[${DATA_ATTRIBUTE}=${dataAttributeKey}]`)
        .forEach((element, index) => {
          //Replace the innerText of the element based on the variable if there are multiple of the same component the various values they should be replaced with will be in an ordered list
          element.innerText = variables[dataAttributeKey][index];
        });
    });
    return rootNode;
  }
  chrome.runtime.onMessage.addListener(function (
    request,
    sender,
    sendResponse
  ) {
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
  // We need the body in order to get this started
  const rootNode = document.body;
  let intervalId = null;
  function startWordHighlighting(color) {
    // This element becomes our highlight over a word
    let highlight = document.createElement("div");
    // Color and transparent
    highlight.style.background = color;
    highlight.style.opacity = "0.5";
    highlight.id = "Scaffoly-Highlighter";
    /// This method returns the position of the word in screen coordinates, so we need this
    //highlight.style.position = "fixed";

    // We can use absolute for if we add window.scrollX/Y to it
    highlight.style.position = "absolute";

    // Allows clicks to go through the div
    highlight.style.pointerEvents = "none"; // OH NO MY IE 10 SUPPORT.
    // If important, do this https://web.archive.org/web/20160401052004/www.vinylfox.com/forwarding-mouse-events-through-layers/

    // Make sure the highlight is in the tree
    //Put into shadow root then get reference again
    highlighterShadowRoot = InsertElementViaShadowRoot(
      highlight,
      "Scaffoly-Highlighter-Shadow-Root"
    );
    highlight = highlighterShadowRoot.getElementById("Scaffoly-Highlighter");
    // Track + Cache mouse position
    let mousePosition = [0, 0];
    // function updateMousePosition(e) {}
    rootNode.onmousemove = function MouseMoveHandle(e) {
      mousePosition = [e.clientX, e.clientY];
      console.log("In func " + mousePosition);
    };
    // We use this to throtle the update speed
    function updateHighlighter() {
      console.log("update interval");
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
        //If you want highlighter to disappear when mouse leaves word
        highlight.style.width = "0";
      }
    }
    // intervalId =
    intervalId = window.setInterval(updateHighlighter, 60);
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
      console.log("regen");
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
  }
  function updateWordHighlighting(status, color) {
    if (status) {
      stopWordHighlighting();
      startWordHighlighting(color);
    }
    if (!status) {
      stopWordHighlighting();
    }
  }
  function stopWordHighlighting() {
    removeElement("Scaffoly-Highlighter-Shadow-Root");
    //rootNode.removeEventListener("mousemove", MouseMoveHandle);
    window.clearInterval(intervalId);
  }
  function insertCSSFile(id, href) {
    if (!document.getElementById(id)) {
      let head = document.getElementsByTagName("head")[0];
      let link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.type = "text/css";
      link.href = href;
      link.media = "screen";
      head.appendChild(link);
    } else {
      removeElement(id);
      insertCSSFile(id, href);
      //error
    }
  }
  function insertStyleSheet(id, content) {
    if (!document.getElementById(id)) {
      let sheet = document.createElement("style");
      sheet.id = id;
      sheet.innerHTML = content;
      document.body.appendChild(sheet);
    } else {
      removeElement(id);
      insertStyleSheet(id, content);
      //error
    }
  }
  function idToElement(element) {
    if (element instanceof HTMLElement) {
      return element;
    } else {
      if (document.getElementById(element) != null) {
        return document.getElementById(element);
      }
    }
  }
  function removeElement(id) {
    element = idToElement(id);
    if (element) {
      element.remove();
    } else {
      //error
    }
  }
  function addCustomFont(font) {
    insertCSSFile(
      "ScaffolyExtensionCustomFont",
      "chrome-extension://ifonfkpiahoafgmfjebocgaadgbjbebc/Fonts/OpenDyslexic/OpenDyslexic.css"
    );
    insertStyleSheet(
      "ScaffolyExtensionCustomFontStyle",
      `html *{font-family: ${font} !important;}`
    );
  }
  function RemoveCustomFont() {
    removeElement("ScaffolyExtensionCustomFontStyle");
    removeElement("ScaffolyExtensionCustomFont");
  }
  function updateCustomFont(status, font) {
    if (status === true) {
      RemoveCustomFont();
      addCustomFont(font);
    } else if (status === false) {
      RemoveCustomFont();
    }
  }
  function loadCspCheck(cb) {
    var CSP_CHECK_URL =
      "https://api.dictionaryapi.dev/media/pronunciations/en/egg-us.mp3";
    var cspCheckImage = new Audio();
    cspCheckImage.addEventListener("canplaythrough", cb.bind(null, false));
    cspCheckImage.addEventListener("error", cb.bind(null, true));
    cspCheckImage.src = CSP_CHECK_URL;
  }
  function remove(elementsToRemove) {
    //Should take a list of objects where we can handle removing any type of element i.e. eventListener or div
  }
  function removeDefinitionPopup() {
    removeElement("Scaffoly-Defcard");
    document.body.removeEventListener("click", removeDefinitionPopup);
    window.removeEventListener("scroll", removeDefinitionPopup);
    window.removeEventListener("resize", removeDefinitionPopup);
  }
  function removeDefinitionPopupListener() {
    document.body.removeEventListener("dblclick", addDefinitionPopup);
  }
  function addDefinitionPopup() {
    const selection = window.getSelection();
    console.log(selection);
    if (selection != "") {
      if (document.getElementById("Scaffoly-Defcard")) {
        removeElement("Scaffoly-Defcard");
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
              let cardRoot = InsertElementViaShadowRoot(
                html,
                "Scaffoly-Defcard"
              );
              let card = cardRoot.getElementById("Scaffoly-Defcard");
              const oRange = selection.getRangeAt(0);
              const oRect = oRange.getBoundingClientRect();
              console.log(oRect);
              if (oRect.x != 0 && oRect.bottom != 0) {
                card.style.position = "fixed";
                // card.style.top = oRect.bottom + 5 + "px";
                card.width = "100%";
                card.height = "100%";
                card.style.zIndex = "2147483642";
                // card.style.left = oRect.x + "px";
                document.body.addEventListener("click", removeDefinitionPopup);
                window.addEventListener("scroll", removeDefinitionPopup);
                window.addEventListener("resize", removeDefinitionPopup);
                if (definition.title == "No Definitions Found") {
                  card.innerHTML = "";
                  showTemplateContent(
                    "NoDefinitionFound-template",
                    cardRoot,
                    card
                  );
                  card.style.width = "auto";
                } else {
                  const defAudio = cardRoot.getElementById("defAudio");
                  const defButton = cardRoot.getElementById("defButton");
                  //Alerts when csp stops audio. Can fix in the future via data urls generated by background page (https://medium.com/kifi-engineering/dont-let-a-content-security-policy-your-extension-s-images-e062d6b88eac)
                  //replace audio error even listener with csp test
                  function selectAudioLink() {
                    if (definition[0].phonetics.length > 0) {
                      if (
                        definition[0].phonetics.length > 1 &&
                        definition[0].phonetics[1].audio != ""
                      ) {
                        return definition[0].phonetics[1].audio;
                      } else {
                        if (definition[0].phonetics[0].audio != "") {
                          return definition[0].phonetics[0].audio;
                        }
                      }
                    } else {
                      return null;
                    }
                  }
                  loadCspCheck((csp) => {
                    audio = selectAudioLink();
                    console.log(audio);
                    if (audio === null || audio === "" || audio === undefined) {
                      removeElement(defButton);
                      return;
                    }
                    if (csp) {
                      // If csp blocks defCard audio send to background to encode in data link base 64
                      chrome.runtime.onMessage.addListener(function (
                        request,
                        sender,
                        sendResponse
                      ) {
                        if (request.convertedUrl) {
                          //replace the link with the base 64 data link from background
                          defAudio.src = request.convertedUrl;
                          return;
                        }
                      });
                      chrome.runtime.sendMessage({
                        encodeWebToBase64: audio,
                      });
                    } else {
                      defAudio.src = audio;
                      return;
                    }
                  });
                  defButton.onclick = () => {
                    defAudio.play().catch((error) => {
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
                  cardRoot.getElementById("Scaffoly-Defcard-word").innerText =
                    definition[0].word;
                  cardRoot.getElementById("Scaffoly-Defcard-word").href =
                    definition[0].sourceUrls[0];
                  showTemplateContent(
                    "Scaffoly-Pronunciation-Template",
                    cardRoot,
                    "Scaffoly-Defcard-Header",
                    { pronunciation: [definition[0].phonetic] }
                  );
                  // showTemplateContent(
                  //   "Scaffoly-partOfSpeech-Template",
                  //   cardRoot,
                  //   card,
                  //   definition[0].partOfSpeech
                  // );
                  if (definition[0].meanings.length > 1) {
                    if (definition[0].meanings[0].definitions.length >= 3) {
                      const subDefinition = definition[0].meanings[0];
                      const element = "Scaffoly-Defcard-Definition";
                      // If there are multiple parts of speech but one part of speech has at least 3 definitions (Means you have 3 definitions for one part of speech)
                      showTemplateContent(
                        "Scaffoly-partOfSpeech-Template",
                        cardRoot,
                        element,
                        { partOfSpeech: [subDefinition.partOfSpeech] }
                      );
                      i = 0;
                      while (i < 3) {
                        showTemplateContent(
                          "Scaffoly-SubDefintion-Template",
                          cardRoot,
                          element,
                          {
                            definitionNum: [`${i + 1}.`],
                            definitionMeaning: [
                              subDefinition.definitions[i].definition,
                            ],
                          }
                        );
                        const subDefinitionId = (cardRoot.getElementById(
                          "Scaffoly-Defcard-SubDefinition"
                        ).id = `Scaffoly-Defcard-SubDefinition-${i}`);
                        showTemplateContent(
                          "Scaffoly-DefinitionExample-Template",
                          cardRoot,
                          subDefinitionId,
                          {
                            example: [
                              `"${subDefinition.definitions[i].example}"`,
                            ],
                          }
                        );
                        i++;
                      }
                    } else {
                      // If there are multiple parts of speech but one part of speech does not have more than 3 definitions (means that you have defionions for two parts of spech)
                      const element = "Scaffoly-Defcard-Definition";
                      i = 0;
                      while (i < 2) {
                        const subDefinition = definition[0].meanings[i];
                        showTemplateContent(
                          "Scaffoly-partOfSpeech-Template",
                          cardRoot,
                          element,
                          { partOfSpeech: [subDefinition.partOfSpeech] }
                        );
                        showTemplateContent(
                          "Scaffoly-SubDefintion-Template",
                          cardRoot,
                          element,
                          {
                            definitionNum: [`${i + 1}.`],
                            definitionMeaning: [
                              subDefinition.definitions[0].definition,
                            ],
                          }
                        );
                        const subDefinitionId = (cardRoot.getElementById(
                          "Scaffoly-Defcard-SubDefinition"
                        ).id = `Scaffoly-Defcard-SubDefinition-${i}`);
                        showTemplateContent(
                          "Scaffoly-DefinitionExample-Template",
                          cardRoot,
                          subDefinitionId,
                          {
                            example: [
                              `"${subDefinition.definitions[0].example}"`,
                            ],
                          }
                        );
                        i++;
                      }
                    }
                  } else {
                    // If there is only one part of speech (means that you will only have definitions for one part of spech[up to 3 definitions])
                    const subDefinition = definition[0].meanings[0];
                    const element = "Scaffoly-Defcard-Definition";
                    showTemplateContent(
                      "Scaffoly-partOfSpeech-Template",
                      cardRoot,
                      element,
                      { partOfSpeech: [subDefinition.partOfSpeech] }
                    );
                    i = 0;
                    while (i < 3) {
                      showTemplateContent(
                        "Scaffoly-SubDefintion-Template",
                        cardRoot,
                        element,
                        {
                          definitionNum: [`${i + 1}.`],
                          definitionMeaning: [
                            subDefinition.definitions[i].definition,
                          ],
                        }
                      );
                      const subDefinitionId = (cardRoot.getElementById(
                        "Scaffoly-Defcard-SubDefinition"
                      ).id = `Scaffoly-Defcard-SubDefinition-${i}`);
                      showTemplateContent(
                        "Scaffoly-DefinitionExample-Template",
                        cardRoot,
                        subDefinitionId,
                        {
                          example: [
                            `"${subDefinition.definitions[i].example}"`,
                          ],
                        }
                      );
                      i++;
                    }
                  }
                }
                function TryPosition(oRect, element, position, offSet) {
                  let result = {
                    OnScreen: null,
                    Coordinates: { top: null, left: null },
                  };
                  switch (position) {
                    case "BottomRight":
                      element.style.top = result.Coordinates.top =
                        oRect.bottom + offSet + "px";
                      element.style.left = result.Coordinates.left =
                        oRect.left + "px";
                      result.OnScreen = isOnScreen(element);
                      ResetElementPosition(element);
                      return result;
                    case "BottomLeft":
                      element.style.top = result.Coordinates.top =
                        oRect.bottom + offSet + "px";
                      console.log(
                        oRect.right - element.getBoundingClientRect().width
                      );
                      element.style.left = result.Coordinates.left =
                        oRect.right -
                        element.getBoundingClientRect().width +
                        "px";
                      result.OnScreen = isOnScreen(element);
                      ResetElementPosition(element);
                      return result;
                    case "TopRight":
                      console.log(element.getBoundingClientRect().height);
                      element.style.top = result.Coordinates.top =
                        oRect.top -
                        offSet -
                        element.getBoundingClientRect().height +
                        "px";
                      element.style.left = result.Coordinates.left =
                        oRect.left + "px";
                      result.OnScreen = isOnScreen(element);
                      ResetElementPosition(element);
                      return result;
                    case "TopLeft":
                      console.log(element.getBoundingClientRect().height);
                      element.style.top = result.Coordinates.top =
                        oRect.top -
                        offSet -
                        element.getBoundingClientRect().height +
                        "px";
                      element.style.left = result.Coordinates.left =
                        oRect.right -
                        element.getBoundingClientRect().width +
                        "px";
                      result.OnScreen = isOnScreen(element);
                      ResetElementPosition(element);
                      return result;
                    default:
                      console.error({
                        type: "internal",
                        message: "Not valid position for definition popup",
                      });
                  }
                }
                function ResetElementPosition(element) {
                  if (element.style.position === "fixed") {
                    element.style.top = "";
                    element.style.left = "";
                    return true;
                  } else {
                    return false;
                  }
                }
                function SetElementPosition(element, top, left) {
                  if (element.style.position === "fixed") {
                    element.style.top = top;
                    element.style.left = left;
                    return true;
                  } else {
                    return false;
                  }
                }
                function isOnScreen(element) {
                  if (
                    window.visualViewport.width -
                      element.getBoundingClientRect().right >
                      0 &&
                    element.getBoundingClientRect().left > 0 &&
                    window.visualViewport.height -
                      element.getBoundingClientRect().bottom >
                      0 &&
                    element.getBoundingClientRect().top > 0
                  ) {
                    return true;
                  } else {
                    return false;
                  }
                }
                console.log(card);
                //Position is wrong because css does not load fast enough so height is off quick hack timeout fix later
                setTimeout(() => {
                  const BottomRight = TryPosition(
                    oRect,
                    card,
                    "BottomRight",
                    5
                  );
                  const BottomLeft = TryPosition(oRect, card, "BottomLeft", 5);
                  const TopRight = TryPosition(oRect, card, "TopRight", 5);
                  const TopLeft = TryPosition(oRect, card, "TopLeft", 5);
                  console.log(TopLeft, TopRight, BottomRight, BottomLeft);
                  if (BottomRight.OnScreen) {
                    SetElementPosition(
                      card,
                      BottomRight.Coordinates.top,
                      BottomRight.Coordinates.left
                    );
                  } else if (BottomLeft.OnScreen) {
                    SetElementPosition(
                      card,
                      BottomLeft.Coordinates.top,
                      BottomLeft.Coordinates.left
                    );
                  } else if (TopRight.OnScreen) {
                    SetElementPosition(
                      card,
                      TopRight.Coordinates.top,
                      TopRight.Coordinates.left
                    );
                  } else if (TopLeft.OnScreen) {
                    SetElementPosition(
                      card,
                      TopLeft.Coordinates.top,
                      TopLeft.Coordinates.left
                    );
                  }
                }, 250);
              }
            });
        });
    }
  }
  function addDefinitionPopupListener() {
    document.body.addEventListener("dblclick", addDefinitionPopup);
  }
  function updateDefinitionStatus(status) {
    if (status === true) {
      addDefinitionPopupListener();
    } else if (status === false) {
      removeDefinitionPopupListener();
    }
  }
  chrome.storage.local.get(["def", "df", "wh"], (status) => {
    updateDefinitionStatus(status.def);
    updateCustomFont(status.df.status, status.df.font);
    updateWordHighlighting(status.wh.status, status.wh.color);
  });
  chrome.storage.onChanged.addListener((changes, nameScape) => {
    console.log(changes);
    if (changes.def) {
      updateDefinitionStatus(changes.def.newValue);
    }
    if (changes.df) {
      updateCustomFont(changes.df.newValue.status, changes.df.newValue.font);
    }
    if (changes.wh) {
      updateWordHighlighting(
        changes.wh.newValue.status,
        changes.wh.newValue.color
      );
    }
  });
}
