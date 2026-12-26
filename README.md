# MyPizzaGood

Site de uma pizzaria: cardápio, promoções, montagem de pizza, carrinho e conta do cliente.

Feito com [Next.js 16](https://nextjs.org), React 19, TypeScript, Tailwind CSS 4, Prisma 7 e PostgreSQL no [Neon](https://neon.com).

## Como rodar

Você precisa do Node.js e de um banco PostgreSQL.

1. Instale os pacotes:

   ```bash
   npm install
   ```

2. Copie o `.env.example` para `.env` e preencha as duas URLs do banco. O `.env` tem a senha e nunca vai para o git.

3. Crie as tabelas e cadastre as pizzas iniciais:

   ```bash
   npm run db:deploy
   npm run db:seed
   ```

4. Ligue o site em http://localhost:3000:

   ```bash
   npm run dev
   ```

## Comandos

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Liga o site para desenvolver |
| `npm run build` e `npm start` | Gera e liga a versão de produção |
| `npm run lint` | Procura problemas no código |
| `npm run db:studio` | Abre uma tela para editar pizzas, preços e promoções |
| `npm run db:migrate` | Cria uma migração depois de mudar o `schema.prisma` |
| `npm run db:deploy` | Aplica as migrações no banco |
| `npm run db:seed` | Cadastra as pizzas iniciais; não duplica nem desfaz edições |

## Páginas

| Endereço | O que é |
| --- | --- |
| `/` | Home, com as pizzas em promoção |
| `/menu` | Cardápio completo |
| `/monte-sua-pizza` | Montagem: tamanho, massa e borda, sabores e finalização |
| `/carrinho` | Pedido atual (pede login) |
| `/checkout` | Endereço, forma de pagamento e situação do pedido (pede login) |
| `/minha-conta` | Perfil, pedidos feitos e endereço (pede login) |
| `/painel` | Pedidos da pizzaria (só contas com `admin` ligado) |
| `/login` e `/cadastro` | Entrar e criar conta |

## Pastas

| Pasta | O que tem |
| --- | --- |
| `app/(site)` | Páginas com cabeçalho e rodapé |
| `app/(auth)` | Login e cadastro |
| `components` | Partes visuais, separadas por assunto |
| `lib` | Regras: preços, carrinho, sessão e acesso ao banco |
| `prisma` | Tabelas, migrações e cadastro inicial |
| `public` | Imagens |

As cores do site têm nome em `app/globals.css`: `bg-cartao`, `text-amarelo`, `text-texto-suave` e outras.

## Pagamentos

PIX e cartão passam pelo [Stripe](https://stripe.com). Preencha `STRIPE_PUBLISHABLE_KEY` e `STRIPE_SECRET_KEY` no `.env` com as chaves de teste e reinicie o servidor. Sem elas, o checkout aceita só dinheiro.

- Cartão de teste: `4242 4242 4242 4242`, qualquer validade futura e qualquer CVC.
- O endereço que recebe os avisos do Stripe é `/api/stripe/webhook`. Ele usa `STRIPE_WEBHOOK_SECRET` e é necessário antes de publicar.

## Painel da pizzaria

Para liberar uma conta, rode `npm run db:studio`, abra a tabela `Usuario` e marque `admin` como `true`. Para tirar o acesso, volte para `false`.

## Ainda não funciona

- Cupom de desconto
- Recuperar senha
- Botão do WhatsApp e redes sociais

## Fotos

A origem e a licença de parte das fotos estão em [public/pizzas/CREDITOS.md](public/pizzas/CREDITOS.md).
