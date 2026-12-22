import type { Example } from "./types";

/**
 * Fictional examples. Every name, product and price is made up. Each example
 * has deliberate, different accessibility problems so people can try Plainfix
 * without code of their own.
 */

const signupForm: Example = {
  id: "signup-form",
  mode: "fragment",
  origin: "fictional",
  title: { en: "Sign-up form", "pt-BR": "Formulário de cadastro" },
  summary: {
    en: "A newsletter sign-up for a made-up shop. A field's visible name is not connected to it, a select has no name, an autocomplete value is invalid and the hint text is faint.",
    "pt-BR": "Cadastro de newsletter de uma loja fictícia. O nome visível de um campo não está ligado a ele, um select não tem nome, um valor de autocomplete é inválido e o texto de ajuda é claro demais.",
  },
  html: `<form class="signup">
  <h2>Join the Example Shop newsletter</h2>
  <input type="text" placeholder="Your name">
  <input type="email" placeholder="Email" autocomplete="mail">
  <span class="field-name">Phone (optional)</span>
  <input type="tel">
  <select>
    <option>How often?</option>
    <option>Weekly</option>
    <option>Monthly</option>
  </select>
  <p class="hint">We send one email at most per week. Unsubscribe any time.</p>
  <button type="submit">Subscribe</button>
</form>`,
  css: `.signup { font-family: system-ui, sans-serif; max-width: 320px; padding: 24px; background: #ffffff; }
.signup input, .signup select { display: block; width: 100%; margin: 0 0 12px; padding: 8px; border: 1px solid #cccccc; }
.signup .field-name { display: block; font-size: 14px; margin-bottom: 4px; }
.signup .hint { color: #b5b5b5; font-size: 13px; }
.signup button { background: #1f6feb; color: #ffffff; border: 0; padding: 10px 16px; }`,
};

const navigationMenu: Example = {
  id: "navigation-menu",
  mode: "fragment",
  origin: "fictional",
  title: { en: "Navigation menu", "pt-BR": "Menu de navegação" },
  summary: {
    en: "A site header with icon-only links, a menu button with no name, a broken list and a hidden area that still receives focus.",
    "pt-BR": "Cabeçalho com links só de ícone, botão de menu sem nome, lista mal estruturada e uma área escondida que ainda recebe foco.",
  },
  html: `<header class="site-header">
  <a href="#" class="logo">Example Travel</a>
  <button class="menu-toggle">
    <svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2"/></svg>
  </button>
  <nav>
    <ul class="menu">
      <div><a href="#">Destinations</a></div>
      <li><a href="#">Deals</a></li>
      <li><a href="#">About us</a></li>
    </ul>
  </nav>
  <div class="icons">
    <a href="#"><svg width="20" height="20" viewBox="0 0 20 20"><circle cx="9" cy="9" r="6" stroke="currentColor" fill="none" stroke-width="2"/></svg></a>
    <a href="#"><svg width="20" height="20" viewBox="0 0 20 20"><rect x="3" y="6" width="14" height="10" stroke="currentColor" fill="none" stroke-width="2"/></svg></a>
  </div>
  <div class="mobile-panel" aria-hidden="true">
    <a href="#">Destinations</a>
    <a href="#">Deals</a>
  </div>
</header>`,
  css: `.site-header { display: flex; gap: 24px; align-items: center; padding: 12px 24px; background: #12263a; color: #ffffff; font-family: system-ui, sans-serif; }
.site-header a { color: #ffffff; }
.menu { display: flex; gap: 16px; list-style: none; margin: 0; padding: 0; }
.menu-toggle { background: none; border: 0; color: #ffffff; }
.mobile-panel { position: absolute; left: -9999px; }`,
};

