# 🍔 PedeON by GATEON

Projeto de Gabriel Teodoro para a futura GATEON, em desenvolvimento. O repositório separa a apresentação do produto dos ambientes de teste:

- **`landing.html`**: apresentação pública do projeto, sem cadastro ou chamadas a serviços externos.

- **`index.html`**: protótipo demonstrativo de consumidor, restaurante, entregador e GATEON, com dados apenas no navegador (`localStorage`).
- **`painel.html`**: MVP conectado ao **Supabase**, com autenticação, cadastro de restaurantes, categorias, produtos, pedidos e alteração de status.

## Acessar localmente

Na raiz do repositório, execute `python3 -m http.server 5500` e acesse:

| Página | Endereço local |
| --- | --- |
| Apresentação | [landing.html](http://localhost:5500/landing.html) |
| Demonstração com dados no navegador | [index.html](http://localhost:5500/index.html) |
| Painel de testes conectado | [painel.html](http://localhost:5500/painel.html) |
| Planos ilustrativos | [planos.html](http://localhost:5500/planos.html) |
| ON Control | [on-control.html](http://localhost:5500/on-control.html) |

Não há endereço público da landing confirmado. Os links acima funcionam no servidor local.

O frontend usa a **chave publicável** do projeto Supabase (segura para uso público com RLS). **Nunca inclua a chave secreta/service_role no frontend**.

## Fluxo conectado

1. Criar conta com e-mail e senha; confirmar e-mail se solicitado.
2. Criar restaurante e escolher slug exclusivo.
3. Adicionar categoria e produtos com preço.
4. Na área de pedidos, selecionar o restaurante, adicionar produtos e confirmar com uma conta autenticada.
5. No painel do restaurante, consultar pedidos e atualizar o status.

O checkout chama uma função SQL que calcula os preços a partir do banco, evitando confiar nos valores enviados pelo navegador. Cada restaurante possui ID próprio, relacionamentos e políticas de segurança por usuário.

## Novidades criativas 💗

- **Meus queridinhos:** clientes autenticados podem salvar produtos favoritos, persistidos no Supabase com RLS individual.
- **Recadinho da casa:** cada restaurante pode personalizar uma mensagem de boas-vindas exibida no cardápio.
- **Filtro de favoritos:** o cliente alterna entre todo o cardápio e os produtos salvos.
- **Clube do Carinho:** contabiliza corações simbólicos por reais inteiros gastos em pedidos entregues; sem resgate ou valor monetário.
- **Mural de carinho:** clientes avaliam pedidos entregues com 1 a 5 estrelas e recados; o restaurante vê o feedback no painel.

## Banco de dados

Projeto Supabase: `PedeON-by-GATEON`. Tabelas: `restaurants`, `restaurant_members`, `categories`, `products`, `orders`, `order_items`. A pasta `supabase/migrations/` versiona alterações; consulte `supabase/README.md` antes de aplicar em outro ambiente.

## Importante: limites atuais

**Este é um MVP inicial, não um SaaS pronto para produção.** O protótipo em `index.html` não usa o banco remoto; use `painel.html` para o fluxo conectado. Ainda faltam pagamentos e assinaturas com cobrança real, cálculo de frete, logística integrada de entregadores, WhatsApp/IA em produção, relatórios financeiros completos, mesas e hospedagem pública confirmada. Alguns recursos administrativos e de estoque já têm fluxos de teste; consulte a tabela abaixo. Não há processamento de pagamentos ou envio de entregas reais. Antes de uso comercial, implementar auditoria, rate limiting, antifraude, permissões detalhadas, LGPD e testes end-to-end.

## Tecnologias

HTML, CSS, JavaScript, Supabase JS 2.x, Supabase Auth, PostgreSQL e Row Level Security.


## Módulos ON — estágio de implementação

| Módulo | Estado atual |
|---|---|
| ON Rewards | Pontos simbólicos calculados a partir de pedidos entregues; sem resgate |
| ON Levels | Bronze/Silver/Gold/Black calculados por pontos; sem benefícios automáticos |
| ON Reviews | Avaliações após entrega, armazenadas no Supabase |
| ON Deals | CRUD inicial de códigos de campanha; **não aplica descontos no checkout** |
| ON Pulse | Resumo dos últimos 60 pedidos do restaurante |
| ON Flow | Alteração de status com validação no banco |
| ON Stock | Cadastro e atualização manual de insumos com alertas de estoque baixo |
| ON Dispatch | Vinculação manual de entregador a pedido de entrega; sem rastreamento GPS |
| ON Smart | Modelos de resposta copiáveis; **não é IA nem WhatsApp integrado** |
| ON Insights | Taxa de entrega calculada nos últimos 60 pedidos; não é DRE |
| ON QR | Link compartilhável de cardápio por slug; imagem QR e pedidos de mesa pendentes |
| ON Control | Planos, simulação de comissão, consulta de faturas e revisão administrativa de solicitações com auditoria; sem cobrança automática |

**Antes de colocar em produção:** testar autenticação, permissões RLS, pedidos, avaliações e módulos com contas reais; reconciliar migrações anteriores no repositório; configurar hospedagem, pagamentos e integração WhatsApp. A integração automática GitHub–Supabase não foi habilitada por estas alterações.


## Testes automatizados

Execute `node --test tests/*.test.mjs` com Node.js 22+ na raiz do repositório. O workflow `.github/workflows/smoke.yml` executa os smoke tests em push para `main` e pull requests. São testes estáticos de sintaxe e integração dos componentes; não substituem testes de navegador, autenticação real, RLS por usuário ou checkout de ponta a ponta.

## Vitrine pública de portfólio (preparação)

A vitrine é um protótipo estático, não uma operação comercial. Ela inclui apenas a
landing e uma simulação com cardápio e pedidos fictícios. Nenhum nome, endereço,
pagamento ou progresso é coletado ou armazenado pela demonstração pública.
O painel conectado, ON Control, Supabase e as fontes externas ficam fora do pacote.
O pacote não altera a visibilidade do repositório.

Para gerar e conferir localmente (use um diretório de saída que ainda não exista):

```sh
node --test tests/*.test.mjs
node scripts/build-public-demo.mjs /tmp/pedeon-vitrine
python3 -m http.server 8000 --directory /tmp/pedeon-vitrine
```

Abra `http://localhost:8000/`. O workflow de publicação só pode ser disparado
manualmente a partir de `main` e depende de habilitar a fonte **GitHub Actions**
em **Settings → Pages**. Nenhum endereço público é indicado até a confirmação
de um deploy real. Não use Pages para hospedar o SaaS em produção.
