# MilesGO ✈️

Assistente interno do **Time de Emissões** com IA **Google Gemini** (gratuito), focado em quatro fluxos:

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
- **@google/genai** — provedor primário (Gemini, suporta imagens)
- **Groq API** (HTTP direto) — provedor de fallback (Llama 3.3 70B)
- Sem banco de dados — base de conhecimento é lida do disco a cada requisição

---

## 🆓 100% gratuito (com fallback automático)

- **Hospedagem:** Vercel Hobby (grátis)
- **IA primária:** Google Gemini 2.0 Flash — camada gratuita de **~1.500 requisições/dia** (suporta imagens)
- **IA fallback:** Groq Llama 3.3 70B — camada gratuita de **~1.000 requisições/dia** (texto puro, ultra rápido)
- **Total combinado:** ~2.500 requisições/dia gratuitas, sem precisar de cartão.

Quando o Gemini bate o limite diário, o sistema cai automaticamente no Groq sem o usuário perceber. Quando há imagem anexada (aba Cotação), só o Gemini é usado (Groq não lê imagens).

---

## 🚀 Como rodar localmente

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar as chaves de IA (grátis, sem cartão)

#### Gemini (primário, suporta imagens)
1. Acesse: https://aistudio.google.com/app/apikey
2. Faça login com Google
3. Clique em **Create API Key**
4. Copie a chave (começa com `AIza...`)

#### Groq (fallback, texto puro)
1. Acesse: https://console.groq.com/keys
2. Faça login (pode usar Google)
3. Clique em **Create API Key**
4. Copie a chave (começa com `gsk_...`)

Copie o exemplo e cole as chaves:
```bash
cp .env.example .env.local
```

Edite `.env.local`:
```
GOOGLE_API_KEY=AIzaXXXXXXXXXXXXXXXXXXXXXXXXX
GEMINI_MODEL=gemini-2.0-flash
GROQ_API_KEY=gsk_XXXXXXXXXXXXXXXXXXXXXXXXX
GROQ_MODEL=llama-3.3-70b-versatile
```

> Você pode rodar com **só uma das chaves** (sem fallback) se preferir — basta omitir a outra.

### 3. Subir em modo dev
```bash
npm run dev
```

Acesse http://localhost:3000

---

## ☁️ Deploy na Vercel (gratuito, recomendado)

1. Acesse https://vercel.com e faça login com GitHub.
2. **Add New → Project** → selecione o repositório `Lurosa2357/claude`.
3. **Framework Preset:** Next.js (deve ser detectado automaticamente).
4. Em **Environment Variables**, adicione:
   - `GOOGLE_API_KEY` = sua chave Gemini (`AIza...`)
   - `GEMINI_MODEL` = `gemini-2.0-flash` (opcional)
   - `GROQ_API_KEY` = sua chave Groq (`gsk_...`) — habilita o fallback
   - `GROQ_MODEL` = `llama-3.3-70b-versatile` (opcional)
5. Clique em **Deploy**. Em ~2 min você terá uma URL pública.

A equipe acessa direto pela URL — sem login, sem instalar nada.

---

## 📚 Como atualizar a base de conhecimento

Cada arquivo dentro de `knowledge/` é carregado automaticamente como contexto para o Gemini.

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

> Não precisa rebuild manual nem treinar modelo: o Gemini lê o arquivo a cada conversa.

---

## 🗂️ Estrutura do projeto

```
.
├── app/
│   ├── api/chat/route.ts   # Endpoint que conversa com o Gemini
│   ├── globals.css         # Estilos Tailwind
│   ├── layout.tsx          # Layout raiz
│   └── page.tsx            # Tela do chat com seletor de abas
├── lib/
│   ├── tabs.ts             # Definição das 4 abas (compartilhado client/server)
│   ├── knowledge.ts        # Carrega arquivos .md do disco (server)
│   └── prompts.ts          # System prompts (server)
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

- A chave do Google **nunca** sai do servidor — fica em variável de ambiente.
- O Gemini Flash tem camada gratuita generosa: 15 RPM, 1.500 RPD, 1M TPM.
- Para uso intenso, é possível mudar para `gemini-2.5-pro` via `GEMINI_MODEL`.

---

## 🛠️ Próximos passos sugeridos

- [ ] Painel admin para upload de arquivos sem precisar de Git
- [ ] Streaming de resposta (mostrar texto enquanto a IA escreve)
- [ ] Suporte a imagens (envio de prints diretamente para a IA gerar a cotação)
- [ ] Histórico persistido por usuário (login)
- [ ] Integração com WhatsApp Business
