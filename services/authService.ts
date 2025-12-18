
import { User, PlanTier, UserRole } from "../types";
import { validateEmail } from "../utils/validators";

// ATUALIZADO PARA V3 PARA ZERAR DADOS ANTIGOS
const USERS_KEY = "nexus_users_v3";
const SESSION_KEY = "nexus_session_v3";
const OWNER_EMAIL = "douglas.braga080@gmail.com";

// Mock de Hash simples (Base64)
const mockHash = (str: string) => btoa(str).split('').reverse().join('');

const checkOwnerRule = (user: User): User => {
  if (user.email === "douglas.braga080@gmail.com") {
    return {
      ...user,
      plan: 'VITALICIO',
      role: 'OWNER'
    };
  }
  return user;
};

export const AuthService = {
  login: (email: string, password: string): { success: boolean; message?: string; user?: User } => {
    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    const user = users.find(u => u.email === email);
    
    if (!user) {
      return { success: false, message: "Usuário não encontrado." };
    }

    if (user.passwordHash !== mockHash(password)) {
      return { success: false, message: "Senha incorreta." };
    }

    // Aplica regra de vitalício para o dono
    const userWithRoles = checkOwnerRule(user);
    
    localStorage.setItem(SESSION_KEY, JSON.stringify(userWithRoles));
    return { success: true, user: userWithRoles };
  },

  register: (email: string, password: string): { success: boolean; message?: string; user?: User } => {
    // 1. Validação de E-mail Rigorosa
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
        return { success: false, message: emailValidation.message };
    }

    // 2. Validação de Senha Básica
    if (password.length < 6) {
        return { success: false, message: "A senha deve ter no mínimo 6 caracteres." };
    }

    const usersStr = localStorage.getItem(USERS_KEY);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];

    if (users.some(u => u.email === email)) {
      return { success: false, message: "Este e-mail já está cadastrado." };
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      passwordHash: mockHash(password),
      plan: 'FREE',
      role: 'USER',
      createdAt: new Date().toISOString()
    };

    // Se for o dono registrando, já salva correto
    const finalUser = checkOwnerRule(newUser);

    users.push(finalUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    // Auto login
    localStorage.setItem(SESSION_KEY, JSON.stringify(finalUser));

    return { success: true, user: finalUser };
  },

  updateUserName: (userId: string, name: string): User | null => {
    const usersStr = localStorage.getItem(USERS_KEY);
    let users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) return null;

    users[userIndex] = { ...users[userIndex], name };
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (sessionStr) {
        const sessionUser = JSON.parse(sessionStr);
        if (sessionUser.id === userId) {
            const updatedSession = { ...sessionUser, name };
            localStorage.setItem(SESSION_KEY, JSON.stringify(updatedSession));
            return updatedSession;
        }
    }

    return users[userIndex];
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;
    try {
      const user = JSON.parse(sessionStr);
      return checkOwnerRule(user);
    } catch {
      return null;
    }
  },

  upgradePlan: (user: User, plan: PlanTier) => {
    const usersStr = localStorage.getItem(USERS_KEY);
    let users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    users = users.map(u => u.id === user.id ? { ...u, plan } : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    
    const updatedUser = { ...user, plan };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
    
    return updatedUser;
  }
};
