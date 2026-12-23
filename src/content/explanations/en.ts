import type { ExplanationSet } from "./types";

// Written for Plainfix and reviewed by the project author.
// Keep layer 1 (title, who, impact) free of technical terms.

export const en: ExplanationSet = {
  "image-alt": {
    title: "Image has no text alternative",
    who: "People who use a screen reader, mostly blind people, and anyone whose images fail to load.",
    impact: "The screen reader skips the image or reads its file name, so they miss what it shows.",
    fix: [
      "Add an `alt` attribute that says what the image communicates.",
      'If the image is only decoration, use `alt=""` so screen readers skip it.',
      "Don't start with \"image of\": screen readers already say it is an image.",
    ],
    example: { before: '<img src="mug.jpg">', after: '<img src="mug.jpg" alt="Red ceramic mug, 350 ml">' },
  },
  "color-contrast": {
    title: "Text is hard to read against its background",
    who: "People with low vision or colour blindness, many older people, and anyone using a screen in bright light.",
    impact: "The text blends into the background, so they can't read it or have to strain to.",
    fix: [
      "Make the text darker or the background lighter (or the opposite in a dark theme).",
      "Normal text needs a contrast ratio of at least 4.5:1. Large text (24px, or 18.66px bold) needs at least 3:1.",
      "The details below show the current ratio and the colours axe-core found.",
    ],
    example: { before: ".hint { color: #b5b5b5; }", after: ".hint { color: #595959; }" },
  },
  label: {
    title: "Form field has no name",
    who: "People who use a screen reader or control the computer by voice.",
    impact:
      "The screen reader only says \"text field\", so they don't know what to type. People using voice control can't say the field's name to select it.",
    fix: [
      "Add a `<label>` whose `for` attribute matches the field's `id`.",
      "Or put the field inside its `<label>`.",
      "A placeholder is not enough: it disappears as soon as the person starts typing.",
    ],
    example: {
      before: '<span>Phone</span>\n<input type="tel">',
      after: '<label for="phone">Phone</label>\n<input type="tel" id="phone">',
    },
  },
  "select-name": {
    title: "Dropdown has no name",
    who: "People who use a screen reader or control the computer by voice.",
    impact: "They only hear that there is a list of options, without knowing what the choice is about.",
    fix: ["Add a `<label>` whose `for` attribute matches the dropdown's `id`."],
    example: {
      before: "<select>\n  <option>Weekly</option>\n</select>",
      after: '<label for="frequency">How often?</label>\n<select id="frequency">\n  <option>Weekly</option>\n</select>',
    },
  },
  "button-name": {
    title: "Button has no name",
    who: "People who use a screen reader or control the computer by voice.",
    impact: "The screen reader just says \"button\", so they can't tell what it does. Voice control users can't name it to press it.",
    fix: [
      "Put visible text inside the button.",
      'For a button with only an icon, add `aria-label` with the action, for example `aria-label="Close"`.',
      'Hide the icon itself from screen readers with `aria-hidden="true"` on the `<svg>`.',
    ],
    example: {
      before: '<button>\n  <svg>…</svg>\n</button>',
      after: '<button aria-label="Close">\n  <svg aria-hidden="true">…</svg>\n</button>',
    },
  },
  "link-name": {
    title: "Link has no text",
    who: "People who use a screen reader or control the computer by voice.",
    impact: "They hear \"link\" or a web address, with no idea where it leads.",
    fix: [
      "Add text inside the link that says where it goes.",
      "For a link that is only an image, give the image an `alt` that describes the destination.",
      "For a link that is only an icon, add `aria-label` to the link.",
    ],
    example: {
      before: '<a href="/search">\n  <svg>…</svg>\n</a>',
      after: '<a href="/search" aria-label="Search">\n  <svg aria-hidden="true">…</svg>\n</a>',
    },
  },
  "html-has-lang": {
    title: "Page language is not set",
    who: "People who use a screen reader, and people who use automatic translation.",
    impact:
      "The screen reader may read the text with the wrong accent and pronunciation, which makes it hard to understand. Translation tools may guess the wrong language.",
    fix: ["Add `lang` to the `<html>` element with the page's main language."],
    example: { before: "<html>", after: '<html lang="en">' },
  },
  "html-lang-valid": {
    title: "Page language code is not valid",
    who: "People who use a screen reader.",
    impact: "The screen reader can't use the code, so it may read the text with the wrong pronunciation.",
    fix: ["Use a valid language code such as `en`, `en-GB`, `pt` or `pt-BR`."],
    example: { before: '<html lang="english">', after: '<html lang="en">' },
  },
  "document-title": {
    title: "Page has no name on the browser tab",
    who: "People who use a screen reader, and anyone with many tabs open.",
    impact:
      "The title is the first thing a screen reader announces and the name shown on the browser tab. Without it, people can't tell which page they are on.",
    fix: ["Add a `<title>` inside `<head>` that describes the page."],
    example: { before: "<head>\n  <meta charset=\"utf-8\">\n</head>", after: "<head>\n  <meta charset=\"utf-8\">\n  <title>Sign up – Example Shop</title>\n</head>" },
  },
  region: {
    title: "Some content is outside the page's main areas",
    who: "People who use a screen reader.",
    impact:
      "Screen reader users jump between the areas of a page (header, navigation, main content, footer) to find things quickly. Content outside those areas is easy to miss.",
    fix: [
      "Place all content inside area elements: `<header>`, `<nav>`, `<main>`, `<aside>` or `<footer>`.",
      "Most pages need one `<main>` around the main content.",
    ],
    example: {
      before: '<div class="top">…</div>\n<div class="content">…</div>',
      after: '<header class="top">…</header>\n<main class="content">…</main>',
    },
  },
  "landmark-one-main": {
    title: "Page has no main area",
    who: "People who use a screen reader.",
    impact: "They can't jump straight to the main content and have to go through everything that comes before it.",
    fix: ["Wrap the main content of the page in a single `<main>` element."],
    example: { before: '<div class="content">…</div>', after: '<main class="content">…</main>' },
  },
  "page-has-heading-one": {
    title: "Page has no main heading",
    who: "People who use a screen reader.",
    impact:
      "Many screen reader users move through a page by its headings and look for the main heading to find where the content starts. Without it, they have to search.",
    fix: ["Add one `<h1>` that describes the main content of the page."],
    example: { before: '<div class="title">Account setup</div>', after: "<h1>Account setup</h1>" },
  },
  "heading-order": {
    title: "Heading levels skip a step",
    who: "People who use a screen reader.",
    impact:
      "Headings work like a table of contents. Jumping from a level-3 heading to a level-6 one makes it look as if sections are missing, and the structure becomes confusing.",
    fix: [
      "Use heading levels in order: after `<h3>` comes `<h4>`, not `<h6>`.",
      "If you only wanted smaller text, keep the right level and change the size with CSS.",
      "If the text is not a heading (for example a subtitle), use `<p>` instead.",
    ],
    example: { before: "<h3>Ceramic mug</h3>\n<h6>Handmade</h6>", after: '<h3>Ceramic mug</h3>\n<p class="subtitle">Handmade</p>' },
  },
  "empty-heading": {
    title: "Heading has no text",
    who: "People who use a screen reader.",
    impact: "The screen reader announces a heading with nothing in it. It is confusing and looks like missing content.",
    fix: ["Add text to the heading, or remove the empty heading element."],
    example: { before: "<h2></h2>", after: "<h2>Programme</h2>" },
  },
  list: {
    title: "List is built incorrectly",
    who: "People who use a screen reader.",
    impact:
      "Screen readers announce a list and how many items it has. When the list holds other things besides its items, that information can be wrong or missing.",
    fix: [
      "Inside `<ul>` or `<ol>`, put only `<li>` elements.",
      "Move any other element inside an `<li>`.",
    ],
    example: {
      before: '<ul>\n  <div><a href="#">Deals</a></div>\n</ul>',
      after: '<ul>\n  <li><a href="#">Deals</a></li>\n</ul>',
    },
  },
  listitem: {
    title: "List item is outside a list",
    who: "People who use a screen reader.",
    impact: "The screen reader can't announce it as part of a list or say how many items there are.",
    fix: ["Place every `<li>` inside a `<ul>` or `<ol>`."],
    example: { before: "<div>\n  <li>Deals</li>\n</div>", after: "<ul>\n  <li>Deals</li>\n</ul>" },
  },
  "aria-hidden-focus": {
    title: "Hidden content can still be reached with the keyboard",
    who: "People who use a screen reader together with the keyboard.",
    impact: "They press Tab and land on something the screen reader says nothing about, as if they were lost on the page.",
    fix: [
      "If the content should be hidden from everyone, use `display: none` or the `hidden` attribute.",
      "If it should stay visible but out of use (for example, the page behind an open dialog), use the `inert` attribute instead of `aria-hidden`.",
      'If the content should be usable, remove `aria-hidden="true"`.',
    ],
    example: {
      before: '<div aria-hidden="true">\n  <a href="#">Deals</a>\n</div>',
      after: '<div hidden>\n  <a href="#">Deals</a>\n</div>',
    },
  },
  "aria-valid-attr-value": {
    title: "Information for screen readers has an invalid value",
    who: "People who use a screen reader.",
    impact:
      "The screen reader can't understand the value, so it may ignore it or announce wrong information. For example, a dialog may not be announced as one that blocks the rest of the page.",
    fix: [
      'Check the value against the allowed ones. For example, `aria-modal` accepts only `"true"` or `"false"`.',
      "Attributes that point to other elements, like `aria-controls`, must use the `id` of an element that exists.",
      "The details below show which attribute and value are wrong.",
    ],
    example: { before: '<div role="dialog" aria-modal="yes">', after: '<div role="dialog" aria-modal="true">' },
  },
  "aria-dialog-name": {
    title: "Dialog has no name",
    who: "People who use a screen reader.",
    impact: "When the dialog opens, the screen reader says \"dialog\" without saying what it is about.",
    fix: [
      "Give the dialog a name with `aria-labelledby` pointing to the `id` of its visible title.",
      "Or use `aria-label` if there is no visible title.",
    ],
    example: {
      before: '<div role="dialog">\n  <p class="title">Cookie preferences</p>',
      after: '<div role="dialog" aria-labelledby="dialog-title">\n  <h2 id="dialog-title">Cookie preferences</h2>',
    },
  },
  tabindex: {
    title: "The keyboard order was changed by hand",
    who: "People who use the keyboard instead of a mouse, including many screen reader users.",
    impact: "Some elements are reached first no matter where they are, so pressing Tab jumps around the page in an unexpected order.",
    fix: [
      "Remove `tabindex` values greater than 0.",
      'Order elements in the HTML the way they should be reached. Use `tabindex="0"` only to make a custom element reachable.',
    ],
    example: { before: '<button tabindex="3">Save</button>', after: "<button>Save</button>" },
  },
  "meta-viewport": {
    title: "Zoom is blocked on phones",
    who: "People with low vision who zoom in on their phones.",
    impact: "They can't pinch to zoom, so small text stays unreadable.",
    fix: ["Remove `user-scalable=no` and `maximum-scale` from the viewport meta tag, or use a `maximum-scale` of at least 2."],
    example: {
      before: '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">',
      after: '<meta name="viewport" content="width=device-width, initial-scale=1">',
    },
  },
  "autocomplete-valid": {
    title: "The browser can't tell what a field is for",
    who: "People with motor or memory difficulties, and anyone filling in forms on a phone.",
    impact: "The browser can't recognise the field, so it can't fill it in automatically and people have to type everything.",
    fix: ["Use a standard `autocomplete` value such as `name`, `email`, `tel`, `street-address` or `postal-code`."],
    example: { before: '<input type="email" autocomplete="mail">', after: '<input type="email" autocomplete="email">' },
  },
  "role-img-alt": {
    title: "Something shown as an image has no description",
    who: "People who use a screen reader.",
    impact: "It is announced as an image with no description, so what it means (like a rating) is lost.",
    fix: ['Add `aria-label` that says what it shows, for example `aria-label="Rated 4 out of 5"`.'],
    example: {
      before: '<div class="rating" role="img">★★★★☆</div>',
      after: '<div class="rating" role="img" aria-label="Rated 4 out of 5">★★★★☆</div>',
    },
  },
  "aria-command-name": {
    title: "Something that works as a button or link has no name",
    who: "People who use a screen reader or control the computer by voice.",
    impact: "The screen reader just says \"button\" or \"link\", so they can't tell what it does.",
    fix: [
      "Prefer a real `<button>`: it works with the keyboard and screen readers without extra code.",
      'If you keep `role="button"`, add visible text or `aria-label`.',
      "Plainfix does not run JavaScript, so it can't check whether a custom button responds to the keyboard.",
    ],
    example: {
      before: '<div role="button" tabindex="0">\n  <svg>…</svg>\n</div>',
      after: '<button type="button" aria-label="Add to cart">\n  <svg aria-hidden="true">…</svg>\n</button>',
    },
  },
  "input-image-alt": {
    title: "Image button has no text",
    who: "People who use a screen reader.",
    impact: "The screen reader can't say what the button does.",
    fix: ["Add an `alt` attribute that describes the action."],
    example: { before: '<input type="image" src="search.png">', after: '<input type="image" src="search.png" alt="Search">' },
  },
  "nested-interactive": {
    title: "A button or link is inside another one",
    who: "People who use a screen reader or the keyboard.",
    impact:
      "A button or link inside another one may not be announced or reachable, because the outer element is treated as a single control.",
    fix: [
      "Don't put links, buttons or form fields inside another link or button.",
      "For a clickable card, make only the title a link and keep the other controls separate.",
    ],
    example: {
      before: '<button>\n  Mug <a href="/mug">Details</a>\n</button>',
      after: '<h3><a href="/mug">Mug</a></h3>\n<button>Add to cart</button>',
    },
  },
};
