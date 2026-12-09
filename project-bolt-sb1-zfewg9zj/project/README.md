# Site da Sazam Tecnologia

Site institucional da **Sazam Tecnologia**, construído com HTML5, CSS3 e JavaScript moderno — sem frameworks pesados. Pronto para hospedagem convencional e publicação via GitHub.

A Sazam retorna oficialmente em **1º de janeiro de 2027**.

## Estrutura

```
sazam-site/
├── index.html          Página inicial (destaque de retorno + contagem regressiva)
├── sobre.html          História, proposta, objetivos e posicionamento
├── produtos.html       Sazam Workspace, Sazam AI e Sazam Maps
├── contato.html        Canais oficiais (Instagram e e-mail)
├── privacidade.html    Política de privacidade (LGPD)
├── termos.html         Termos de uso
├── 404.html            Página de erro personalizada
├── favicon.svg         Símbolo Five Coin
├── sitemap.xml
├── robots.txt
├── _headers            Cabeçalhos de segurança (requer suporte do servidor)
├── assets/
│   ├── css/style.css   Sistema de design (preto e branco minimalista)
│   ├── js/
│   │   ├── i18n.js     Sistema multilíngue
│   │   ├── countdown.js Contagem regressiva para 01/01/2027
│   │   ├── cookies.js  Consentimento de cookies (LGPD)
│   │   └── main.js     Navegação, animações e inicialização
│   ├── img/            Logos oficiais (SVG, sem alterações)
│   └── icons/
└── locales/            12 arquivos JSON de tradução
```

## Funcionalidades

- **Multilíngue (12 idiomas):** português (Brasil, padrão), inglês, espanhol, russo, chinês simplificado, grego, francês, alemão, italiano, japonês, árabe (RTL) e hindi. Troca sem recarregar a página; preferência salva no armazenamento local.
- **Contagem regressiva:** calculada em tempo real para 1º de janeiro de 2027 (fuso de Brasília). Ao chegar a data, é substituída por uma mensagem de retorno oficial.
- **Consentimento de cookies:** banner com aceitar todos, recusar não essenciais e personalizar categorias. Nada de rastreadores antes do consentimento. Preferência persistente e alterável pelo rodapé.
- **Acessibilidade:** navegação por teclado, contraste adequado, ARIA, `prefers-reduced-motion`, suporte a RTL.
- **SEO:** títulos e meta descriptions por página, Open Graph, sitemap.xml, robots.txt e dados estruturados de organização.

## Como executar localmente

É um site estático — abra o `index.html` diretamente no navegador, ou sirva a pasta com qualquer servidor estático. Para o ambiente de desenvolvimento com build:

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # gera a versão de produção em dist/
npm run preview  # serve a versão de produção
```

## Como hospedar

O site funciona em qualquer hospedagem estática com HTTPS. O domínio oficial é `https://sazamtecnologia.site`.

**GitHub Pages:** envie o conteúdo deste repositório e ative o Pages (branch principal, raiz). Se houver domínio personalizado, configure-o nas opções do repositório. A página 404 funciona nativamente no GitHub Pages.

**Outras opções:** Cloudflare Pages, Netlify e Vercel funcionam sem ajustes. O arquivo `_headers` aplica cabeçalhos de segurança nesses serviços (o GitHub Pages não suporta cabeçalhos personalizados — nesses casos a proteção depende do servidor).

## Segurança (limitações honestas)

Foram aplicadas boas práticas: nenhum script de terceiros além das fontes do Google, uso de `textContent` para inserção de textos (proteção contra XSS), nenhuma chave ou segredo no código, CSP e cabeçalhos sugeridos em `_headers`. Isso **não** torna o site imune a tudo; a configuração final de cabeçalhos depende do servidor de hospedagem.

## Contato oficial

- Instagram: [@sazamtecnologia](https://www.instagram.com/sazamtecnologia)
- E-mail: contato@sazamtecnologia.site

## Licença

© Sazam Tecnologia. Todos os direitos reservados. O conteúdo, a marca e o logotipo não podem ser reproduzidos sem autorização.
