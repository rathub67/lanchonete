# Lanchonete da Cidade

Site estático e completo de uma lanchonete, feito apenas com **HTML + Tailwind CSS (CDN) + JavaScript puro**. Não precisa de build, instalação de dependências ou backend.

## O que o site tem

- Página inicial com identidade visual retrô (verde-água, amarelo e creme)
- Cardápio completo com **9 categorias e 35 itens**, busca e filtros
- **Sacola funcional**: adicionar/remover itens, quantidades, cupom `CIDADE10`, taxa de entrega, frete grátis acima de R$ 60 e retirada na unidade
- **Checkout pelo WhatsApp** com resumo automático do pedido (sem gateway de pagamento)
- Formulário de **reservas** que também envia tudo pronto pelo WhatsApp
- Página de delivery, três unidades com endereço/mapa/horário, depoimentos, Instagram, FAQ e seção "Sobre"
- Layout responsivo, menu mobile, animações suaves, acessibilidade (skip link, foco, `aria-*`) e SEO (meta tags + JSON-LD)
- Dados da sacola salvos no `localStorage` (o pedido não se perde ao recarregar)

## Estrutura

```
.
├── index.html          # toda a estrutura e o visual (Tailwind)
├── app.js              # cardápio, sacola, cupom, checkout e reservas
├── favicon.svg
├── images/             # fotos locais (não dependem de links externos)
├── scripts/            # script usado para baixar as fotos (opcional)
└── README.md
```

## Como rodar localmente

Como o site usa caminhos relativos, basta abrir `index.html` no navegador. Para testar como no GitHub Pages, rode um servidor simples:

```bash
# com Node.js
npx serve .

# ou com Python
python -m http.server 4173
```

Depois acesse `http://localhost:4173` (ou a porta indicada).

## Como personalizar

### WhatsApp, entrega e cupom

Abra `app.js` e edite o objeto `CONFIG` no topo:

```js
const CONFIG = {
  whatsapp: "5511999999999", // DDI + DDD + número, só dígitos
  deliveryFee: 7.9,
  freeAbove: 60,
  couponCode: "CIDADE10",
  couponPercent: 10,
};
```

O número do WhatsApp é aplicado automaticamente em todos os links do site. Se quiser mudar o telefone exibido no rodapé/contato, edite também o texto em `index.html`.

### Itens e preços

Os itens ficam no array `PRODUCTS` em `app.js`. Cada item tem `id`, `name`, `desc`, `price`, `cat` e, opcionalmente, `tag`. As categorias ficam em `CATEGORIES`.

### Dados acadêmicos

No rodapé de `index.html`, procure por `Integrantes`, `Disciplina`, `Curso` e `Mês/Ano` e substitua os textos de exemplo pelos dados do trabalho.

### Fotos

As imagens estão em `images/` e são fotos livres do [Unsplash](https://unsplash.com/license), baixadas localmente para o site ficar autossuficiente. Você pode substituir cada arquivo mantendo o mesmo nome, ou trocar os caminhos no HTML.

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo, `lanchonete`).
2. Envie os arquivos para a branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Lanchonete da Cidade"
   git branch -M main
   git remote add origin https://github.com/SEU-USUARIO/lanchonete.git
   git push -u origin main
   ```
3. No repositório, abra **Settings → Pages**.
4. Em **Build and deployment**, selecione **Deploy from a branch**, branch `main` e pasta `/ (root)`. Salve.
5. Em alguns minutos o site fica disponível em `https://SEU-USUARIO.github.io/lanchonete/`.

O site é 100% estático, então funciona direto no GitHub Pages — sem workflow, sem build.

## Observações

- O checkout e as reservas abrem o WhatsApp com a mensagem pronta; nada é enviado automaticamente sem a confirmação do usuário.
- O cadastro de newsletter é apenas demonstrativo (front-end).
- Projeto acadêmico/demonstrativo. Nomes, endereços, telefones e avaliações são fictícios.
