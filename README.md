# 🤖 Aluforce Chat - BOB Assistente Virtual

Chat empresarial com IA integrada, mensagens de áudio, envio de arquivos e transferência para suporte humano.

![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Funcionalidades

### 💬 Chat com IA (BOB)
- Assistente virtual inteligente alimentado com a base de conhecimento da [Central de Ajuda Aluforce](https://aluforce.api.br/Ajuda/index.html)
- Respostas contextuais sobre: Vendas, Compras, Financeiro, NF-e, RH, PCP, Estoque, App, WhatsApp, Segurança e Portal
- Formatação rica com Markdown (negrito, links)

### 🎙️ Mensagens de Áudio
- Gravação de áudio direto no navegador
- Reprodução com waveform visual
- Controle de duração e player integrado

### 📎 Envio de Arquivos
- Upload de imagens (JPG, PNG, GIF, WebP)
- Upload de documentos (PDF, DOC, XLS)
- Preview de imagens com modal

### 🔄 Transferência para Suporte Humano
- Transferência automática quando o BOB não consegue ajudar
- Transferência manual pelo botão de suporte
- Fila de espera com posição
- Painel completo para agentes de suporte

### 🎨 Interface Moderna
- Design inspirado no Telegram (tema escuro)
- Totalmente responsivo (mobile-friendly)
- Indicador de digitação em tempo real
- Emoji picker integrado
- Notificações sonoras

---

## 🚀 Como Executar

### Pré-requisitos
- [Node.js](https://nodejs.org/) versão 18 ou superior

### Instalação

```bash
# 1. Instalar dependências
npm install

# 2. Iniciar o servidor
npm start
```

### Acessar

| Página | URL |
|--------|-----|
| 💬 **Chat (Usuário)** | http://localhost:3000 |
| 🎧 **Painel de Suporte** | http://localhost:3000/suporte |

---

## 📖 Como Usar

### Como Usuário
1. Acesse `http://localhost:3000`
2. Digite seu nome e clique em "Iniciar Conversa"
3. O **BOB** irá te cumprimentar automaticamente
4. Faça perguntas sobre o sistema Aluforce ERP
5. Se o BOB não conseguir ajudar, clique no ícone 🎧 para falar com o suporte

### Como Agente de Suporte
1. Acesse `http://localhost:3000/suporte`
2. Digite seu nome e entre como agente
3. Tickets aparecerão automaticamente na fila
4. Clique em "Aceitar Atendimento" para iniciar o chat

---

## 🧠 Base de Conhecimento do BOB

O BOB está alimentado com conteúdo da Central de Ajuda Aluforce, cobrindo:

| Módulo | Temas |
|--------|-------|
| 📦 Vendas | Pedidos, orçamentos, comissões, tabela de preços |
| 🛒 Compras | Pedidos de compra, cotações, fornecedores, requisições |
| 💰 Financeiro | Contas a pagar/receber, fluxo de caixa, conciliação, PIX |
| 📄 NF-e | Emissão, cancelamento, carta de correção, NFS-e Nacional |
| 👥 RH | Holerite, férias, ponto eletrônico, cadastro de funcionários |
| 🏭 PCP | Ordens de produção, apontamento, estoque, BOM |
| 📱 App/WhatsApp | Acesso mobile e integrações |
| 🔐 Segurança | Proteção de dados, LGPD, backups |
| 🌐 Portal | Portal do cliente, fornecedor e colaborador |

---

## 🏗️ Estrutura do Projeto

```
Chat/
├── server.js              # Servidor Express + Socket.IO
├── bob-knowledge.js       # Base de conhecimento da IA BOB
├── package.json           # Dependências do projeto
├── uploads/               # Arquivos e áudios enviados
├── public/
│   ├── index.html         # Interface do chat (usuário)
│   ├── support.html       # Painel de suporte (agente)
│   ├── styles.css         # Estilos do chat
│   └── app.js             # Lógica frontend do chat
└── README.md
```

---

## 🔧 Tecnologias

- **Backend:** Node.js, Express, Socket.IO
- **Frontend:** HTML5, CSS3, JavaScript Vanilla
- **Comunicação:** WebSocket (tempo real)
- **Áudio:** MediaRecorder API (WebRTC)
- **Upload:** Multer
- **Ícones:** Font Awesome 6
- **Fontes:** Google Fonts (Inter)

---

## 📄 Licença

MIT © Aluforce
