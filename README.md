
# 🔮 Nexus Lab - AI Architect & Lead Hunter

> **Versão:** 3.1 (Brazilian Edition)
> **Criado por:** Nexo Digital

O **Nexus Lab** é uma suíte de ferramentas web de alta performance projetada para agências digitais, freelancers e arquitetos de software. O sistema combina **Engenharia de Prompt Avançada (Gemini AI)** com **Busca de Dados em Tempo Real (Serper/Google Maps)** para acelerar o ciclo de vendas e planejamento de projetos.

Esta versão **v3.1** introduz o sistema de **Histórico de Projetos**, interface totalmente **Responsiva (Mobile-First)** e melhorias na estabilidade do motor de IA.

---

## 🏛️ Mapa de Arquitetura

```mermaid
graph TD
    User((Usuário))
    
    subgraph Frontend [Single Page Application]
        App[App.tsx - Router & State]
        UI_Lib[Tailwind + ShadCN-ish]
        
        subgraph Views [Módulos com Lazy Loading]
            LeadHunter[Lead Finder Component]
            Architect[Site/SaaS Builder]
            History[Project History]
            Result[Result View]
        end
        
        Auth[Auth Service]
        DB[Local DB Service]
    end

    subgraph ExternalServices [APIs Externas]
        Gemini[Google Gemini AI]
        Serper[Serper.dev (Google Search)]
        Cakto[Gateway Pagamento]
    end

    User -->|Interage| App
    App -->|Roteia| Views
    
    Architect -->|Gera Prompt| Gemini
    LeadHunter -->|Busca Leads| Serper
    LeadHunter -->|Gera Pitch| Gemini
    
    App -->|Persiste Dados| DB
    DB -->|Salva| LocalStorage[(Browser Storage)]
    
    App -->|Login/Reg| Auth
    Auth -->|Valida| LocalStorage
```

---

## 🚀 Funcionalidades Principais

### 1. Autenticação & Segurança
Sistema de login robusto e amigável.
*   **Gestão de Sessão:** Persistência local segura.
*   **UX Aprimorada:** Opção de "Visualizar Senha" e validação de e-mail corporativo.
*   **Isolamento de Dados:** Cada usuário visualiza apenas seus próprios projetos e leads.

### 2. Módulo "AI Architect" (Sites & SaaS)
Um assistente inteligente que guia o usuário na definição técnica de projetos digitais.
*   **100% em Português:** Prompts e sugestões estritamente em PT-BR.
*   **Magic Input com IA (Smart PM):**
    *   **Autopreencher Seletivo:** A IA atua como um *Product Manager*, selecionando estrategicamente apenas funcionalidades essenciais para o nicho.
    *   **Aprimorar Escrita:** Transforma rascunhos simples em textos técnicos profissionais.
    *   **Pesquisa Web (Serper):** Busca tendências reais na internet para embasar as sugestões.
*   **Geração de Blueprint:** Cria um documento técnico (Markdown) otimizado para Cursor AI ou v0.dev.

### 3. Gestão de Projetos (Novo na v3.1)
Sistema completo de persistência para arquiteturas geradas.
*   **Meus Projetos:** Nova tela dedicada para listar todo o histórico de criações.
*   **Recuperação:** Permite reabrir Blueprints antigos para copiar ou baixar novamente.
*   **Gestão:** Exclusão de projetos obsoletos e visualização rápida por data e tipo.
*   **Banco de Dados Local:** Utiliza `localStorage` estruturado para salvar os dados sem necessidade de backend externo.

### 4. Módulo "Lead Hunter" (Caçador de Leads)
Ferramenta de prospecção ativa via Google Maps.
*   **Scanner de Mercado:** Busca empresas por Nicho e Localização com paginação paralela.
*   **Score de Oportunidade:** Algoritmo que pontua leads (0-100) baseado em presença digital.
*   **Detector de Presença:** Identifica "Sem Site" ou "Sites Fracos".
*   **Pitch Generator:** Cria scripts de venda (Whats/Email/Tel) personalizados para cada lead.

### 5. Interface Responsiva & Mobile (Novo na v3.1)
*   **Layout Adaptativo:** O painel se ajusta perfeitamente a Celulares, Tablets e Desktops.
*   **Menu Deslizante:** Nova Sidebar "Off-canvas" para navegação fluida em dispositivos móveis.
*   **Touch Friendly:** Botões e áreas de clique otimizados para toque.

---

## 💎 Sistema de Monetização (Simulação)

O aplicativo simula um SaaS real com bloqueios de funcionalidade baseados no nível do usuário:

| Funcionalidade | 🌱 Free (Grátis) | 🚀 Pro (R$49/mês) | 👑 Vitalício (12x R$19,90) |
| :--- | :---: | :---: | :---: |
| **Limite de Leads** | 3 por busca | 50 por busca | Ilimitado |
| **Canais de Pitch** | Apenas WhatsApp | Whats, Email, Tel | Todos |
| **Exportar Markdown** | ❌ Bloqueado | ✅ Liberado | ✅ Liberado |
| **Aprimorar Texto IA** | ❌ Bloqueado | ✅ Liberado | ✅ Liberado |
| **Histórico Projetos** | Limitado | Completo | Completo |
| **Suporte** | Comunitário | Prioritário | VIP Dedicado |

---

## 🔄 Fluxo do Sistema (User Journey)

### Fluxo A: Criação & Gestão
1.  **Wizard:** Usuário preenche os dados do Site/SaaS com ajuda da IA.
2.  **Geração:** O sistema compila o Blueprint Técnico.
3.  **Persistência:** O projeto é salvo automaticamente no banco de dados local.
4.  **Histórico:** O usuário pode acessar o menu "Meus Projetos" posteriormente para recuperar o trabalho.
5.  **Exportação:** Download em PDF, Markdown ou CSV.

### Fluxo B: Prospecção
1.  **Busca:** Define o tipo de negócio e a cidade.
2.  **Listagem:** Visualiza leads com pontuação de qualidade.
3.  **Ação:** Gera abordagem de venda e entra em contato.

---

## 🛠️ Stack Tecnológica

O projeto foi construído utilizando tecnologias modernas focadas em performance e estética:

*   **Frontend:** React 19, TypeScript.
*   **Estilização:** Tailwind CSS (Glassmorphism & Neon).
*   **IA Generativa:** Google Gemini API (`gemini-3-flash-preview`).
*   **Dados de Mercado:** Serper.dev API.
*   **Persistência:** LocalStorage Service (CRUD completo).
