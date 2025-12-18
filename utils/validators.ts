
/**
 * Validador de E-mail Robusto para SaaS
 */

// Domínios descartáveis ou de teste proibidos
const BLOCKED_DOMAINS = [
    'test.com', 'teste.com', 'example.com', 'exemplo.com', '123.com',
    'yopmail.com', 'mailinator.com', 'guerrillamail.com', 'temp-mail.org',
    'fake.com', 'usuario.com', 'email.com', 'naotem.com'
];

// Erros de digitação comuns para alertar (Opcional: poderia bloquear)
const TYPO_DOMAINS: Record<string, string> = {
    'gmil.com': 'gmail.com',
    'gmai.com': 'gmail.com',
    'hotmial.com': 'hotmail.com',
    'hotmal.com': 'hotmail.com',
    'outlok.com': 'outlook.com'
};

export const validateEmail = (email: string): { isValid: boolean; message?: string } => {
    const cleanEmail = email.toLowerCase().trim();

    // 1. Regex Padrão RFC 5322 (Simplificado mas robusto)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    
    if (!emailRegex.test(cleanEmail)) {
        return { isValid: false, message: "Formato de e-mail inválido." };
    }

    const [user, domain] = cleanEmail.split('@');

    // 2. Validação de Domínio Bloqueado
    if (BLOCKED_DOMAINS.includes(domain)) {
        return { isValid: false, message: "Por favor, use um e-mail corporativo ou pessoal válido." };
    }

    // 3. Verificação de Typos (Sugestão de correção ou bloqueio)
    if (TYPO_DOMAINS[domain]) {
        return { isValid: false, message: `Você quis dizer @${TYPO_DOMAINS[domain]}? Verifique a digitação.` };
    }

    // 4. Regras de usuário inválido
    if (user.length < 3) {
        return { isValid: false, message: "O nome de usuário do e-mail é muito curto." };
    }
    
    // 5. Anti-spam básico (repetição de caracteres excessiva)
    if (/([a-z0-9])\1{4,}/.test(user)) {
        return { isValid: false, message: "E-mail parece suspeito (muitos caracteres repetidos)." };
    }

    return { isValid: true };
};