const productCard: Example = {
  id: "product-card",
  mode: "fragment",
  origin: "fictional",
  title: { en: "Product card", "pt-BR": "Card de produto" },
  summary: {
    en: "A product card with an image without a text alternative, a skipped heading level, a pale price and an icon button made from a div.",
    "pt-BR": "Card de produto com imagem sem texto alternativo, nível de título pulado, preço com pouco contraste e botão de ícone feito com div.",
  },
  html: `<article class="card">
  <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='160'%3E%3Crect width='280' height='160' fill='%23d9e2ec'/%3E%3Ccircle cx='140' cy='80' r='40' fill='%2390a4b8'/%3E%3C/svg%3E" width="280" height="160">
  <h3>Example ceramic mug</h3>
  <h6>Handmade, 350 ml</h6>
  <div class="rating" role="img">
    <span>★</span><span>★</span><span>★</span><span>★</span><span>☆</span>
  </div>
  <p class="price">$18.00</p>
  <div class="add" role="button" tabindex="0">
    <svg width="20" height="20" viewBox="0 0 20 20"><path d="M10 4v12M4 10h12" stroke="currentColor" stroke-width="2"/></svg>
  </div>
</article>`,
  css: `.card { width: 280px; font-family: system-ui, sans-serif; border: 1px solid #e5e7eb; padding: 0 0 16px; background: #ffffff; }
.card h3, .card h6, .card p, .card .rating { margin: 8px 16px; }
.card h6 { font-size: 14px; font-weight: 400; color: #4b5563; }
.card .rating { color: #f5b301; }
.card .price { color: #a3a3a3; font-size: 18px; }
.card .add { display: inline-flex; margin-left: 16px; padding: 8px; background: #111827; color: #ffffff; border-radius: 50%; }`,
};

const modalDialog: Example = {
  id: "modal-dialog",
  mode: "fragment",
  origin: "fictional",
  title: { en: "Modal dialog", "pt-BR": "Janela modal" },
  summary: {
    en: "A cookie-preferences dialog with no accessible name, an invalid ARIA value, an unlabeled checkbox, a positive tabindex and an icon-only close button.",
    "pt-BR": "Janela de preferências de cookies sem nome acessível, valor ARIA inválido, checkbox sem rótulo, tabindex positivo e botão de fechar só com ícone.",
  },
  html: `<div class="backdrop">
  <div class="dialog" role="dialog" aria-modal="yes">
    <button class="close">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2"/></svg>
    </button>
    <p class="title">Cookie preferences</p>
    <p>Choose which optional cookies Example Bank may use.</p>
    <div class="option">
      <input type="checkbox" id="analytics">
      <span>Analytics cookies</span>
    </div>
    <button class="primary" tabindex="3">Save choices</button>
  </div>
</div>`,
  css: `.backdrop { position: relative; min-height: 360px; background: rgba(15, 23, 42, 0.6); display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; }
.dialog { position: relative; width: 360px; padding: 24px; background: #ffffff; border-radius: 8px; }
.close { position: absolute; top: 12px; right: 12px; background: none; border: 0; }
.title { font-size: 20px; font-weight: 600; margin-top: 0; }
.option { display: flex; gap: 8px; align-items: center; margin: 16px 0; }
.primary { background: #0f766e; color: #ffffff; border: 0; padding: 10px 16px; border-radius: 6px; }`,
};

const fullPage: Example = {
  id: "full-page",
  mode: "page",
  origin: "fictional",
  title: { en: "Complete page", "pt-BR": "Página completa" },
  summary: {
    en: "A small event page with no language, no title, no main landmark, an empty heading, a link with no text, a faint footer and zoom disabled.",
    "pt-BR": "Página de evento sem idioma, sem título, sem landmark principal, com título vazio, link sem texto, rodapé com pouco contraste e zoom bloqueado.",
  },
  html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <style>
    body { margin: 0; font-family: Georgia, serif; color: #1f2937; }
    .top { padding: 16px 32px; background: #f3f4f6; }
    .content { padding: 32px; max-width: 640px; }
    .footer { padding: 16px 32px; color: #c4c4c4; background: #ffffff; font-size: 13px; }
  </style>
</head>
<body>
  <div class="top">
    <a href="#"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='32'%3E%3Crect width='120' height='32' rx='6' fill='%23334155'/%3E%3C/svg%3E" width="120" height="32"></a>
  </div>
  <div class="content">
    <h1>Example City Book Fair</h1>
    <h2></h2>
    <p>Three days of readings, workshops and second-hand stalls in the old market hall.</p>
    <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='240'%3E%3Crect width='600' height='240' fill='%23e5e7eb'/%3E%3C/svg%3E" width="600" height="240">
    <p>Entry is free. <a href="#">Read more</a></p>
  </div>
  <div class="footer">© Example City Book Fair. All names on this page are fictional.</div>
</body>
</html>`,
  css: "",
};

export const fictionalExamples: Example[] = [signupForm, navigationMenu, productCard, modalDialog, fullPage];
