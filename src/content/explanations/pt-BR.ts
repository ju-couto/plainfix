import type { ExplanationSet } from "./types";

// Escrito para o Plainfix e revisado pela autora do projeto.
// A camada 1 (title, who, impact) não deve ter termos técnicos.

export const ptBR: ExplanationSet = {
  "image-alt": {
    title: "Imagem sem texto alternativo",
    who: "Pessoas que usam leitor de tela, principalmente pessoas cegas, e qualquer pessoa cujas imagens não carregam.",
    impact: "O leitor de tela pula a imagem ou lê o nome do arquivo, e a pessoa perde o que ela mostra.",
    fix: [
      "Adicione um atributo `alt` dizendo o que a imagem comunica.",
      'Se a imagem for só decoração, use `alt=""` para o leitor de tela ignorá-la.',
      "Não comece com \"imagem de\": o leitor de tela já avisa que é uma imagem.",
    ],
    example: { before: '<img src="caneca.jpg">', after: '<img src="caneca.jpg" alt="Caneca de cerâmica vermelha, 350 ml">' },
  },
  "color-contrast": {
    title: "Texto difícil de ler sobre o fundo",
    who: "Pessoas com baixa visão ou daltonismo, muitas pessoas idosas e qualquer pessoa usando a tela sob luz forte.",
    impact: "O texto se mistura com o fundo, e a pessoa não consegue ler ou precisa se esforçar.",
    fix: [
      "Escureça o texto ou clareie o fundo (ou o contrário, num tema escuro).",
      "Texto normal precisa de contraste de pelo menos 4,5:1. Texto grande (24px, ou 18,66px em negrito) precisa de pelo menos 3:1.",
      "Os detalhes abaixo mostram o contraste atual e as cores que o axe-core encontrou.",
    ],
    example: { before: ".hint { color: #b5b5b5; }", after: ".hint { color: #595959; }" },
  },
  label: {
    title: "Campo de formulário sem nome",
    who: "Pessoas que usam leitor de tela ou controlam o computador pela voz.",
    impact:
      "O leitor de tela só diz \"campo de texto\", e a pessoa não sabe o que digitar. Quem usa comando de voz não consegue dizer o nome do campo para selecioná-lo.",
    fix: [
      "Adicione um `<label>` com o atributo `for` igual ao `id` do campo.",
      "Ou coloque o campo dentro do seu `<label>`.",
      "Placeholder não basta: ele some assim que a pessoa começa a digitar.",
    ],
    example: {
      before: '<span>Telefone</span>\n<input type="tel">',
      after: '<label for="telefone">Telefone</label>\n<input type="tel" id="telefone">',
    },
  },
  "select-name": {
    title: "Lista de opções sem nome",
    who: "Pessoas que usam leitor de tela ou controlam o computador pela voz.",
    impact: "Elas ouvem só que há uma lista de opções, sem saber sobre o que é a escolha.",
    fix: ["Adicione um `<label>` com o atributo `for` igual ao `id` do `<select>`."],
    example: {
      before: "<select>\n  <option>Semanal</option>\n</select>",
      after: '<label for="frequencia">Com que frequência?</label>\n<select id="frequencia">\n  <option>Semanal</option>\n</select>',
    },
  },
  "button-name": {
    title: "Botão sem nome",
    who: "Pessoas que usam leitor de tela ou controlam o computador pela voz.",
    impact: "O leitor de tela só diz \"botão\", e a pessoa não sabe o que ele faz. Quem usa comando de voz não consegue chamá-lo pelo nome.",
    fix: [
      "Coloque um texto visível dentro do botão.",
      'Para um botão só com ícone, adicione `aria-label` com a ação, por exemplo `aria-label="Fechar"`.',
      'Esconda o próprio ícone do leitor de tela com `aria-hidden="true"` no `<svg>`.',
    ],
    example: {
      before: '<button>\n  <svg>…</svg>\n</button>',
      after: '<button aria-label="Fechar">\n  <svg aria-hidden="true">…</svg>\n</button>',
    },
  },
  "link-name": {
    title: "Link sem texto",
    who: "Pessoas que usam leitor de tela ou controlam o computador pela voz.",
    impact: "Elas ouvem \"link\" ou um endereço da web, sem ideia de para onde ele leva.",
    fix: [
      "Coloque dentro do link um texto que diga para onde ele vai.",
      "Para um link que é só uma imagem, dê à imagem um `alt` que descreva o destino.",
      "Para um link que é só um ícone, adicione `aria-label` ao link.",
    ],
    example: {
      before: '<a href="/busca">\n  <svg>…</svg>\n</a>',
      after: '<a href="/busca" aria-label="Buscar">\n  <svg aria-hidden="true">…</svg>\n</a>',
    },
  },
  "html-has-lang": {
    title: "Idioma da página não informado",
    who: "Pessoas que usam leitor de tela e pessoas que usam tradução automática.",
    impact:
      "O leitor de tela pode ler o texto com sotaque e pronúncia errados, o que dificulta entender. Ferramentas de tradução podem errar o idioma.",
    fix: ["Adicione `lang` ao elemento `<html>` com o idioma principal da página."],
    example: { before: "<html>", after: '<html lang="pt-BR">' },
  },
  "html-lang-valid": {
    title: "Código de idioma inválido",
    who: "Pessoas que usam leitor de tela.",
    impact: "O leitor de tela não reconhece o código e pode ler o texto com a pronúncia errada.",
    fix: ["Use um código de idioma válido, como `pt-BR`, `pt`, `en` ou `en-GB`."],
    example: { before: '<html lang="portugues">', after: '<html lang="pt-BR">' },
  },
  "document-title": {
    title: "Página sem nome na aba do navegador",
    who: "Pessoas que usam leitor de tela e qualquer pessoa com muitas abas abertas.",
    impact:
      "O título é a primeira coisa que o leitor de tela anuncia e o nome que aparece na aba do navegador. Sem ele, a pessoa não sabe em que página está.",
    fix: ["Adicione um `<title>` dentro do `<head>` descrevendo a página."],
    example: { before: "<head>\n  <meta charset=\"utf-8\">\n</head>", after: "<head>\n  <meta charset=\"utf-8\">\n  <title>Cadastro – Loja Exemplo</title>\n</head>" },
  },
  region: {
    title: "Parte do conteúdo está fora das áreas da página",
    who: "Pessoas que usam leitor de tela.",
    impact:
      "Quem usa leitor de tela pula entre as áreas da página (cabeçalho, navegação, conteúdo principal, rodapé) para encontrar as coisas rápido. O que fica fora dessas áreas passa despercebido com facilidade.",
    fix: [
      "Coloque todo o conteúdo dentro de elementos de área: `<header>`, `<nav>`, `<main>`, `<aside>` ou `<footer>`.",
      "A maioria das páginas precisa de um `<main>` em volta do conteúdo principal.",
    ],
    example: {
      before: '<div class="topo">…</div>\n<div class="conteudo">…</div>',
      after: '<header class="topo">…</header>\n<main class="conteudo">…</main>',
    },
  },
  "landmark-one-main": {
    title: "Página sem área principal",
    who: "Pessoas que usam leitor de tela.",
    impact: "Elas não conseguem ir direto ao conteúdo principal e precisam passar por tudo o que vem antes.",
    fix: ["Coloque o conteúdo principal da página dentro de um único elemento `<main>`."],
    example: { before: '<div class="conteudo">…</div>', after: '<main class="conteudo">…</main>' },
  },
  "page-has-heading-one": {
    title: "Página sem título principal",
    who: "Pessoas que usam leitor de tela.",
    impact:
      "Muitas pessoas que usam leitor de tela navegam pelos títulos e procuram o título principal para achar onde o conteúdo começa. Sem ele, precisam procurar.",
    fix: ["Adicione um `<h1>` que descreva o conteúdo principal da página."],
    example: { before: '<div class="titulo">Configuração da conta</div>', after: "<h1>Configuração da conta</h1>" },
  },
  "heading-order": {
    title: "Níveis de título pulam etapas",
    who: "Pessoas que usam leitor de tela.",
    impact:
      "Os títulos funcionam como um sumário. Pular de um título de nível 3 para um de nível 6 dá a impressão de que faltam seções e deixa a estrutura confusa.",
    fix: [
      "Use os níveis em ordem: depois de `<h3>` vem `<h4>`, não `<h6>`.",
      "Se a intenção era só diminuir o texto, mantenha o nível certo e mude o tamanho no CSS.",
      "Se o texto não é um título (por exemplo, um subtítulo), use `<p>`.",
    ],
    example: { before: "<h3>Caneca de cerâmica</h3>\n<h6>Feita à mão</h6>", after: '<h3>Caneca de cerâmica</h3>\n<p class="subtitulo">Feita à mão</p>' },
  },
  "empty-heading": {
    title: "Título vazio",
    who: "Pessoas que usam leitor de tela.",
    impact: "O leitor de tela anuncia um título sem nada dentro. Isso confunde e parece conteúdo faltando.",
    fix: ["Coloque texto no título ou remova o elemento vazio."],
    example: { before: "<h2></h2>", after: "<h2>Programação</h2>" },
  },
  list: {
    title: "Lista montada de forma errada",
    who: "Pessoas que usam leitor de tela.",
    impact:
      "O leitor de tela anuncia que existe uma lista e quantos itens ela tem. Quando a lista tem outras coisas além dos itens, essa informação pode sair errada ou sumir.",
    fix: [
      "Dentro de `<ul>` ou `<ol>`, coloque só elementos `<li>`.",
      "Mova qualquer outro elemento para dentro de um `<li>`.",
    ],
    example: {
      before: '<ul>\n  <div><a href="#">Ofertas</a></div>\n</ul>',
      after: '<ul>\n  <li><a href="#">Ofertas</a></li>\n</ul>',
    },
  },
  listitem: {
    title: "Item de lista fora de uma lista",
    who: "Pessoas que usam leitor de tela.",
    impact: "O leitor de tela não consegue anunciá-lo como parte de uma lista nem dizer quantos itens existem.",
    fix: ["Coloque todo `<li>` dentro de um `<ul>` ou `<ol>`."],
    example: { before: "<div>\n  <li>Ofertas</li>\n</div>", after: "<ul>\n  <li>Ofertas</li>\n</ul>" },
  },
  "aria-hidden-focus": {
    title: "Conteúdo escondido ainda é alcançado pelo teclado",
    who: "Pessoas que usam leitor de tela junto com o teclado.",
    impact: "Elas apertam Tab e caem em algo sobre o qual o leitor de tela não diz nada, como se tivessem se perdido na página.",
    fix: [
      "Se o conteúdo deve ficar escondido para todos, use `display: none` ou o atributo `hidden`.",
      "Se deve continuar visível mas fora de uso (por exemplo, a página atrás de uma janela aberta), use o atributo `inert` no lugar de `aria-hidden`.",
      'Se o conteúdo deve ser usado, remova `aria-hidden="true"`.',
    ],
    example: {
      before: '<div aria-hidden="true">\n  <a href="#">Ofertas</a>\n</div>',
      after: '<div hidden>\n  <a href="#">Ofertas</a>\n</div>',
    },
  },
  "aria-valid-attr-value": {
    title: "Uma informação para leitores de tela tem valor inválido",
    who: "Pessoas que usam leitor de tela.",
    impact:
      "O leitor de tela não entende o valor e pode ignorá-lo ou anunciar uma informação errada. Por exemplo, uma janela pode não ser anunciada como uma janela que bloqueia o resto da página.",
    fix: [
      'Confira o valor com os valores permitidos. Por exemplo, `aria-modal` aceita só `"true"` ou `"false"`.',
      "Atributos que apontam para outros elementos, como `aria-controls`, precisam usar o `id` de um elemento que exista.",
      "Os detalhes abaixo mostram qual atributo e qual valor estão errados.",
    ],
    example: { before: '<div role="dialog" aria-modal="yes">', after: '<div role="dialog" aria-modal="true">' },
  },
  "aria-dialog-name": {
    title: "Janela sem nome",
    who: "Pessoas que usam leitor de tela.",
    impact: "Quando a janela abre, o leitor de tela diz \"caixa de diálogo\" sem dizer do que se trata.",
    fix: [
      "Dê um nome à janela com `aria-labelledby` apontando para o `id` do título visível.",
      "Ou use `aria-label` se não houver título visível.",
    ],
    example: {
      before: '<div role="dialog">\n  <p class="titulo">Preferências de cookies</p>',
      after: '<div role="dialog" aria-labelledby="titulo-janela">\n  <h2 id="titulo-janela">Preferências de cookies</h2>',
    },
  },
  tabindex: {
    title: "A ordem do teclado foi alterada manualmente",
    who: "Pessoas que usam o teclado em vez do mouse, incluindo muitas que usam leitor de tela.",
    impact: "Alguns elementos são alcançados primeiro, não importa onde estejam, e o Tab pula pela página numa ordem inesperada.",
    fix: [
      "Remova valores de `tabindex` maiores que 0.",
      'Ordene os elementos no HTML na ordem em que devem ser alcançados. Use `tabindex="0"` só para tornar alcançável um elemento personalizado.',
    ],
    example: { before: '<button tabindex="3">Salvar</button>', after: "<button>Salvar</button>" },
  },
  "meta-viewport": {
    title: "Zoom bloqueado no celular",
    who: "Pessoas com baixa visão que ampliam a tela do celular.",
    impact: "Elas não conseguem fazer o gesto de pinça para ampliar, e o texto pequeno continua ilegível.",
    fix: ["Remova `user-scalable=no` e o `maximum-scale` da meta tag viewport, ou use um `maximum-scale` de pelo menos 2."],
    example: {
      before: '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">',
      after: '<meta name="viewport" content="width=device-width, initial-scale=1">',
    },
  },
  "autocomplete-valid": {
    title: "O navegador não reconhece para que serve um campo",
    who: "Pessoas com dificuldades motoras ou de memória e qualquer pessoa preenchendo formulários no celular.",
    impact: "O navegador não reconhece o campo, não consegue preenchê-lo automaticamente e a pessoa precisa digitar tudo.",
    fix: ["Use um valor padrão de `autocomplete`, como `name`, `email`, `tel`, `street-address` ou `postal-code`."],
    example: { before: '<input type="email" autocomplete="mail">', after: '<input type="email" autocomplete="email">' },
  },
  "role-img-alt": {
    title: "Algo exibido como imagem não tem descrição",
    who: "Pessoas que usam leitor de tela.",
    impact: "É anunciado como uma imagem sem descrição, e o significado (como uma avaliação) se perde.",
    fix: ['Adicione `aria-label` dizendo o que é mostrado, por exemplo `aria-label="Nota 4 de 5"`.'],
    example: {
      before: '<div class="nota" role="img">★★★★☆</div>',
      after: '<div class="nota" role="img" aria-label="Nota 4 de 5">★★★★☆</div>',
    },
  },
  "aria-command-name": {
    title: "Algo que funciona como botão ou link não tem nome",
    who: "Pessoas que usam leitor de tela ou controlam o computador pela voz.",
    impact: "O leitor de tela só diz \"botão\" ou \"link\", e a pessoa não sabe o que ele faz.",
    fix: [
      "Prefira um `<button>` de verdade: ele funciona com teclado e leitor de tela sem código extra.",
      'Se mantiver `role="button"`, adicione um texto visível ou `aria-label`.',
      "O Plainfix não executa JavaScript, então não consegue verificar se um botão personalizado responde ao teclado.",
    ],
    example: {
      before: '<div role="button" tabindex="0">\n  <svg>…</svg>\n</div>',
      after: '<button type="button" aria-label="Adicionar ao carrinho">\n  <svg aria-hidden="true">…</svg>\n</button>',
    },
  },
  "input-image-alt": {
    title: "Botão de imagem sem texto",
    who: "Pessoas que usam leitor de tela.",
    impact: "O leitor de tela não consegue dizer o que o botão faz.",
    fix: ["Adicione um atributo `alt` que descreva a ação."],
    example: { before: '<input type="image" src="busca.png">', after: '<input type="image" src="busca.png" alt="Buscar">' },
  },
  "nested-interactive": {
    title: "Um botão ou link está dentro de outro",
    who: "Pessoas que usam leitor de tela ou o teclado.",
    impact:
      "Um botão ou link dentro de outro pode não ser anunciado nem alcançado, porque o elemento de fora é tratado como um controle só.",
    fix: [
      "Não coloque links, botões ou campos dentro de outro link ou botão.",
      "Num card clicável, deixe só o título como link e mantenha os outros controles separados.",
    ],
    example: {
      before: '<button>\n  Caneca <a href="/caneca">Detalhes</a>\n</button>',
      after: '<h3><a href="/caneca">Caneca</a></h3>\n<button>Adicionar ao carrinho</button>',
    },
  },
};
