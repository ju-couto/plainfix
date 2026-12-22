import type { Example } from "./types";

/**
 * The two multi-step forms from the author's undergraduate thesis, converted
 * from React components to static HTML. Content is kept in Portuguese, as in
 * the original study.
 *
 * Conversion notes (also in DECISIONS.md):
 * - The three steps, originally shown one at a time with JavaScript, are shown
 *   one after another. Every field and control of every step is in the markup.
 * - Values are the initial state (empty fields, monthly billing, nothing selected).
 * - Event handlers were dropped (Plainfix does not run scripts). The study's
 *   built-in axe-core test panel, already commented out, is not included.
 * - The page shell is the same for both versions and differs from the original
 *   in two ways: a <title> was added and lang is "pt-BR" instead of "en". The
 *   study ran axe-core on <body> only, so it never checked the shell; Plainfix
 *   checks the whole page. The form markup itself is unchanged.
 * - The decorative icon in the first form came from an external icon CDN. It
 *   is replaced by an equivalent inline SVG image, still without alt text, so
 *   the original problem is kept without loading anything from outside.
 */

const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='50' height='50' viewBox='0 0 50 50'%3E%3Ccircle cx='25' cy='18' r='10' fill='%23495057'/%3E%3Cpath d='M7 46c2-10 9-15 18-15s16 5 18 15z' fill='%23495057'/%3E%3C/svg%3E";

const STEP_TITLE = "color: #495057; font-size: 11px; margin-bottom: 20px; font-weight: 500";
const FIELD_INPUT = "border: none; background-color: transparent; width: 100%; outline: none";
const PLAN_LINE = "font-weight: bold; color: #495057";

function fieldBox(width: number, fontSize: number, marginLeft: number, inputFontSize: number) {
  return `<div style="width: ${width}px; height: 40px; border: 1px solid #ced4da; background-color: #ffffff; display: inline-block; font-size: ${fontSize}px; padding: 8px 12px; border-radius: 4px;${marginLeft ? ` margin-left: ${marginLeft}px;` : ""}">
            <input type="text" value="" style="${FIELD_INPUT}; font-size: ${inputFontSize}px">
          </div>`;
}

function addOnRow(name: string, description: string, price: string, marginLeft: number, marginBottom: number) {
  return `<div style="display: flex; align-items: center; padding: 12px; border: 1px solid #ced4da; background-color: #ffffff; cursor: pointer; border-radius: 4px; margin-bottom: ${marginBottom}px;${marginLeft ? ` margin-left: ${marginLeft}px;` : ""}">
            <span style="width: 16px; height: 16px; border: 1px solid #ced4da; background-color: #ffffff; margin-right: 12px; border-radius: 2px"></span>
            <div style="flex: 1">
              <div style="font-weight: 500">${name}</div>
              <div style="font-size: 9px; color: #6c757d">${description}</div>
            </div>
            <div style="color: #007bff; font-size: 12px">${price}</div>
          </div>`;
}

