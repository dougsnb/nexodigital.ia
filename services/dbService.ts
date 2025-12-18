
import { Project, FormData } from "../types";

// ATUALIZADO PARA V3 PARA ZERAR DADOS ANTIGOS
const PROJECTS_KEY = "nexus_projects_v3";

export const dbService = {
  /**
   * Salva um novo projeto no "Banco de Dados"
   */
  saveProject: (userId: string, type: 'SITE' | 'SAAS', data: FormData, finalPrompt: string): Project => {
    const projectsStr = localStorage.getItem(PROJECTS_KEY);
    const projects: Project[] = projectsStr ? JSON.parse(projectsStr) : [];

    const newProject: Project = {
      id: crypto.randomUUID(),
      userId,
      type,
      name: (data['name'] as string) || "Projeto Sem Nome",
      data,
      finalPrompt,
      createdAt: new Date().toISOString()
    };

    projects.push(newProject);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
    
    console.log(`[DB] Projeto ${newProject.name} salvo com sucesso para o usuário ${userId}`);
    return newProject;
  },

  /**
   * Busca projetos de um usuário específico
   */
  getUserProjects: (userId: string): Project[] => {
    const projectsStr = localStorage.getItem(PROJECTS_KEY);
    const projects: Project[] = projectsStr ? JSON.parse(projectsStr) : [];
    return projects.filter(p => p.userId === userId).sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  /**
   * Deleta um projeto
   */
  deleteProject: (projectId: string) => {
    const projectsStr = localStorage.getItem(PROJECTS_KEY);
    if (!projectsStr) return;
    
    let projects: Project[] = JSON.parse(projectsStr);
    projects = projects.filter(p => p.id !== projectId);
    
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  }
};
