This is an old, no longer functional prototype of Scaffoly that I started working on in 2020 as a 13-year-old eighth grader. The codebase for the current version of the product remains proprietary, but I’m publishing this as a showcase of my early attempts at learning to develop software for a larger-scale project. I was the sole developer of this project.

I've maintained the original commit history and messages to demonstrate my development work and thought process. The original code is unchanged except that credentials have been redacted (I know better now, I promise).

Below is a partly AI-generated explanation of the codebase that I added when preparing to share this project publicly.

---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="artwork/scaffoly-dark.svg">
    <img src="images/logo.svg" alt="Scaffoly" width="290">
  </picture>
</p>

## What was Scaffoly?

Scaffoly was a Chrome extension built to help make the internet accessible to all, including those with dyslexia or other learning differences.

People with learning differences such as dyslexia have long used reading rulers (transparent colored pieces of plastic) with physical books and pieces of paper to make it easier to focus. Scaffoly’s word highlighting feature brought that same idea to the web. As you moved your cursor across a sentence, it highlighted the word underneath. You could change the color of the highlight or switch the page’s text to a font like OpenDyslexic.

If you came across a word you didn’t know, you could double-click it to see what it meant, how to pronounce it, and how to use it in a sentence. You could also select a passage and have it read aloud to you at a speed you chose. For writing, Scaffoly let you type with your voice directly in a text box on the page.

<p align="center">
  <img src="artwork/Slide-Highlight-Img.svg" width="54" alt="Word highlighting">
  <img src="artwork/Slide-Def-Img.svg" width="54" alt="Dictionary">
  <img src="artwork/Slide-TTS-Img.svg" width="54" alt="Read aloud">
  <img src="artwork/Slide-Font-Img.svg" width="54" alt="Custom font">
  <img src="artwork/Slide-STT-Img.svg" width="54" alt="Voice typing">
</p>

## [Watch the Scaffoly beta demo](https://www.youtube.com/watch?v=Wa2xVju4XOE)

**August 17, 2022 · 1 min 6 sec**  
[Read aloud](https://www.youtube.com/watch?v=Wa2xVju4XOE&t=13s) · [Word highlighting](https://www.youtube.com/watch?v=Wa2xVju4XOE&t=29s) · [Voice typing](https://www.youtube.com/watch?v=Wa2xVju4XOE&t=40s) · [Settings](https://www.youtube.com/watch?v=Wa2xVju4XOE&t=52s)

The [manifest](manifest.json#L60) in this snapshot uses Manifest V2. The demo was published a few weeks later, after the project had moved to Manifest V3. Some labels differ from the ones in the archived popup.

## How Scaffoly worked

I’ve selected a few of the engineering challenges I ran into while developing Scaffoly, from working around bugs to solving more complex problems. Here’s how I approached each one.

### Highlighting a word without changing the page

A browser can tell which paragraph is under your cursor. Finding the exact word is trickier. An early experiment in November 2020 made each word a separate part of the page and accidentally removed the spaces between them.

By 2022, Scaffoly left the text alone. It used a [binary search](contentScript.js#L377) to find the word under your cursor. It started with the middle word and checked where it appeared on screen. That told Scaffoly which half to search next. Then it placed a translucent rectangle over the right word. You could still [click a link through the highlight](contentScript.js#L279).

### Reading aloud with the popup closed

Clicking Scaffoly’s icon opened a small window called the popup. Clicking back on the article closed it, even if you were still listening.

Scaffoly [ran playback in the background](background.js#L227) so the voice could keep reading. Whenever you reopened the popup, it [checked the playback status](popup.js#L209) and [rebuilt the controls](popup.js#L136). You’d see **Pause** if the voice was still reading or **Resume** if you’d paused it.

### When Chrome stopped reading mid-sentence

On June 20, 2021, the move to background playback exposed a problem with long passages. Sometimes Chrome would stop reading before it reached the end.

Three days later, Scaffoly had a [workaround](background.js#L157). It split the passage into sentences. For longer sentences, it looked for a space near the 200-character mark to avoid splitting a word. Scaffoly [queued the pieces in order](background.js#L188) so you only had to press play once.

### Changing a setting across open tabs

If you had three articles open and changed the highlight color from yellow to blue, all three needed to update. The [settings page saved the color once](options.js#L47) and [each tab listened for changes](contentScript.js#L923). New tabs [picked up the saved color](contentScript.js#L918) as they opened. Fonts and dictionary settings worked the same way.

[Firebase handled Google sign-in](firebase.js#L40) and [remembered you on that device](firebase.js#L21). Earlier versions used Chrome’s built-in sync feature for preferences. By July 2022, those settings stayed in the local browser.

Sometimes, right after sign-in, Scaffoly [asked you to reload the page](popup.js#L17). It had [checked whether the tab was ready](background.js#L86) and heard nothing back. The [last change to this prototype](popup.js#L57) added a half-second wait before that check.

### Building a dictionary card that fit the page

When you [double-clicked a word](contentScript.js#L533), the dictionary might return five meanings and several examples, or just one definition. Scaffoly [assembled the card](contentScript.js#L200) from [reusable templates](definitionCard.html), repeating sections as needed and skipping missing examples. It [kept the website’s styles out of the card](contentScript.js#L177) and [tried four positions](contentScript.js#L770) around the word to keep it on screen.

On some websites, you could see the definition but hear nothing when you clicked the speaker. The site could block audio from other websites. Scaffoly tested for that by loading [a recording of the word “egg”](contentScript.js#L513) without playing it.

If the test failed, Scaffoly [fetched the pronunciation in the background](background.js#L350) and [sent the audio to the page](contentScript.js#L603) so the site didn’t have to load it from the dictionary. If the dictionary had no recording, Scaffoly [hid the speaker button](contentScript.js#L599).

### Typing with your voice

Websites use different kinds of text boxes, but most let you paste text. Scaffoly [turned your speech into text](background.js#L307) and used the clipboard to [paste what you said](contentScript.js#L158) where you’d left your cursor, then tried to restore the text you’d copied before you started dictating.

### Reading the original source

This archive connects the original development history to the separate Manifest V2 production branch. It includes 73 development commits from November 15, 2020, through July 1, 2022. The Firebase configuration values and Google OAuth client ID have been redacted throughout. The portfolio README and supporting artwork were added in a separate commit.

The [welcome script](welcome.js#L1) requested microphone access and tried to read the clipboard as soon as the welcome page opened. The original debug statements also remain, including ones that print selected text, tab information, and signed-in user objects to the browser console.

This archive preserves those behaviors for historical context. [Chrome has retired Manifest V2](https://developer.chrome.com/docs/extensions/develop/migrate/mv2-deprecation-timeline). The video is the easiest way to see the prototype in use.

## Usage and branding

**Copyright © 2020–2022 William Keating. All rights reserved.**

I’m sharing this prototype as part of my portfolio. I reserve all rights to my original work except where applicable law or [GitHub’s terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service#5-license-grant-to-other-users) provide otherwise. I don’t grant permission to use the Scaffoly name or logo to brand another product or imply my endorsement. [Third-party materials](THIRD_PARTY_NOTICES.md) remain subject to their own licenses.