const formWithoutGoodPractices: Example = {
  id: "study-form-before",
  mode: "page",
  origin: "study",
  title: {
    en: "Study: multi-step form without good practices",
    "pt-BR": "Estudo: formulário multietapas sem boas práticas",
  },
  summary: {
    en: "The version of the thesis form built without accessibility practices. In the study, axe-core found problems in four categories: contrast, text alternatives, labels and landmarks.",
    "pt-BR": "A versão do formulário do TCC feita sem práticas de acessibilidade. No estudo, o axe-core encontrou problemas em quatro categorias: contraste, texto alternativo, rótulos e landmarks.",
  },
  html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Formulário multietapas</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0">
  <div style="background-color: #ffffff; min-height: 100vh; padding: 40px 20px; font-family: Arial, sans-serif; font-size: 14px">
    <div style="background-color: #f8f9fa; padding: 30px; margin: 0 auto; max-width: 500px; border: 1px solid #e9ecef; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1)">
      <div style="color: #6c757d; font-size: 14px; margin-bottom: 20px">Passo 1 de 3</div>

      <div>
        <img src="${ICON}" style="width: 50px; height: 50px">
        <div style="${STEP_TITLE}">Informações Pessoais</div>
        <div style="margin-bottom: 15px">
          ${fieldBox(200, 11, 0, 11)}
        </div>
        <div style="margin-bottom: 15px">
          ${fieldBox(250, 11, 20, 14)}
        </div>
        <div style="margin-bottom: 25px">
          ${fieldBox(180, 14, 40, 14)}
        </div>
        <div style="text-align: right">
          <span style="color: #007bff; font-size: 11px; cursor: pointer; text-decoration: underline; padding: 8px 16px">Continuar para próxima etapa</span>
        </div>
      </div>

      <div>
        <div style="${STEP_TITLE}">Selecione seu plano</div>
        <div style="margin-bottom: 20px">
          <div style="margin-bottom: 10px">
            <span style="display: inline-block; width: 140px; padding: 8px; border: 1px solid #ced4da; background-color: #ffffff; cursor: pointer; border-radius: 4px; margin-right: 5px; text-align: left; font-size: 11px">
              <div style="${PLAN_LINE}">Básico</div>
              <div style="font-size: 11px; color: #6c757d; margin-top: 2px">Era $12, agora $9 mensal</div>
              <div style="font-size: 9px; color: #28a745; margin-top: 1px">*Oferta limitada</div>
            </span>
            <span style="display: inline-block; width: 140px; padding: 8px; border: 1px solid #ced4da; background-color: #ffffff; cursor: pointer; border-radius: 4px; text-align: left; font-size: 11px; margin-top: 15px">
              <div style="${PLAN_LINE}">Profissional</div>
              <div style="font-size: 11px; color: #6c757d; margin-top: 2px">$15/mês (melhor valor!)</div>
              <div style="font-size: 9px; color: #dc3545; margin-top: 1px">Escolha mais popular</div>
            </span>
          </div>
          <div style="margin-top: 25px; margin-left: 75px">
            <span style="display: inline-block; width: 120px; padding: 8px; border: 1px solid #ced4da; background-color: #ffffff; cursor: pointer; border-radius: 4px; text-align: center; font-size: 11px">
              <div style="${PLAN_LINE}">Avançado</div>
              <div style="font-size: 9px; color: #6c757d; margin-top: 2px">$12 por mês</div>
            </span>
          </div>
        </div>
        <div style="margin-bottom: 25px; text-align: left; margin-left: 20px">
          <div style="font-size: 12px; color: #6c757d; margin-bottom: 8px">Frequência de pagamento (alternar toggle para trocar):</div>
          <span style="margin-right: 5px; color: #6c757d; font-size: 11px">Anual (economize 20%!)</span>
          <span style="display: inline-block; width: 35px; height: 18px; background-color: #ced4da; border-radius: 9px; cursor: pointer; position: relative; margin: 0 5px">
            <span style="display: block; width: 14px; height: 14px; background-color: #ffffff; border-radius: 50%; position: absolute; top: 2px; left: 2px"></span>
          </span>
          <span style="color: #007bff; font-size: 11px">Mensal</span>
          <div style="font-size: 9px; color: #6c757d; margin-top: 5px; margin-left: 10px">* Preços mostrados são taxas mensais</div>
        </div>
        <div style="text-align: right; margin-top: 30px">
          <span style="color: #ffffff; font-size: 11px; cursor: pointer; background-color: #6c757d; padding: 8px 15px; border-radius: 4px; border: none">Prosseguir</span>
        </div>
      </div>

      <div>
        <div style="${STEP_TITLE}">Selecione Adicionais</div>
        <div style="margin-bottom: 15px">
          ${addOnRow("Serviço online", "Acesso para jogos multiplayer", "+$1/mês", 0, 10)}
          ${addOnRow("Armazenamento maior", "+1TB de armazenamento em nuvem", "+$2/mês", 15, 10)}
          ${addOnRow("Perfil personalizável", "Tema personalizado no seu perfil", "+$2/mês", 30, 25)}
        </div>
        <div style="text-align: left">
          <span style="color: #ffffff; font-size: 11px; cursor: pointer; background-color: #dc3545; padding: 10px 20px; border-radius: 4px; border: none">Enviar</span>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`,
  css: "",
};

const LABEL = "display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 8px";
const TEXT_INPUT =
  "width: 100%; padding: 12px 16px; border: 2px solid #d1d5db; border-radius: 8px; font-size: 16px; background-color: #ffffff; box-sizing: border-box";
const PRIMARY_BUTTON =
  "background-color: #2563eb; color: #ffffff; border: none; padding: 12px 24px; border-radius: 8px; font-size: 16px; font-weight: 500; cursor: pointer";
const BACK_BUTTON =
  "background-color: transparent; color: #374151; border: 2px solid #d1d5db; padding: 12px 24px; border-radius: 8px; font-size: 16px; font-weight: 500; cursor: pointer";
const H2 = "font-size: 20px; font-weight: 600; color: #2d3748";
const MUTED = "#6b7280";

interface Plan {
  id: string;
  name: string;
  description: string;
  price: number;
  features: string[];
  popular?: boolean;
}

const PLANS: Plan[] = [
  { id: "arcade", name: "Plano Básico", description: "Perfeito para jogadores casuais", price: 9, features: ["Acesso a jogos básicos", "Suporte por email", "1TB de armazenamento"] },
  { id: "pro", name: "Plano Profissional", description: "Para jogadores sérios", price: 15, features: ["Todos os jogos", "Suporte prioritário", "5TB de armazenamento", "Mods exclusivos"], popular: true },
  { id: "advanced", name: "Plano Avançado", description: "Para entusiastas", price: 12, features: ["Jogos premium", "Suporte 24/7", "3TB de armazenamento", "Beta testing"] },
];

const ADD_ONS = [
  { name: "Serviço Online", description: "Acesso a jogos multiplayer", price: 1 },
  { name: "Armazenamento Extra", description: "1TB adicional de armazenamento em nuvem", price: 2 },
  { name: "Perfil Personalizável", description: "Temas personalizados para seu perfil", price: 2 },
];

function planCard(plan: Plan, radioStyle: string) {
  const popular = plan.popular
    ? `<div style="position: absolute; top: -8px; right: 16px; background-color: #2563eb; color: #ffffff; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500">Mais Popular</div>`
    : "";
  const features = plan.features
    .map(
      (f) =>
        `<li style="margin-bottom: 0px; display: flex; align-items: center"><span style="color: #38a169; margin-right: 6px; font-size: 12px">✓</span>${f}</li>`,
    )
    .join("\n                ");
  return `<label tabindex="0" style="display: block; padding: 10px; border: 2px solid #d1d5db; border-radius: 8px; cursor: pointer; background-color: #ffffff; position: relative; outline: none">
            <input type="radio" name="plan" value="${plan.id}" style="${radioStyle}">
            ${popular}
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2px">
                <h3 style="font-size: 18px; font-weight: 600; color: #2d3748; margin: 0">${plan.name}</h3>
                <div style="text-align: right">
                  <div style="font-size: 20px; font-weight: 700; color: #2d3748">$${plan.price}</div>
                  <div style="font-size: 12px; color: ${MUTED}">/mês</div>
                </div>
              </div>
              <p style="font-size: 13px; color: ${MUTED}; margin: 0 0 2px 0">${plan.description}</p>
              <ul style="list-style: none; padding: 0; margin: 0; font-size: 13px; color: ${MUTED}">
                ${features}
              </ul>
            </div>
          </label>`;
}

function addOnCard(addOn: (typeof ADD_ONS)[number]) {
  return `<label style="display: flex; align-items: center; padding: 20px; border: 2px solid #d1d5db; border-radius: 12px; cursor: pointer; background-color: #ffffff">
            <input type="checkbox" style="width: 20px; height: 20px; margin-right: 16px; accent-color: #3182ce">
            <div style="flex: 1">
              <h3 style="font-size: 16px; font-weight: 600; color: #2d3748; margin: 0 0 4px 0">${addOn.name}</h3>
              <p style="font-size: 14px; color: ${MUTED}; margin: 0">${addOn.description}</p>
            </div>
            <div style="font-size: 16px; font-weight: 600; color: #2563eb">+$${addOn.price}/mês</div>
          </label>`;
}

function labelledInput(id: string, type: string, label: string, marginBottom: number) {
  return `<div style="margin-bottom: ${marginBottom}px">
          <label for="${id}" style="${LABEL}">${label}</label>
          <input id="${id}" type="${type}" value="" aria-invalid="false" style="${TEXT_INPUT}">
        </div>`;
}

const accessibleForm: Example = {
  id: "study-form-after",
  mode: "page",
  origin: "study",
  title: {
    en: "Study: accessible multi-step form",
    "pt-BR": "Estudo: formulário multietapas acessível",
  },
  summary: {
    en: "The version of the thesis form built with accessibility practices: labels, landmarks, headings, real buttons and sufficient contrast. In the study, axe-core found no violations.",
    "pt-BR": "A versão do formulário do TCC feita com práticas de acessibilidade: rótulos, landmarks, títulos, botões de verdade e contraste suficiente. No estudo, o axe-core não encontrou violações.",
  },
  html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <title>Formulário multietapas</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0">
  <main style="background-color: #ffffff; min-height: 100vh; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 16px; line-height: 1.5">
    <article style="background-color: #ffffff; padding: 30px; margin: 0 auto; max-width: 600px; border: 1px solid #e1e5e9; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05)">
      <section aria-label="Progresso do formulário">
        <div role="progressbar" aria-valuenow="1" aria-valuemin="1" aria-valuemax="3" aria-label="Passo 1 de 3" style="margin-bottom: 32px">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px">
            <h1 style="font-size: 24px; font-weight: 600; color: #1a202c; margin: 0">Configuração da Conta</h1>
            <span style="font-size: 14px; color: #4a5568; font-weight: 500">Passo 1 de 3</span>
          </div>
          <div style="display: flex; gap: 8px">
            <div style="flex: 1; height: 4px; background-color: #2563eb; border-radius: 2px" aria-hidden="true"></div>
            <div style="flex: 1; height: 4px; background-color: #d1d5db; border-radius: 2px" aria-hidden="true"></div>
            <div style="flex: 1; height: 4px; background-color: #d1d5db; border-radius: 2px" aria-hidden="true"></div>
          </div>
        </div>
      </section>

      <section aria-label="Informações pessoais">
        <div>
        <h2 style="${H2}; margin-bottom: 24px">Informações Pessoais</h2>
        ${labelledInput("name", "text", "Nome completo *", 24)}
        ${labelledInput("email", "email", "Endereço de email *", 24)}
        ${labelledInput("phone", "tel", "Número de telefone *", 32)}
        <div style="display: flex; justify-content: flex-end; gap: 12px">
          <button type="button" style="${PRIMARY_BUTTON}">Continuar</button>
        </div>
        </div>
      </section>

      <section aria-label="Seleção de plano">
        <div>
        <h2 style="${H2}; margin-bottom: 16px">Escolha seu Plano</h2>
        <fieldset style="border: none; margin: 0; padding: 0">
          <legend style="font-size: 14px; font-weight: 500; color: #4a5568; margin-bottom: 8px">Selecione um plano de assinatura</legend>
          <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">
          ${PLANS.slice(0, 2).map((p) => planCard(p, "position: absolute; opacity: 0; pointer-events: none")).join("\n          ")}
            </div>
          ${PLANS.slice(2).map((p) => planCard(p, "display: none")).join("\n          ")}
          </div>
        </fieldset>
        <div style="display: flex; align-items: center; justify-content: center; gap: 8px; padding: 8px; background-color: #f7fafc; border-radius: 6px; margin-bottom: 16px">
          <span style="font-size: 14px; color: #2563eb; font-weight: 500">Mensal</span>
          <button type="button" aria-label="Alternar para cobrança anual" style="width: 48px; height: 24px; background-color: #9ca3af; border: none; border-radius: 12px; cursor: pointer; position: relative">
            <div style="width: 20px; height: 20px; background-color: #ffffff; border-radius: 50%; position: absolute; top: 2px; left: 2px; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1)"></div>
          </button>
          <span style="font-size: 14px; color: ${MUTED}; font-weight: 400">Anual</span>
        </div>
        <div style="display: flex; justify-content: space-between; gap: 12px">
          <button type="button" style="${BACK_BUTTON}">Voltar</button>
          <button type="button" style="${PRIMARY_BUTTON}">Continuar</button>
        </div>
        </div>
      </section>

      <section aria-label="Adicionais opcionais">
        <div>
        <h2 style="${H2}; margin-bottom: 24px">Adicionais (Opcional)</h2>
        <p style="font-size: 16px; color: ${MUTED}; margin-bottom: 24px">Personalize sua experiência com estes serviços adicionais.</p>
        <div style="display: grid; gap: 16px; margin-bottom: 32px">
          ${ADD_ONS.map(addOnCard).join("\n          ")}
        </div>
        <div style="display: flex; justify-content: space-between; gap: 12px">
          <button type="button" style="${BACK_BUTTON}">Voltar</button>
          <button type="button" style="background-color: #15803d; color: #ffffff; border: none; padding: 12px 24px; border-radius: 8px; font-size: 16px; font-weight: 500; cursor: pointer">Finalizar</button>
        </div>
        </div>
      </section>
    </article>
  </main>
</body>
</html>`,
  css: "",
};

export const studyExamples: Example[] = [formWithoutGoodPractices, accessibleForm];
