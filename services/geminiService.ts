import { GoogleGenAI } from "@google/genai";
import { PitchDeck } from "../types";

// Função helper para inicializar o cliente Gemini apenas quando necessário.
// Updated to use process.env.API_KEY strictly as per guidelines
const getGeminiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateAutofill = async (
  currentFieldLabel: string,
  currentContext: Record<string, any>,
  projectType: 'SITE' | 'SAAS',
  serperContext: string = "",
  availableOptions: string[] = []
): Promise<string> => {
  const modelId = "gemini-3-flash-preview"; 

  const name = currentContext['name'] || "Projeto";
  const niche = currentContext['segment'] || currentContext['niche'] || "Geral";
  const language = currentContext['language'] || "Português (Brasil)";

  const prompt = `
    Contexto: ${projectType} | ${name} | ${niche} | Idioma Alvo: ${language}
    Dados Atuais: ${JSON.stringify(currentContext)}
    ${serperContext ? `Dados de Mercado (Tempo real): ${serperContext}` : ''}
    ${availableOptions.length > 0 ? `OPÇÕES VÁLIDAS: ${JSON.stringify(availableOptions)}` : ''}
    
    Tarefa: Aja como um Arquiteto de Software Sênior e Gerente de Produto.
    Preencha o campo "${currentFieldLabel}".
    
    Regras:
    1. Responda em Português (Brasil).
    2. Seja técnico mas acessível.
    3. Se for 'Stack Tecnológica', sugira a melhor combinação moderna (Ex: Next.js 14, Tailwind, Supabase/Prisma).
    4. Se for 'Funcionalidades' (texto livre), sugira 3 a 5 features "matadoras" para o nicho.
    5. Responda APENAS o conteúdo do campo.
    ${availableOptions.length > 0 ? `6. REGRA CRÍTICA PARA CHECKBOXES: Seja SELETIVO e ESTRATÉGICO. NÃO selecione todas as opções. Escolha APENAS as opções da lista "OPÇÕES VÁLIDAS" que fazem sentido real para um MVP ou lançamento inicial neste nicho específico. Retorne os valores escolhidos separados por vírgula.` : ''}
  `;

  try {
    const ai = getGeminiClient();
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text?.trim() || "";
  } catch (error) {
    console.error("Gemini Autofill Error:", error);
    return "Erro na geração.";
  }
};

export const generateImprovement = async (
  currentText: string,
  fieldLabel: string,
  projectType: 'SITE' | 'SAAS'
): Promise<string> => {
  const modelId = "gemini-3-flash-preview";

  const prompt = `
    Aja como um Editor Sênior de Tecnologia e UX Writer.
    
    Tarefa: Melhore, expanda e profissionalize o texto abaixo fornecido pelo usuário para o campo "${fieldLabel}" de um projeto do tipo ${projectType}.
    
    Texto Original: "${currentText}"
    
    Regras:
    1. Mantenha a ideia original, mas use terminologia mais profissional e técnica em Português do Brasil.
    2. Corrija erros gramaticais.
    3. Torne o texto mais persuasivo ou detalhado (conforme apropriado para o campo).
    4. Responda APENAS o texto melhorado, sem aspas ou explicações.
  `;

  try {
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text?.trim() || currentText;
  } catch (error) {
    console.error("Gemini Improve Error:", error);
    return currentText;
  }
};

