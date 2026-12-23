import type { Impact, NotEvaluatedReason, RemovedKind, ExternalResourceKind } from "@/lib/analysis/types";
import type { RuleChange } from "@/lib/summary/compare";
import type { Locale } from "./locales";

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const en = {
  languageName: "English",
  language: "Language",
  meta: {
    title: "Plainfix · Understand and fix accessibility issues",
    description: "Paste HTML and CSS, see who each accessibility problem affects, fix it and prove the fix with a new axe-core analysis.",
  },
  skipLink: "Skip to the analysis",
  switchLanguage: {
    label: "Português",
    lang: "pt-BR",
    description: "Ver em português",
  },
  empty: {
    heading: "Results appear here",
    steps: [
      "Paste HTML (and CSS, if you have it), or open an example.",
      "Say whether it is a piece of a page or a complete page.",
      "Analyse, fix what comes first, then check again to prove it worked.",
    ],
  },
  report: {
    actions: "Share the result",
    copy: "Copy as Markdown",
    copied: "Copied. Paste it into an issue, a document or a chat.",
    copyFailed: "Couldn't copy automatically. The text is selected below: copy it with Ctrl+C or ⌘C.",
    copyFallbackLabel: "Result as Markdown",
    print: "Print or save as PDF",
    title: "Plainfix accessibility report",
    generated: (date: string) => `Generated on ${date} with Plainfix.`,
    mode: { fragment: "Analysed as: a piece of a page", page: "Analysed as: a complete page" },
    whatToFix: "What to fix first",
    rule: "Rule",
    elements: "Affected elements",
    docs: "Documentation",
    moreElements: (n: number) => `…and ${n} more.`,
  },
  tagline: "Understand, fix and re-check accessibility issues in your HTML and CSS.",
  limitsNotice:
    "Automated checks do not find every problem. Zero violations does not mean a page is accessible: test with a keyboard and a screen reader too.",
  scriptsNotice:
    "Scripts are never run. Behaviour that depends on JavaScript, such as opening a menu or keeping focus inside a modal, is not checked.",

  input: {
    heading: "Your code",
    example: "Load an example",
    exampleNone: "Choose an example…",
    examplePrefix: "Example: ",
    studyPrefix: "Thesis study: ",
    modeLegend: "What did you paste?",
    modeFragment: "A piece of a page",
    modePage: "A complete page",
    modeHint: "Page-level checks (title, language, main area) only run for complete pages.",
    html: "HTML",
    css: "CSS (optional)",
    size: (size: number, max: number) => `${size.toLocaleString("en")} of ${max.toLocaleString("en")} bytes`,
    tooLarge: "Too large to analyse. Remove some code and try again.",
    analyse: "Analyse",
    recheck: "Check again",
    cancel: "Cancel",
    newBaseline: "Compare future checks with this one",
    newBaselineHint: "Use this when you are happy with this result and want to measure the next changes from here.",
    emptyHtml: "Paste some HTML first, or open an example.",
    shortcut: "Tip: Ctrl+Enter (⌘+Enter on a Mac) analyses from the code fields.",
    restore: "Restore your code",
    replacedByExample: "Your code was replaced by the example.",
    restored: "Your code is back.",
    looksLikePiece: "This looks like a piece of a page, but it will be analysed as a complete page, which adds page-level checks.",
    looksLikePage: "This looks like a complete page, but it will be analysed as a piece of a page, which skips page-level checks.",
    switchToPiece: "Analyse as a piece of a page",
    switchToPage: "Analyse as a complete page",
    backToProblem: (n: number) => (n > 0 ? `Back to problem ${n}` : "Back to the result"),
  },

  status: {
    running: "Analysing…",
    failed: "The analysis couldn't run. Try again, or reload the page.",
    loadFailed: "Couldn't load the checking engine. Check your connection and reload the page.",
    engineFailed: "The automatic check stopped with an error. Try again, or try a smaller piece of code.",
    technicalDetails: "Technical details",
    stale: "Your code changed since this analysis. Check again to update the result.",
    newCode:
      "This code is different from the code you first analysed, so a new comparison started. Edit it and check again to see before and after.",
    timeout: "The analysis took too long and was stopped. Try a smaller piece of code.",
    tooLarge: "The code is larger than the limit.",
    done: (violations: number, elements: number) =>
      violations === 0
        ? "Done. The automatic check found no problems."
        : `Done. ${plural(violations, "problem", "problems")} found in ${plural(elements, "place", "places")} on the page.`,
  },

  summary: {
    heading: "Results",
    none: "The automatic check found no problems.",
    count: (violations: number, elements: number) =>
      `${plural(violations, "problem", "problems")} in ${plural(elements, "place", "places")} on the page`,
    fixFirst: "What to fix first",
    criterion:
      "Order: severity × number of affected elements, so the most serious and widespread come first. Severity comes from axe-core: blocks people 4, very hard 3, harder 2, minor 1.",
    engine: (version: string, ms: number) => `axe-core ${version} · ${ms} ms`,
  },

  issue: {
    rankedTitle: (n: number, title: string) => `${n}. ${title}`,
    startHere: "Start here",
    elements: (n: number) => `in ${plural(n, "place", "places")}`,
    score: (weight: number, count: number, score: number) => `Priority ${score} = severity ${weight} × ${count}`,
    priority: "Position in the list",
    bestPractice: "Recommended practice, not required by the accessibility standard (WCAG)",
    expandAll: "Show all technical details",
    collapseAll: "Hide all technical details",
    who: "Who is affected",
    impact: "What happens",
    noExplanation: "There is no plain-language explanation for this problem yet. This is how axe-core describes it:",
    details: "Technical details and how to fix",
    rule: "axe-core rule",
    howToFix: "How to fix",
    before: "Example with the problem",
    after: "Fixed example",
    affected: "Affected elements",
    selector: "Selector",
    axeSays: "What axe-core found",
    axeLanguageNote: "",
    findInCode: "Find in code",
    notFound: "Couldn't find this element in your code automatically. Search for it by hand.",
    found: "Selected in the HTML field.",
    moreElements: (n: number) => `${plural(n, "more element", "more elements")} not shown.`,
    docs: "axe-core documentation for this rule",
    opensNewTab: "(opens in a new tab)",
  },

  severity: {
    critical: "Blocks people",
    serious: "Makes it very hard",
    moderate: "Makes it harder",
    minor: "Minor annoyance",
    unknown: "Severity not given",
  } satisfies Record<Impact | "unknown", string>,

  review: {
    heading: "Needs a human check",
    intro:
      "The automatic check could not decide these by itself, for example text over an image or a gradient. Look at each place and judge it yourself. They are not counted as problems.",
    none: "Nothing needs a manual check.",
    places: "Places to check",
  },

  notEvaluated: {
    heading: "Not evaluated",
    intro: "These checks did not run, so their absence from the results says nothing either way.",
    ruleNames: {
      "document-title": "Page title",
      "html-has-lang": "Page language",
      "html-lang-valid": "Valid language code",
      "html-xml-lang-mismatch": "Matching language attributes",
      "landmark-one-main": "Main area of the page",
      region: "Content inside page areas",
      "page-has-heading-one": "Main heading",
      bypass: "Way to skip repeated content",
      "meta-viewport": "Zoom allowed on phones",
      "meta-viewport-large": "Enough zoom on phones",
      "meta-refresh": "Automatic refresh or redirect",
    } as Record<string, string>,
    reasons: {
      "page-level-rule": "Only applies to a complete page. Choose “A complete page” to include it.",
      "removed-for-safety": "The markup it checks was removed for safety before the analysis.",
    } satisfies Record<NotEvaluatedReason, string>,
  },

  external: {
    heading: "External files were not loaded",
    intro:
      "For safety, nothing is loaded from outside. Results that depend on these files, like contrast over a background image or a custom font, may differ from your live page.",
    kinds: {
      image: "Image",
      stylesheet: "Stylesheet",
      font: "Font",
      media: "Audio or video",
      frame: "Embedded page",
      other: "Other file",
    } satisfies Record<ExternalResourceKind, string>,
  },

  removed: {
    heading: "Removed before the analysis",
    intro: "This content could run code or leave the page, so it was taken out. Your code in the editor is unchanged.",
    kinds: {
      script: "Scripts",
      "event-handler": "Event handlers (onclick and similar)",
      "javascript-url": "javascript: links",
      "meta-refresh": "Automatic redirect (meta refresh)",
      "meta-http-equiv": "Other http-equiv meta tags",
      base: "Base URL (<base>)",
      link: "Linked files (<link>)",
      "embedded-content": "Content of embedded frames and objects",
    } satisfies Record<RemovedKind, string>,
  },

  compare: {
    heading: "Before and after",
    intro: (time: string) => `Compared with your first analysis of this code, at ${time}.`,
    resolved: "Resolved",
    remaining: "Still there",
    new: "New",
    elements: (before: number, after: number) => `Places affected: ${before} before, ${after} now`,
    elementsLabel: "Places affected",
    before: "Before",
    now: "Now",
    modeChanged:
      "The type of code (piece of a page or complete page) changed between the two analyses, so some checks ran only once.",
    nothingYet: "Edit the code and choose “Check again” to compare.",
    changes: {
      resolved: "fixed",
      improved: "fewer places",
      unchanged: "no change",
      worse: "more places",
      new: "new",
    } satisfies Record<RuleChange, string>,
    counts: (before: number, after: number) => `${before} → ${after}`,
    noneInGroup: "None",
  },
};

