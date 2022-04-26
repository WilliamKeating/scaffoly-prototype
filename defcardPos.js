const card = document.getElementById("Scaffoly-Defcard");
card.style.display = "none";
function TryPosition(oRect, elementId, position, offSet) {
    const element = document.getElementById(elementId)
    switch (position) {
        case 'BottomRight':
            element.style.top = oRect.bottom + offSet + "px";
            element.style.left = oRect.x + "px";
            return isOnScreen(elementId);
        case 'BottomLeft':
            element.style.top = oRect.bottom + offSet + "px";
            element.style.right = oRect.x + "px";
            return isOnScreen(elementId);
        case 'TopRight':
            element.style.top = element.style.height + oRect.top + offSet + "px";
            element.style.left = oRect.x + "px";
            return isOnScreen(elementId);
        case 'TopLeft':
            element.style.top = element.style.height + oRect.top + offSet + "px";
            element.style.right = oRect.x + "px";
            return isOnScreen(elementId);
        default:
          console.log(`Sorry, we are out of ${expr}.`);
      }
}
console.log(TryPosition(oRect, "Scaffoly-Defcard", 'BottomRight', 5))
console.log(TryPosition(oRect, "Scaffoly-Defcard", 'BottomLeft', 5))
console.log(TryPosition(oRect, "Scaffoly-Defcard", 'TopRight', 5))
Tconsole.log(ryPosition(oRect, "Scaffoly-Defcard", 'TopLeft', 5))
function isOnScreen (elementId) {
    if (window.innerWidth - elementId.getBoundingClientRect().right > 0 && window.innerWidth - elementId.getBoundingClientRect().left > 0 && window.innerHeight - elementId.getBoundingClientRect().bottom > 0 && window.innerHeight - elementId.getBoundingClientRect().top > 0) {
        return true;
    }
    else {
        return false;
    }

}

const oRect =