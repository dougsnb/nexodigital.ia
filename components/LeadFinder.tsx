
import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { searchPlaces } from '../services/serperService';
import { generateLeadPitch } from '../services/geminiService';
import { calculateLeadScore, analyzeSiteStatus } from '../utils/leadLogic';
import { Lead, PitchDeck, PlanTier } from '../types';
import { PLANS } from '../constants';

interface LeadFinderProps {
    onBack?: () => void;
    currentPlan: PlanTier;
    onUpgrade: () => void;
}

interface FilterState {
    website: 'all' | 'with' | 'without' | 'weak';
    minRating: number;
    hasPhone: boolean;
    maxDistanceKm: number; 
}

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const LeadCard = memo(({ 
    lead, 
    index, 
    pitch, 
    isGeneratingPitch, 
    onGeneratePitch, 
    userCoords, 
    category,
    currentPlan,
    onUpgrade
}: { 
    lead: Lead; 
    index: number; 
    pitch?: PitchDeck; 
    isGeneratingPitch?: boolean; 
    onGeneratePitch: (idx: number, lead: Lead) => void;
    userCoords: {lat: number, lng: number} | null;
    category: string;
    currentPlan: PlanTier;
    onUpgrade: () => void;
}) => {
    const [activeTab, setActiveTab] = useState<'whatsapp' | 'email' | 'phone'>('whatsapp');
    const formatPhone = (phone?: string) => phone || "---";

    const limits = PLANS[currentPlan];
    
    // Check if the tab is allowed in the current plan
    const isTabLocked = (tab: 'whatsapp' | 'email' | 'phone') => !limits.pitchChannels.includes(tab);

    const getDistanceDisplay = () => {
        if (!userCoords || typeof lead.latitude !== 'number' || typeof lead.longitude !== 'number') return null;
        const d = calculateDistance(userCoords.lat, userCoords.lng, lead.latitude, lead.longitude);
        return d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`;
    };

    const distanceDisplay = getDistanceDisplay();

    // Estilização dinâmica baseada no status
    let statusConfig = {
        color: 'cyan',
        label: 'Website Ativo',
        bg: 'bg-black/40',
        border: 'border-cyan-500/20 hover:border-cyan-500',
        shadow: 'hover:shadow-[0_0_30px_-5px_rgba(6,182,212,0.3)]',
        badgeBg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
    };

    if (lead.status === 'NO_SITE') {
        statusConfig = {
            color: 'red',
            label: '⚠ Sem Presença Digital',
            bg: 'bg-black/40',
            border: 'border-red-500/30 hover:border-red-500',
            shadow: 'hover:shadow-[0_0_30px_-5px_rgba(239,68,68,0.3)]',
            badgeBg: 'bg-red-500/10 border-red-500 text-red-400 shadow-red-900/40 animate-pulse'
        };
    } else if (lead.status === 'WEAK_SITE') {
        statusConfig = {
            color: 'orange',
            label: '⚠️ Site Fraco/Gratuito',
            bg: 'bg-black/40',
            border: 'border-orange-500/30 hover:border-orange-500',
            shadow: 'hover:shadow-[0_0_30px_-5px_rgba(249,115,22,0.3)]',
            badgeBg: 'bg-orange-500/10 border-orange-500 text-orange-400'
        };
    }

    const scoreColor = (lead.score || 0) > 70 ? 'text-green-400' : (lead.score || 0) > 40 ? 'text-yellow-400' : 'text-gray-400';

    return (
        <div className={`relative group p-6 rounded-2xl border transition-all duration-500 overflow-hidden flex flex-col ${statusConfig.bg} ${statusConfig.border} ${statusConfig.shadow}`}>
            
            <div className="absolute top-0 right-0 p-4">
                 <div className="flex flex-col items-end">
                    <span className={`text-2xl font-black font-mono leading-none ${scoreColor}`}>
                        {lead.score || 0}
                    </span>
                    <span className="text-[9px] uppercase tracking-widest text-gray-500">Pontuação</span>
                 </div>
            </div>

            <div className={`absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-10 transition-opacity duration-500 pointer-events-none from-${statusConfig.color}-500/10 to-transparent`}></div>

            <div className="relative z-10 flex justify-between items-start mb-4 pr-16">
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border shadow-lg ${statusConfig.badgeBg}`}>
                    {statusConfig.label}
                </div>
            </div>

            <div className="relative z-10 mb-4 pr-12">
                <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-white text-xl leading-tight truncate group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-400 transition-all flex-1 min-w-0">
                        {lead.title}
                    </h3>
                    {lead.website && (
                         <a 
                            href={lead.website}
                            target="_blank"
                            rel="noreferrer"
                            className="flex-shrink-0 p-2 rounded-lg bg-indigo-500/20 text-indigo-300 hover:text-white hover:bg-indigo-500 hover:scale-105 transition-all shadow-lg border border-indigo-500/30"
                            title="Visitar Site"
                         >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                         </a>
                    )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                     {distanceDisplay && (
                        <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-1.5 py-0.5 rounded">{distanceDisplay}</span>
                    )}
                    <p className="text-xs text-gray-400 font-mono truncate">{lead.category || category} // {lead.address}</p>
                </div>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-3 mb-6">
                <div className="bg-[#0f0f12] p-3 rounded-lg border border-white/5">
                    <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Contato</p>
                    <p className="text-xs text-indigo-300 font-mono truncate">{formatPhone(lead.phoneNumber)}</p>
                </div>
                <div className="bg-[#0f0f12] p-3 rounded-lg border border-white/5">
                    <p className="text-[9px] text-gray-500 uppercase tracking-widest mb-1">Reputação</p>
                    <p className="text-xs text-yellow-400 font-mono">
                        {lead.rating ? `★ ${lead.rating} (${lead.userReviewCount})` : 'N/A'}
                    </p>
                </div>
            </div>

            <div className="relative z-10 mt-auto">
                {!pitch ? (
                    // Botão de Gerar Pitch aparece para NO_SITE e WEAK_SITE, ou se o usuário quiser tentar vender para OK
                    <button
                        onClick={() => onGeneratePitch(index, lead)}
                        disabled={isGeneratingPitch}
                        className={`w-full py-3 bg-gradient-to-r ${lead.status === 'OK' ? 'from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 border border-gray-500' : lead.status === 'NO_SITE' ? 'from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 shadow-red-900/20' : 'from-orange-600 to-yellow-600 hover:from-orange-500 hover:to-yellow-500 shadow-orange-900/20'} text-white text-xs font-bold rounded-lg uppercase tracking-widest transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:shadow-none`}
                    >
                        {isGeneratingPitch ? (
                            <span className="flex items-center justify-center gap-2">
                                <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                                CRIANDO ESTRATÉGIA...
                            </span>
                        ) : lead.status === 'OK' ? 'Tentar Venda (Site OK)' : '⚡ Gerar Abordagem'}
                    </button>
                ) : (
                    <div className="bg-[#0f0b1e] rounded-lg border border-white/10 overflow-hidden flex flex-col h-64">
                         {/* Tabs */}
                         <div className="flex border-b border-white/10">
                            {['whatsapp', 'email', 'phone'].map((channel: any) => (
                                <button 
                                    key={channel}
                                    onClick={() => !isTabLocked(channel) ? setActiveTab(channel) : onUpgrade()} 
                                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors relative 
                                        ${activeTab === channel ? `bg-${channel === 'whatsapp' ? 'green' : channel === 'email' ? 'blue' : 'purple'}-500/20 text-${channel === 'whatsapp' ? 'green' : channel === 'email' ? 'blue' : 'purple'}-400 border-b-2 border-${channel === 'whatsapp' ? 'green' : channel === 'email' ? 'blue' : 'purple'}-500` : 'text-gray-500 hover:text-gray-300'}
                                    `}
                                >
                                    {isTabLocked(channel) && <span className="absolute top-0 right-1 text-xs">🔒</span>}
                                    {channel === 'phone' ? 'Telefone' : channel}
                                </button>
                            ))}
                         </div>
                         
                         {/* Content */}
                         <div className="flex-1 p-3 overflow-y-auto custom-scrollbar relative">
                             {isTabLocked(activeTab) ? (
                                 <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm text-center p-4">
                                     <p className="text-gray-400 text-xs mb-2">Este script está disponível apenas no plano PRO.</p>
                                     <button onClick={onUpgrade} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded uppercase">Desbloquear Agora</button>
                                 </div>
                             ) : (
                                <p className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed select-text">
                                    {pitch[activeTab]}
                                </p>
                             )}
                         </div>
                         
                         {/* Footer Copy */}
                         <button 
                            disabled={isTabLocked(activeTab)}
                            onClick={() => navigator.clipboard.writeText(pitch[activeTab])}
                            className="w-full py-2 bg-white/5 hover:bg-white/10 text-[10px] text-gray-400 uppercase font-bold tracking-widest transition-colors border-t border-white/5 disabled:opacity-20"
                        >
                            Copiar Texto
                         </button>
                    </div>
                )}
            </div>
        </div>
    );
});


const LeadFinder: React.FC<LeadFinderProps> = ({ onBack, currentPlan, onUpgrade }) => {
    const [category, setCategory] = useState('');
    const [location, setLocation] = useState('');
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);
    const [userCoords, setUserCoords] = useState<{lat: number, lng: number} | null>(null);
    const [showFilters, setShowFilters] = useState(false);

    // Limit visible items based on Plan
    const limits = PLANS[currentPlan];
    const [visibleCount, setVisibleCount] = useState(limits.leadsLimit);

    const [filters, setFilters] = useState<FilterState>({
        website: 'all',
        minRating: 0,
        hasPhone: false,
        maxDistanceKm: 0
    });
    
    const [pitches, setPitches] = useState<Record<number, PitchDeck>>({});
    const [loadingPitch, setLoadingPitch] = useState<Record<number, boolean>>({});

    useEffect(() => {
        // Reset limit if plan changes
        setVisibleCount(PLANS[currentPlan].leadsLimit);
    }, [currentPlan]);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserCoords({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => console.log("Erro de geolocalização:", error)
            );
        }
    }, []);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!category || !location) return;

        setLoading(true);
        setLeads([]);
        setPitches({});
        // Reset limit on new search based on current plan
        setVisibleCount(PLANS[currentPlan].leadsLimit);
        
        try {
            const results = await searchPlaces(category, location);
            
            const enrichedLeads = results.map(lead => {
                const status = analyzeSiteStatus(lead.website);
                const score = calculateLeadScore({ ...lead, status }, userCoords?.lat, userCoords?.lng);
                return { ...lead, status, score };
            });

            const sortedLeads = enrichedLeads.sort((a, b) => (b.score || 0) - (a.score || 0));

            setLeads(sortedLeads);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setSearched(true);
        }
    };

    const handleGeneratePitch = useCallback((index: number, lead: Lead) => {
        setLoadingPitch(prev => ({ ...prev, [index]: true }));
        const leadCategory = lead.category || "Empresa";
        const leadAddress = lead.address || location;

        generateLeadPitch(lead.title, leadCategory, leadAddress)
            .then(pitchDeck => {
                if (pitchDeck) {
                    setPitches(prev => ({ ...prev, [index]: pitchDeck }));
                } else {
                    console.error("Falha ao gerar pitch: Retorno vazio");
                }
            })
            .catch(error => console.error("Erro no fluxo do pitch:", error))
            .finally(() => {
                setLoadingPitch(prev => ({ ...prev, [index]: false }));
            });
    }, [location]); 

    const processedLeads = useMemo(() => {
        return leads.filter(lead => {
            if (filters.website === 'without' && lead.status !== 'NO_SITE') return false;
            if (filters.website === 'weak' && lead.status !== 'WEAK_SITE') return false;
            if (filters.website === 'with' && lead.status !== 'OK') return false;
            
            if (filters.hasPhone && !lead.phoneNumber) return false;
            if (filters.minRating > 0 && (!lead.rating || lead.rating < filters.minRating)) return false;

            if (filters.maxDistanceKm > 0 && userCoords && typeof lead.latitude === 'number' && typeof lead.longitude === 'number') {
                const dist = calculateDistance(
                    userCoords.lat, userCoords.lng,
                    lead.latitude, lead.longitude
                );
                if (dist > filters.maxDistanceKm) return false;
            }

            return true;
        });
    }, [leads, filters, userCoords]);

    const visibleLeads = useMemo(() => {
        return processedLeads.slice(0, visibleCount);
    }, [processedLeads, visibleCount]);

    const handleLoadMore = () => {
        if (!limits.canLoadMoreLeads) {
            onUpgrade();
            return;
        }
        setVisibleCount(prev => prev + 15);
    };

    return (
        <div className="flex flex-col h-full animate-fadeIn w-full">
            {/* Header Clean */}
            <header className="flex justify-between items-end mb-8 border-b border-white/10 pb-6">
                <div>
                    <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-red-400 tracking-tight">Caçador de Leads</h2>
                    <p className="text-pink-100/60 text-sm mt-1">Scanner de mercado com pontuação inteligente</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                     <button onClick={onUpgrade} className={`px-3 py-1 rounded border text-[10px] font-mono uppercase tracking-widest ${currentPlan === 'FREE' ? 'bg-gray-800 border-gray-600 text-gray-400' : 'bg-indigo-900 border-indigo-500 text-white'}`}>
                        Plano: <span className="font-bold">{currentPlan}</span>
                     </button>
                    <button 
                        onClick={onBack}
                        className="text-sm font-mono text-gray-400 hover:text-white transition-colors"
                    >
                        [ VOLTAR AO MENU ]
                    </button>
                </div>
            </header>

            {/* Search Bar */}
            <div className="bg-[#0f0b1e]/80 backdrop-blur-md rounded-2xl border border-white/10 shadow-[0_0_30px_-10px_rgba(236,72,153,0.3)] p-6 mb-10">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                        <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2">Nicho Alvo</label>
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="Ex: Pizzaria, Clínica..."
                            className="w-full bg-[#050505] border border-white/10 rounded-xl p-4 text-white focus:border-pink-500 focus:shadow-[0_0_15px_rgba(236,72,153,0.3)] transition-all outline-none"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2">Raio de Operação</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="Ex: São Paulo, Centro..."
                            className="w-full bg-[#050505] border border-white/10 rounded-xl p-4 text-white focus:border-pink-500 focus:shadow-[0_0_15px_rgba(236,72,153,0.3)] transition-all outline-none"
                        />
                    </div>
                    <div className="flex items-end gap-3">
                         <button
                            type="submit"
                            disabled={loading || !category || !location}
                            className="h-[58px] px-8 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-500 hover:to-red-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:shadow-none uppercase tracking-wider"
                        >
                            {loading ? 'VARRENDO...' : 'INICIAR SCAN'}
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowFilters(!showFilters)}
                            className={`h-[58px] w-[58px] flex items-center justify-center rounded-xl border transition-colors ${showFilters ? 'bg-white/10 border-white/30 text-white' : 'bg-[#050505] border-white/10 text-gray-500 hover:text-white hover:border-white/30'}`}
                        >
                            ⚙
                        </button>
                    </div>
                </form>

                {/* Filter Panel */}
                 <div className={`overflow-hidden transition-all duration-300 ${showFilters ? 'max-h-40 pt-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-6 border-t border-white/5">
                        <div>
                             <label className="text-[10px] uppercase font-bold text-gray-500 block mb-2">Filtro de Site</label>
                             <select 
                                value={filters.website}
                                onChange={(e) => setFilters(f => ({...f, website: e.target.value as any}))}
                                className="w-full bg-[#050505] border border-white/10 rounded-lg text-xs p-3 text-gray-300 focus:border-pink-500 outline-none"
                            >
                                <option value="all">Mostrar Tudo</option>
                                <option value="without">🚨 Sem Site (Oportunidades)</option>
                                <option value="weak">⚠️ Sites Fracos (Wix/Gratuito)</option>
                                <option value="with">✅ Com Site Profissional</option>
                            </select>
                        </div>
                        <div>
                             <label className="text-[10px] uppercase font-bold text-gray-500 block mb-2">Distância (GPS)</label>
                             <div className="flex items-center gap-3">
                                <input 
                                    type="range" min="0" max="50" step="1"
                                    value={filters.maxDistanceKm}
                                    disabled={!userCoords}
                                    onChange={(e) => setFilters(f => ({...f, maxDistanceKm: parseInt(e.target.value)}))}
                                    className="flex-1 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-pink-500"
                                />
                                <span className="text-xs text-pink-400 w-12 text-right font-mono">{filters.maxDistanceKm === 0 ? '∞' : `${filters.maxDistanceKm}km`}</span>
                             </div>
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-3 cursor-pointer text-xs text-gray-400 group hover:text-white transition-colors">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.hasPhone ? 'bg-pink-500 border-pink-400' : 'border-gray-600 bg-black'}`}>
                                     {filters.hasPhone && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={filters.hasPhone}
                                    onChange={() => setFilters(f => ({...f, hasPhone: !f.hasPhone}))}
                                    className="hidden"
                                />
                                Apenas com Telefone
                            </label>
                        </div>
                    </div>
                 </div>
            </div>

            {searched && (
                 <div className="flex items-center gap-3 mb-6">
                    <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`}></div>
                    <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                        {loading ? 'Sincronizando satélites...' : `Alvos Identificados: ${processedLeads.length} `}
                        {!loading && currentPlan === 'FREE' && processedLeads.length > limits.leadsLimit && (
                            <span className="text-red-400 ml-2">(Mostrando apenas {limits.leadsLimit} no plano FREE)</span>
                        )}
                    </span>
                 </div>
            )}

            <div className="flex-1 pb-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleLeads.map((lead, index) => (
                        <LeadCard 
                            key={lead.cid || index}
                            index={index}
                            lead={lead}
                            pitch={pitches[index]}
                            isGeneratingPitch={loadingPitch[index]}
                            onGeneratePitch={handleGeneratePitch}
                            userCoords={userCoords}
                            category={category}
                            currentPlan={currentPlan}
                            onUpgrade={onUpgrade}
                        />
                    ))}
                    
                    {/* Upgrade Card if Limit Reached in FREE */}
                    {searched && currentPlan === 'FREE' && processedLeads.length > limits.leadsLimit && (
                         <div className="p-6 rounded-2xl border border-dashed border-indigo-500/30 bg-indigo-500/5 flex flex-col items-center justify-center text-center">
                             <div className="text-indigo-400 font-bold mb-2">Mais {processedLeads.length - limits.leadsLimit} Leads Ocultos</div>
                             <p className="text-xs text-gray-400 mb-4">O plano Free limita a visualização a {limits.leadsLimit} leads.</p>
                             <button onClick={onUpgrade} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider">Desbloquear Lista</button>
                         </div>
                    )}
                </div>

                {visibleCount < processedLeads.length && (currentPlan !== 'FREE') && (
                    <div className="mt-12 text-center">
                        <button
                            onClick={handleLoadMore}
                            className="px-8 py-3 bg-[#0f0b1e] border border-white/10 hover:border-pink-500/50 hover:text-white text-gray-400 rounded-xl text-sm font-bold uppercase tracking-widest transition-all hover:shadow-[0_0_20px_rgba(236,72,153,0.2)]"
                        >
                            Carregar Mais Dados
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadFinder;
