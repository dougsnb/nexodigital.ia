# 🔮 Nexus Lab - AI Architect & Lead Hunter

> **Versão:** 3.0 (Brazilian Edition)
> **Criado por:** Nexo Digital

O **Nexus Lab** é uma suíte de ferramentas web de alta performance projetada para agências digitais, freelancers e arquitetos de software. O sistema combina **Engenharia de Prompt Avançada (Gemini AI)** com **Busca de Dados em Tempo Real (Serper/Google Maps)** para acelerar o ciclo de vendas e planejamento de projetos.

Esta versão **v3.0** traz um reset completo da base de dados local, tradução integral para Português do Brasil (UI e IA) e melhorias significativas na experiência de autenticação.

---

## 🚀 Funcionalidades Principais

### 1. Autenticação & Segurança (Novo)
Sistema de login robusto e amigável.
*   **Gestão de Sessão:** Persistência local segura.
*   **UX Aprimorada:** Opção de "Visualizar Senha" (olho mágico) e campo de confirmação de senha no cadastro para evitar erros.
*   **Reset de Dados (v3):** Nova arquitetura de armazenamento que garante performance limpa e resolve conflitos de versões anteriores.

### 2. Módulo "AI Architect" (Sites & SaaS)
Um assistente inteligente que guia o usuário na definição técnica de projetos digitais.
*   **100% em Português:** Todos os prompts, sugestões de IA e Blueprints gerados são estritamente em PT-BR.
*   **Wizard Interativo:** Fluxo passo-a-passo para definir nicho, funcionalidades, design e tecnologia.
*   **Magic Input com IA (Smart PM):**
    *   **Autopreencher Seletivo:** A IA atua como um *Product Manager*. Em campos de múltipla escolha (checkboxes), ela não marca tudo; ela seleciona **estrategicamente** apenas o essencial para o nicho.
    *   **Aprimorar Escrita:** Transforma rascunhos simples em textos profissionais e técnicos.
    *   **Pesquisa Web (Serper):** Busca tendências reais na internet para embasar as sugestões.
*   **Geração de Blueprint (Mega-Prompt):** Gera um documento técnico completo (PRD/Markdown) otimizado para Cursor AI, v0 ou ChatGPT.

### 3. Módulo "Lead Hunter" (Caçador de Leads)
Uma ferramenta de prospecção ativa que varre o Google Maps em busca de clientes potenciais.
*   **Scanner de Mercado:** Busca empresas por Nicho e Localização com paginação paralela para volume máximo.
*   **Score de Oportunidade:** Algoritmo proprietário que pontua leads (0-100) baseado em presença digital e reputação.
*   **Detector de Presença Digital:** Identifica "Sem Site" ou "Sites Fracos" (Wix/Gratuito).
*   **Pitch Generator Blindado (Gemini):** Cria scripts de venda para WhatsApp, E-mail e Telefone totalmente em Português.

### 4. Sistema de Monetização (Simulação SaaS)
O aplicativo simula um SaaS real com bloqueios de funcionalidade baseados no nível do usuário:

| Funcionalidade | 🌱 Free (Grátis) | 🚀 Pro (R$49/mês) | 👑 Vitalício (12x R$19,90) |
| :--- | :---: | :---: | :---: |
| **Limite de Leads** | 3 por busca | 50 por busca | Ilimitado |
| **Canais de Pitch** | Apenas WhatsApp | Whats, Email, Tel | Todos |
| **Exportar Markdown** | ❌ Bloqueado | ✅ Liberado | ✅ Liberado |
| **Aprimorar Texto IA** | ❌ Bloqueado | ✅ Liberado | ✅ Liberado |
| **Carregar Mais Leads** | ❌ Bloqueado | ✅ Liberado | ✅ Liberado |
| **Suporte** | Comunitário | Prioritário | VIP Dedicado |

---

## 🔄 Fluxo do Sistema (User Journey)

### Fluxo A: Criação de Projeto (Site ou SaaS)
1.  **Home:** Usuário seleciona "Criar Site" ou "Criar SaaS".
2.  **Configuração:** O sistema apresenta um formulário sequencial traduzido.
3.  **Interação Inteligente:**
    *   Ao clicar em "Autopreencher", a IA sugere dados baseados no mercado brasileiro.
    *   Se o usuário for Free e tentar usar "Aprimorar Escrita", um modal de Upgrade aparece.
4.  **Resultado:** É exibido o "Blueprint de Engenharia" pronto para copiar e colar no Cursor/v0.

### Fluxo B: Prospecção de Clientes
1.  **Home:** Usuário seleciona "Buscar Leads".
2.  **Busca:** Define o tipo de negócio e a cidade (Ex: "Pizzaria em São Paulo").
3.  **Listagem (Paywall):**
    *   Usuários Free veem apenas os 3 primeiros leads mais relevantes.
    *   **Correção:** Selecionar o plano Free no modal apenas fecha a janela, sem redirecionar para checkout desnecessário.
4.  **Ação:** Usuário analisa o site e gera a abordagem de venda.

---

## 🛠️ Stack Tecnológica

O projeto foi construído utilizando tecnologias modernas focadas em performance e estética:

*   **Frontend:** React 19, TypeScript.
*   **Estilização:** Tailwind CSS (Design System "Glassmorphism" com efeitos Neon).
*   **IA Generativa:** Google Gemini API (`gemini-3-flash-preview`) com prompt engineering avançado em PT-BR.
*   **Dados de Mercado:** Serper.dev API (Google Search & Places Wrapper).
*   **Armazenamento:** LocalStorage (v3) simulando banco de dados.

---

## 📂 Estrutura de Arquivos

```text
/
├── components/
│   ├── AuthScreen.tsx    # Login/Registro com Toggle de Senha
│   ├── LeadFinder.tsx    # Busca de leads traduzida
│   ├── MagicInput.tsx    # Inputs com IA em PT-BR
│   ├── ResultView.tsx    # Tela final com Blueprint
│   ├── PricingModal.tsx  # Modal de planos
│   └── ...
│
├── services/
│   ├── authService.ts    # Lógica de Auth (Storage v3)
│   ├── geminiService.ts  # Prompts forçados em PT-BR
│   ├── dbService.ts      # Persistência de projetos (Storage v3)
│   └── ...
│
├── utils/
│   ├── leadLogic.ts      # Algoritmo de Scoring
│   └── validators.ts     # Validação de e-mail
│
├── App.tsx               # Gerenciador Global e Rotas
├── constants.ts          # Configurações e Textos
└── README.md             # Documentação
```

---

## 🚦 Como Configurar

Para rodar este projeto, você precisará de chaves de API válidas.

1.  **API Keys:**
    *   Obtenha uma chave no [Google AI Studio](https://aistudio.google.com/).
    *   Obtenha uma chave no [Serper.dev](https://serper.dev/).
2.  **Variáveis de Ambiente:**
    *   Atualize o arquivo `constants.ts` ou `.env` com suas chaves.

---

## 🎨 Design System

*   **Tema:** Dark Future / Cyberpunk.
*   **Cores:** Indigo (`#6366f1`), Roxo (`#a855f7`), Pink (`#ec4899`).
*   **Tipografia:** 'Outfit' (Corpo) e 'JetBrains Mono' (Dados/Código).
*   **UX:** Feedbacks visuais de carregamento, bloqueios de plano intuitivos e micro-interações.