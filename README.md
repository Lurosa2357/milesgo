# MilesGO ✈️

Assistente interno do **Time de Emissões** com IA Claude (Anthropic), focado em quatro fluxos:

| Aba | Função |
|---|---|
| 🗺️ **Rotas** | Mapeia rotas reais (diretas, com 1 parada e ocultas) entre dois trechos, com programas de fidelidade compatíveis. |
| 💰 **Custo do Milheiro** | Calcula o custo final em reais usando a tabela oficial. |
| ✈️ **Modelo Cotação** | Transforma prints em mensagens prontas para WhatsApp no formato padrão. |
| 💬 **Atendimento** | Responde objeções, encaminha para Alerta Inteligente / Clube de Viagens, mantém o tom da operação. |

A inteligência fica em `knowledge/*.md` (prompt principal, tabela de milheiros, objeções e tutoriais). Para atualizar a base, basta editar/adicionar arquivos lá.

---

## 📦 Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** para a UI
- **@anthropic-ai/sdk** para chamar o Claude
- Sem banco de dados — base de conhecimento é lida do disco a cada requisição

---

## 🚀 Como rodar localmente

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar a chave da Anthropic

Copie o exemplo e cole sua chave:

```bash
cp .env.example .env.local
```

Edite `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxx
ANTHROPIC_MODEL=claude-sonnet-4-5
```

> A chave é obtida em https://console.anthropic.com/ → Settings → API Keys.
> É necessário ter crédito na conta (mínimo US$ 5).

### 3. Subir em modo dev
```bash
npm run dev
```

Acesse http://localhost:3000

---

## ☁️ Deploy na Vercel (recomendado)

1. Acesse https://vercel.com e faça login com a conta GitHub.
2. Clique em **Add New → Project** e selecione o repositório `Lurosa2357/claude`.
3. Em **Environment Variables**, adicione:
   - `ANTHROPIC_API_KEY` = sua chave
   - `ANTHROPIC_MODEL` = `claude-sonnet-4-5` (opcional)
4. Clique em **Deploy**. Em poucos minutos você terá uma URL pública (ex.: `https://milesgo.vercel.app`).

A equipe acessa direto pela URL — sem precisar de ChatGPT Plus, sem instalar nada.

---

## 📚 Como atualizar a base de conhecimento

Cada arquivo dentro de `knowledge/` é carregado automaticamente como contexto para o Claude.

```
knowledge/
├── 00-prompt-milesgo.md            # Regras principais e formato de saída de cada aba
├── 01-custo-milheiro.md            # Tabela oficial de custo dos programas
├── 02-objecoes-gps.md              # Objeções relativas ao app/GPS
├── 03-objecoes-atendimento.md      # Objeções de tarifa, indisponibilidade, alertas etc.
├── 04-objecoes-cotacao-passageiro.md  # Objeções da cotação por passageiro / multidestino
└── 05-tutoriais-app.md             # Tutorial das telas de Ofertas e Alertas
```

**Para adicionar conteúdo novo:**
1. Crie um novo `.md` em `knowledge/` (ex.: `06-novos-modelos.md`).
2. Faça commit e push.
3. A Vercel reimplanta automaticamente — o novo conteúdo já entra em vigor.

> Não precisa rebuild manual nem treinar modelo: o Claude lê o arquivo a cada conversa.

---

## 🗂️ Estrutura do projeto

```
.
├── app/
│   ├── api/chat/route.ts   # Endpoint que conversa com o Claude
│   ├── globals.css         # Estilos Tailwind
│   ├── layout.tsx          # Layout raiz
│   └── page.tsx            # Tela do chat com seletor de abas
├── lib/
│   ├── knowledge.ts        # Carrega arquivos .md do disco
│   └── prompts.ts          # Definição das 4 abas + system prompts
├── knowledge/              # Base de conhecimento (markdown)
├── package.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
└── .env.example
```

---

## 🔒 Segurança e custo

- A chave da Anthropic **nunca** sai do servidor — fica em variável de ambiente.
- Custo aproximado para uso interno (Claude Sonnet 4.5): poucos dólares/mês, dependendo do volume.
- Cada chamada gasta ~5–15k tokens (sistema com base de conhecimento + resposta).
- Para reduzir custo, é possível trocar o modelo via `ANTHROPIC_MODEL` (ex.: `claude-haiku-4-5`).

---

## 🛠️ Próximos passos sugeridos

- [ ] Painel admin para upload de arquivos sem precisar de Git
- [ ] Streaming de resposta (mostrar texto enquanto a IA escreve)
- [ ] Suporte a imagens (envio de prints diretamente para a IA gerar a cotação)
- [ ] Histórico persistido por usuário (login)
- [ ] Integração com WhatsApp Business