export type Messages = typeof en;

const ptBR: Messages = {
  languageName: "Português (Brasil)",
  language: "Idioma",
  meta: {
    title: "Plainfix · Entenda e corrija problemas de acessibilidade",
    description: "Cole HTML e CSS, veja quem cada problema de acessibilidade afeta, corrija e prove a correção com uma nova análise do axe-core.",
  },
  skipLink: "Pular para a análise",
  switchLanguage: {
    label: "English",
    lang: "en",
    description: "View in English",
  },
  empty: {
    heading: "O resultado aparece aqui",
    steps: [
      "Cole o HTML (e o CSS, se tiver) ou abra um exemplo.",
      "Diga se é um trecho de página ou uma página completa.",
      "Analise, corrija o que vem primeiro e verifique de novo para provar que funcionou.",
    ],
  },
  report: {
    actions: "Compartilhar o resultado",
    copy: "Copiar em Markdown",
    copied: "Copiado. Cole numa issue, num documento ou num chat.",
    copyFailed: "Não foi possível copiar automaticamente. O texto está selecionado abaixo: copie com Ctrl+C ou ⌘C.",
    copyFallbackLabel: "Resultado em Markdown",
    print: "Imprimir ou salvar em PDF",
    title: "Relatório de acessibilidade do Plainfix",
    generated: (date: string) => `Gerado em ${date} com o Plainfix.`,
    mode: { fragment: "Analisado como: trecho de página", page: "Analisado como: página completa" },
    whatToFix: "O que corrigir primeiro",
    rule: "Regra",
    elements: "Elementos afetados",
    docs: "Documentação",
    moreElements: (n: number) => `…e mais ${n}.`,
  },
  tagline: "Entenda, corrija e verifique de novo problemas de acessibilidade no seu HTML e CSS.",
  limitsNotice:
    "A verificação automática não encontra todos os problemas. Zero violações não significa que a página é acessível: teste também com teclado e leitor de tela.",
  scriptsNotice:
    "Scripts nunca são executados. Comportamentos que dependem de JavaScript, como abrir um menu ou manter o foco dentro de uma janela modal, não são verificados.",

  input: {
    heading: "Seu código",
    example: "Abrir um exemplo",
    exampleNone: "Escolha um exemplo…",
    examplePrefix: "Exemplo: ",
    studyPrefix: "Estudo do TCC: ",
    modeLegend: "O que você colou?",
    modeFragment: "Um trecho de página",
    modePage: "Uma página completa",
    modeHint: "As verificações de página (título, idioma, área principal) só rodam em páginas completas.",
    html: "HTML",
    css: "CSS (opcional)",
    size: (size: number, max: number) => `${size.toLocaleString("pt-BR")} de ${max.toLocaleString("pt-BR")} bytes`,
    tooLarge: "Grande demais para analisar. Remova parte do código e tente de novo.",
    analyse: "Analisar",
    recheck: "Verificar de novo",
    cancel: "Cancelar",
    newBaseline: "Comparar as próximas verificações com esta",
    newBaselineHint: "Use quando estiver satisfeito com este resultado e quiser medir as próximas mudanças a partir daqui.",
    emptyHtml: "Cole algum HTML primeiro, ou abra um exemplo.",
    shortcut: "Dica: Ctrl+Enter (⌘+Enter no Mac) analisa a partir dos campos de código.",
    restore: "Recuperar seu código",
    replacedByExample: "Seu código foi substituído pelo exemplo.",
    restored: "Seu código voltou.",
    looksLikePiece: "Isto parece um trecho de página, mas será analisado como página completa, o que inclui verificações de página.",
    looksLikePage: "Isto parece uma página completa, mas será analisado como trecho, o que deixa de fora as verificações de página.",
    switchToPiece: "Analisar como trecho de página",
    switchToPage: "Analisar como página completa",
    backToProblem: (n: number) => (n > 0 ? `Voltar ao problema ${n}` : "Voltar ao resultado"),
  },

  status: {
    running: "Analisando…",
    failed: "Não foi possível fazer a análise. Tente de novo ou recarregue a página.",
    loadFailed: "Não foi possível carregar o mecanismo de verificação. Confira sua conexão e recarregue a página.",
    engineFailed: "A verificação automática parou com um erro. Tente de novo, ou tente um trecho menor de código.",
    technicalDetails: "Detalhes técnicos",
    stale: "Seu código mudou desde esta análise. Verifique de novo para atualizar o resultado.",
    newCode:
      "Este código é diferente do que você analisou primeiro, então uma nova comparação começou. Edite e verifique de novo para ver o antes e depois.",
    timeout: "A análise demorou demais e foi interrompida. Tente um trecho menor de código.",
    tooLarge: "O código é maior que o limite.",
    done: (violations: number, elements: number) =>
      violations === 0
        ? "Pronto. A verificação automática não encontrou problemas."
        : `Pronto. ${plural(violations, "problema encontrado", "problemas encontrados")} em ${plural(elements, "lugar", "lugares")} da página.`,
  },

  summary: {
    heading: "Resultado",
    none: "A verificação automática não encontrou problemas.",
    count: (violations: number, elements: number) =>
      `${plural(violations, "problema", "problemas")} em ${plural(elements, "lugar", "lugares")} da página`,
    fixFirst: "O que corrigir primeiro",
    criterion:
      "Ordem: gravidade × número de elementos afetados, então os mais graves e mais espalhados vêm primeiro. A gravidade vem do axe-core: impede o uso 4, dificulta muito 3, dificulta 2, incomoda pouco 1.",
    engine: (version: string, ms: number) => `axe-core ${version} · ${ms} ms`,
  },

  issue: {
    rankedTitle: (n: number, title: string) => `${n}. ${title}`,
    startHere: "Comece por aqui",
    elements: (n: number) => `em ${plural(n, "lugar", "lugares")}`,
    score: (weight: number, count: number, score: number) => `Prioridade ${score} = gravidade ${weight} × ${count}`,
    priority: "Posição na lista",
    bestPractice: "Prática recomendada, não exigida pela norma de acessibilidade (WCAG)",
    expandAll: "Mostrar todos os detalhes técnicos",
    collapseAll: "Esconder todos os detalhes técnicos",
    who: "Quem é afetado",
    impact: "O que acontece",
    noExplanation: "Ainda não há uma explicação em linguagem simples para este problema. É assim que o axe-core o descreve:",
    details: "Detalhes técnicos e como corrigir",
    rule: "Regra do axe-core",
    howToFix: "Como corrigir",
    before: "Exemplo com o problema",
    after: "Exemplo corrigido",
    affected: "Elementos afetados",
    selector: "Seletor",
    axeSays: "O que o axe-core encontrou",
    axeLanguageNote: " (mensagem do axe-core, em inglês)",
    findInCode: "Encontrar no código",
    notFound: "Não foi possível encontrar este elemento no seu código automaticamente. Procure manualmente.",
    found: "Selecionado no campo de HTML.",
    moreElements: (n: number) => `${plural(n, "elemento a mais não exibido", "elementos a mais não exibidos")}.`,
    docs: "Documentação do axe-core sobre esta regra",
    opensNewTab: "(abre em nova aba)",
  },

  severity: {
    critical: "Impede o uso",
    serious: "Dificulta muito",
    moderate: "Dificulta",
    minor: "Incomoda pouco",
    unknown: "Gravidade não informada",
  },

  review: {
    heading: "Precisa de revisão humana",
    intro:
      "A verificação automática não conseguiu decidir estes itens sozinha, por exemplo texto sobre imagem ou degradê. Olhe cada lugar e julgue você mesmo. Eles não entram na contagem de problemas.",
    none: "Nada precisa de revisão manual.",
    places: "Lugares para conferir",
  },

  notEvaluated: {
    heading: "Não avaliado",
    intro: "Estas verificações não rodaram, então a ausência delas no resultado não diz nada.",
    ruleNames: {
      "document-title": "Título da página",
      "html-has-lang": "Idioma da página",
      "html-lang-valid": "Código de idioma válido",
      "html-xml-lang-mismatch": "Atributos de idioma coerentes",
      "landmark-one-main": "Área principal da página",
      region: "Conteúdo dentro de áreas da página",
      "page-has-heading-one": "Título principal",
      bypass: "Atalho para pular conteúdo repetido",
      "meta-viewport": "Zoom permitido no celular",
      "meta-viewport-large": "Zoom suficiente no celular",
      "meta-refresh": "Atualização ou redirecionamento automático",
    },
    reasons: {
      "page-level-rule": "Só vale para uma página completa. Escolha “Uma página completa” para incluí-la.",
      "removed-for-safety": "O código que ela verifica foi removido por segurança antes da análise.",
    },
  },

  external: {
    heading: "Arquivos externos não foram carregados",
    intro:
      "Por segurança, nada é carregado de fora. Resultados que dependem destes arquivos, como contraste sobre imagem de fundo ou uma fonte própria, podem ser diferentes da sua página publicada.",
    kinds: {
      image: "Imagem",
      stylesheet: "Folha de estilo",
      font: "Fonte",
      media: "Áudio ou vídeo",
      frame: "Página incorporada",
      other: "Outro arquivo",
    },
  },

  removed: {
    heading: "Removido antes da análise",
    intro: "Este conteúdo poderia executar código ou sair da página, por isso foi retirado. O código no editor não foi alterado.",
    kinds: {
      script: "Scripts",
      "event-handler": "Eventos (onclick e parecidos)",
      "javascript-url": "Links javascript:",
      "meta-refresh": "Redirecionamento automático (meta refresh)",
      "meta-http-equiv": "Outras meta tags http-equiv",
      base: "URL base (<base>)",
      link: "Arquivos vinculados (<link>)",
      "embedded-content": "Conteúdo de frames e objetos incorporados",
    },
  },

  compare: {
    heading: "Antes e depois",
    intro: (time: string) => `Comparado com a sua primeira análise deste código, às ${time}.`,
    resolved: "Resolvidos",
    remaining: "Ainda presentes",
    new: "Novos",
    elements: (before: number, after: number) => `Lugares afetados: ${before} antes, ${after} agora`,
    elementsLabel: "Lugares afetados",
    before: "Antes",
    now: "Agora",
    modeChanged:
      "O tipo de código (trecho ou página completa) mudou entre as duas análises, então algumas verificações rodaram só uma vez.",
    nothingYet: "Edite o código e escolha “Verificar de novo” para comparar.",
    changes: {
      resolved: "corrigido",
      improved: "menos lugares",
      unchanged: "sem mudança",
      worse: "mais lugares",
      new: "novo",
    },
    counts: (before: number, after: number) => `${before} → ${after}`,
    noneInGroup: "Nenhum",
  },
};

export const messages: Record<Locale, Messages> = { en, "pt-BR": ptBR };
