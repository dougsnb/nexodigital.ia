
import React, { useEffect, useState } from 'react';
import { Project } from '../types';
import { dbService } from '../services/dbService';

interface ProjectHistoryProps {
  userId: string;
  onLoadProject: (project: Project) => void;
  onBack: () => void;
}

const ProjectHistory: React.FC<ProjectHistoryProps> = ({ userId, onLoadProject, onBack }) => {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    const userProjects = dbService.getUserProjects(userId);
    setProjects(userProjects);
  }, [userId]);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Tem certeza que deseja excluir este projeto?')) {
      dbService.deleteProject(id);
      setProjects(prev => prev.filter(p => p.id !== id));
    }
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="w-full animate-fadeIn pb-10">
       <header className="flex justify-between items-center mb-8 border-b border-white/10 pb-6">
            <div>
                <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400 tracking-tight">Meus Projetos</h2>
                <p className="text-blue-100/60 text-sm mt-1">Histórico de arquiteturas geradas</p>
            </div>
            <button 
                onClick={onBack}
                className="text-sm font-mono text-gray-400 hover:text-white transition-colors"
            >
                [ VOLTAR AO MENU ]
            </button>
        </header>

        {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[#0f0b1e]/50 rounded-3xl border border-white/5 border-dashed">
                <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mb-4">
                    <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <p className="text-gray-400 text-lg">Nenhum projeto salvo ainda.</p>
                <p className="text-gray-600 text-sm mt-2">Crie um novo Site ou SaaS para vê-lo aqui.</p>
            </div>
        ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <div 
                        key={project.id}
                        onClick={() => onLoadProject(project)}
                        className="group relative bg-[#0a0a0f] border border-white/10 rounded-2xl p-6 cursor-pointer hover:border-indigo-500/50 hover:bg-[#0f0f16] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest border ${
                                project.type === 'SAAS' 
                                ? 'bg-purple-900/20 text-purple-400 border-purple-500/30' 
                                : 'bg-cyan-900/20 text-cyan-400 border-cyan-500/30'
                            }`}>
                                {project.type}
                            </span>
                            <button
                                onClick={(e) => handleDelete(project.id, e)}
                                className="text-gray-600 hover:text-red-400 p-1 rounded hover:bg-red-500/10 transition-colors z-10"
                                title="Excluir projeto"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                            </button>
                        </div>

                        <h3 className="text-xl font-bold text-white mb-2 line-clamp-1 group-hover:text-indigo-300 transition-colors">
                            {project.name}
                        </h3>
                        
                        <div className="space-y-2 mb-6">
                            <p className="text-xs text-gray-500 line-clamp-2">
                                {project.type === 'SITE' 
                                    ? `Nicho: ${project.data['segment'] || 'Geral'}` 
                                    : `Solução: ${project.data['solution'] || 'Geral'}`
                                }
                            </p>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-gray-500 font-mono border-t border-white/5 pt-4">
                            <span>{formatDate(project.createdAt)}</span>
                            <span className="flex items-center gap-1 group-hover:text-white transition-colors">
                                Abrir Blueprint →
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default ProjectHistory;