export const generateFinalPrompt = async (
  data: Record<string, any>,
  projectType: 'SITE' | 'SAAS'
): Promise<string> => {
  const modelId = "gemini-3-flash-preview";

  const projectName = data['name'] || "PROJETO";
  const projectNiche = data['segment'] || data['niche'] || "NICHO";

  const prompt = `
    # CONTEXTO
    Atue como um Arquiteto de Soluções Expert (Staff Engineer) especializado em Next.js e React.
    Você deve criar um "Prompt Mestre" (Blueprint) que será utilizado por uma IA de codificação (como Cursor Composer ou v0) para gerar o projeto completo.
    
    # DADOS DO PROJETO
    - TIPO: ${projectType}
    - NOME: ${projectName}
    - NICHO: ${projectNiche}
    - ESPECIFICAÇÕES: ${JSON.stringify(data)}

    # OBJETIVO
    Gerar um documento Markdown estruturado que descreva EXATAMENTE como programar este projeto do zero, garantindo que o código gerado posteriormente seja funcional, moderno e em Português do Brasil.

    # REGRAS ESTRUTURAIS (Obrigatório seguir)
    1. **IDIOMA:** Todo o texto, documentação e comentários de código DEVEM ser em PORTUGUÊS DO BRASIL.
    2. **Stack Obrigatória:** 
       - Next.js 14+ (App Router)
       - TypeScript
       - Tailwind CSS
       - Lucide React (Ícones)
       - Shadcn/UI (Componentes visuais)
    3. **Funcionalidade Real:** O projeto não pode ser apenas visual. Deve incluir:
       - Gerenciamento de Estado (Zustand ou Context API).
       - Mock de Backend (simular chamadas de API com delay).
       - Persistência de Dados (localStorage para salvar leads, usuários, ou formulários).
    
    # FORMATO DE SAÍDA (Markdown)
    A sua resposta deve ser APENAS o documento Markdown abaixo preenchido com inteligência técnica:

    ## 1. Visão Geral do Projeto
    (Descreva o projeto ${projectName} tecnicamente em Português, explicando o problema que resolve).

    ## 2. Estrutura de Diretórios
    (Liste a árvore de arquivos src/ sugerida, incluindo pasta components, lib, hooks, services).

    ## 3. Definição de Dados (Typescript Interfaces)
    (Crie as interfaces TS para as entidades principais baseadas nas especificações).

    ## 4. Camada de Serviço (Mock API)
    (Explique como criar um arquivo 'services/api.ts' que usa localStorage para simular um banco de dados real, permitindo CRUD).

    ## 5. Instruções Passo-a-Passo para o Desenvolvedor (Cursor/v0)
    (Crie um checklist detalhado de comandos e arquivos para criar o app):
    - Passo 1: Inicialização (npx create-next-app...) e instalação de dependências.
    - Passo 2: Configuração do Shadcn/UI.
    - Passo 3: Implementação dos Hooks e Contextos.
    - Passo 4: Desenvolvimento do Layout (Header, Sidebar, Footer).
    - Passo 5: Desenvolvimento das Páginas (Home, Dashboard, etc) com interatividade real.

    ## 6. Regras de Negócio Específicas
    (Liste regras baseadas nos inputs fornecidos).

    Seja extremamente detalhista. O objetivo é copiar sua resposta e colar em um editor de código com IA para gerar o app funcional.
  `;

  try {
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    return response.text || "Erro ao gerar prompt.";
  } catch (error) {
    console.error("Gemini Final Prompt Error:", error);
    return `Erro ao gerar Blueprint: ${(error as Error).message}`;
  }
};

export const generateLeadPitch = async (
  businessName: string,
  category: string,
  location: string
): Promise<PitchDeck | null> => {
  const modelId = "gemini-3-flash-preview";
  
  const prompt = `
    Aja como um especialista em vendas B2B e copywriting.
    A empresa "${businessName}" é um(a) "${category}" localizada em "${location}".
    Esta empresa precisa de um site profissional para atrair mais clientes.
    
    Gere 3 abordagens de venda diferentes em formato JSON puro.
    NÃO use Markdown (sem \`\`\`json). Retorne APENAS o JSON bruto.
    Idioma: Português do Brasil.
    
    Estrutura do JSON:
    {
      "whatsapp": "Mensagem curta (max 3 linhas), informal, com emojis, focada em curiosidade.",
      "email": "Assunto chamativo + Corpo do email curto e direto (modelo AIDA).",
      "phone": "Script de ligação (Cold Call) de 30 segundos, focado em marcar reunião."
    }
  `;

  try {
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });
    
    let text = response.text?.trim() || "{}";
    
    // Limpeza de segurança para Markdown fencing
    text = text.replace(/```json/g, '').replace(/```/g, '');

    const startIndex = text.indexOf('{');
    const endIndex = text.lastIndexOf('}');
    
    if (startIndex !== -1 && endIndex !== -1) {
        text = text.substring(startIndex, endIndex + 1);
        return JSON.parse(text) as PitchDeck;
    } else {
        throw new Error("Formato JSON inválido retornado pela IA");
    }

  } catch (error) {
    console.error("Erro ao gerar pitch:", error);
    return null;
  }
};