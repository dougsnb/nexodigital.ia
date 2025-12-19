
import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { utils, writeFile } from 'xlsx';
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

// Chave para "Banco de Dados" Local de Cache de Busca
const CACHE_KEY = "nexus_lead_cache_v3";

// --- UTILS ---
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

// Exportação Profissional para Excel (.xlsx)
const exportLeadsToExcel = (leads: Lead[]) => {
    const formattedData = leads.map(l => {
        const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(l.title + ' ' + l.address)}`;
        return {
            "Empresa": l.title,
            "Telefone": l.phoneNumber || '-',
            "Website": l.website || '-',
            "Categoria": l.category || '-',
            "Endereço": l.address,
            "Nota (Google)": l.rating || 0,
            "Avaliações": l.userReviewCount || 0,
            "Status Site": l.status === 'NO_SITE' ? 'Sem Site' : l.status === 'WEAK_SITE' ? 'Site Fraco' : 'Ok',
            "Lead Score": l.score,
            "Link Google Maps": mapsLink
        };
    });

    const ws = utils.json_to_sheet(formattedData);
    ws['!cols'] = [
        { wch: 40 }, { wch: 18 }, { wch: 35 }, { wch: 25 }, 
        { wch: 50 }, { wch: 12 }, { wch: 12 }, { wch: 15 }, 
        { wch: 12 }, { wch: 60 }
    ];

    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Leads Prospectados");
    writeFile(wb, `Nexus_Leads_${new Date().toISOString().slice(0,10)}.xlsx`);
};

// --- SUB-COMPONENTS ---

const CopyButton = ({ text }: { text: string }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button 
            onClick={handleCopy}
            className={`absolute top-2 right-2 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded transition-colors flex items-center gap-1 z-10 ${copied ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-gray-400 hover:text-white hover:bg-white/20'}`}
        >
            {copied ? <><span>✓ Copiado</span></> : <><span>📋 Copiar</span></>}
        </button>
    );
};

// --- LEAD CARD (Com Pitch Inline) ---
const LeadCard = memo(({ 
    lead, 
    index, 
    pitch, 
    isGeneratingPitch, 
    onGeneratePitch, 
    category
}: { 
    lead: Lead; 
    index: number; 
    pitch?: PitchDeck; 
    isGeneratingPitch?: boolean; 
    onGeneratePitch: (idx: number, lead: Lead) => void;
    userCoords: {lat: number, lng: number} | null;
    category: string;
}) => {
    const [activeTab, setActiveTab] = useState<'whatsapp' | 'email' | 'phone'>('whatsapp');
    
    const scoreColor = (lead.score || 0) > 70 ? 'text-green-400' : (lead.score || 0) > 40 ? 'text-yellow-400' : 'text-red-400';
    const scoreRingColor = (lead.score || 0) > 70 ? 'border-green-500' : (lead.score || 0) > 40 ? 'border-yellow-500' : 'border-red-500';
    const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lead.title + ' ' + lead.address)}`;
    const whatsAppLink = lead.phoneNumber ? `https://wa.me/${lead.phoneNumber.replace(/\D/g,'')}` : null;

    return (
        <div className="relative group bg-[#0f0f16] rounded-3xl border border-white/5 hover:border-indigo-500/30 transition-all duration-300 flex flex-col overflow-hidden hover:shadow-[0_0_30px_-10px_rgba(99,102,241,0.2)]">
            {/* Header: Status + Score */}
            <div className="p-6 pb-2 flex justify-between items-start">
                <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest border bg-opacity-10 ${lead.status === 'NO_SITE' ? 'bg-red-500 border-red-500 text-red-400' : lead.status === 'WEAK_SITE' ? 'bg-orange-500 border-orange-500 text-orange-400' : 'bg-cyan-500 border-cyan-500 text-cyan-400'}`}>
                   {lead.status === 'NO_SITE' ? 'Sem Site' : lead.status === 'WEAK_SITE' ? 'Site Fraco' : 'Site Ativo'}
                </div>
                <div className={`w-12 h-12 rounded-full border-2 ${scoreRingColor} bg-black flex items-center justify-center shadow-lg`}>
                     <span className={`text-lg font-black font-mono ${scoreColor}`}>{lead.score || 0}</span>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 py-2 text-center flex-1 flex flex-col items-center">
                <h3 className="font-bold text-white text-lg leading-tight line-clamp-1 mb-1 group-hover:text-indigo-300 transition-colors" title={lead.title}>
                    {lead.title}
                </h3>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-3">{lead.category || category}</p>
                
                {/* Actions */}
                <div className="flex items-center justify-center gap-4 mt-2 mb-4">
                     <a href={whatsAppLink || '#'} target={whatsAppLink ? "_blank" : "_self"} onClick={(e) => !whatsAppLink && e.preventDefault()} className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${whatsAppLink ? 'bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500 hover:text-white' : 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed'}`} title="WhatsApp">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                     </a>
                     <a href={mapsLink} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full flex items-center justify-center border bg-[#13131f] border-white/10 text-gray-400 hover:bg-white hover:text-black transition-all" title="Google Maps">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                     </a>
                     <a href={lead.website || '#'} target={lead.website ? "_blank" : "_self"} onClick={(e) => !lead.website && e.preventDefault()} className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${lead.website ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400 hover:bg-indigo-500 hover:text-white' : 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed'}`} title="Website">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                     </a>
                </div>
            </div>

            {/* PITCH AREA - Inline Display */}
            <div className="border-t border-white/5 bg-[#0a0a0f]/50">
                {!pitch ? (
                    <div className="p-4">
                        <button
                            onClick={(e) => { e.stopPropagation(); onGeneratePitch(index, lead); }}
                            disabled={isGeneratingPitch}
                            className={`w-full py-3 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all ${isGeneratingPitch ? 'bg-gray-800 text-gray-500' : 'bg-[#13131f] hover:bg-indigo-900/30 text-indigo-300 border border-indigo-500/20 hover:border-indigo-500/50'}`}
                        >
                            {isGeneratingPitch ? 'Gerando Script de Venda...' : '⚡ Gerar Pitch IA'}
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col animate-fadeIn">
                        {/* Tabs */}
                        <div className="flex border-b border-white/5">
                            <button 
                                onClick={() => setActiveTab('whatsapp')}
                                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'whatsapp' ? 'bg-green-500/10 text-green-400 border-b-2 border-green-500' : 'text-gray-500 hover:text-white'}`}
                            >
                                WhatsApp
                            </button>
                            <button 
                                onClick={() => setActiveTab('email')}
                                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'email' ? 'bg-indigo-500/10 text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-500 hover:text-white'}`}
                            >
                                Email
                            </button>
                            <button 
                                onClick={() => setActiveTab('phone')}
                                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'phone' ? 'bg-blue-500/10 text-blue-400 border-b-2 border-blue-500' : 'text-gray-500 hover:text-white'}`}
                            >
                                Tel
                            </button>
                        </div>
                        {/* Content */}
                        <div className="p-4 bg-[#050505] min-h-[150px] relative">
                             <CopyButton text={pitch[activeTab]} />
                             <p className="text-xs text-gray-300 font-mono leading-relaxed whitespace-pre-wrap pr-4">
                                {pitch[activeTab]}
                             </p>
                        </div>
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
    
    // Cache management (Local Database)
    const [pitches, setPitches] = useState<Record<number, PitchDeck>>({});
    
    // Load from cache on mount
    useEffect(() => {
        const cachedData = localStorage.getItem(CACHE_KEY);
        if (cachedData) {
            try {
                const { leads, pitches, category, location } = JSON.parse(cachedData);
                if (leads && leads.length > 0) {
                    setLeads(leads);
                    setPitches(pitches || {});
                    setCategory(category || '');
                    setLocation(location || '');
                    setSearched(true);
                }
            } catch (e) {
                console.error("Erro ao carregar cache de leads", e);
            }
        }
    }, []);

    // Save to cache whenever relevant state changes
    useEffect(() => {
        if (searched && leads.length > 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                leads,
                pitches,
                category,
                location,
                timestamp: Date.now()
            }));
        }
    }, [leads, pitches, category, location, searched]);

    const limits = PLANS[currentPlan];
    const [visibleCount, setVisibleCount] = useState(limits.leadsLimit);
    const [filters, setFilters] = useState<FilterState>({ website: 'all', minRating: 0, hasPhone: false, maxDistanceKm: 0 });
    const [loadingPitch, setLoadingPitch] = useState<Record<number, boolean>>({});

    useEffect(() => { setVisibleCount(PLANS[currentPlan].leadsLimit); }, [currentPlan]);
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => setUserCoords({ lat: position.coords.latitude, lng: position.coords.longitude }),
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
                const dist = calculateDistance(userCoords.lat, userCoords.lng, lead.latitude, lead.longitude);
                if (dist > filters.maxDistanceKm) return false;
            }
            return true;
        });
    }, [leads, filters, userCoords]);

    const visibleLeads = useMemo(() => processedLeads.slice(0, visibleCount), [processedLeads, visibleCount]);
    const handleLoadMore = () => {
        if (!limits.canLoadMoreLeads) { onUpgrade(); return; }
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
                    <button onClick={onBack} className="text-sm font-mono text-gray-400 hover:text-white transition-colors">[ VOLTAR AO MENU ]</button>
                </div>
            </header>

            {/* Search Bar */}
            <div className="bg-[#0f0b1e]/80 backdrop-blur-md rounded-2xl border border-white/10 shadow-[0_0_30px_-10px_rgba(236,72,153,0.3)] p-6 mb-10">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                        <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2">Nicho Alvo</label>
                        <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ex: Pizzaria, Clínica..." className="w-full bg-[#050505] border border-white/10 rounded-xl p-4 text-white focus:border-pink-500 focus:shadow-[0_0_15px_rgba(236,72,153,0.3)] transition-all outline-none" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2">Raio de Operação</label>
                        <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex: São Paulo, Centro..." className="w-full bg-[#050505] border border-white/10 rounded-xl p-4 text-white focus:border-pink-500 focus:shadow-[0_0_15px_rgba(236,72,153,0.3)] transition-all outline-none" />
                    </div>
                    <div className="flex items-end gap-3">
                         <button type="submit" disabled={loading || !category || !location} className="h-[58px] px-8 bg-gradient-to-r from-pink-600 to-red-600 hover:from-pink-500 hover:to-red-500 text-white font-bold rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100 disabled:shadow-none uppercase tracking-wider">
                            {loading ? 'VARRENDO...' : 'INICIAR SCAN'}
                        </button>
                        <button type="button" onClick={() => setShowFilters(!showFilters)} className={`h-[58px] w-[58px] flex items-center justify-center rounded-xl border transition-colors ${showFilters ? 'bg-white/10 border-white/30 text-white' : 'bg-[#050505] border-white/10 text-gray-500 hover:text-white hover:border-white/30'}`}>⚙</button>
                    </div>
                </form>

                {/* Filter Panel */}
                 <div className={`overflow-hidden transition-all duration-300 ${showFilters ? 'max-h-40 pt-6 opacity-100' : 'max-h-0 opacity-0'}`}>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-6 border-t border-white/5">
                        <div>
                             <label className="text-[10px] uppercase font-bold text-gray-500 block mb-2">Filtro de Site</label>
                             <select value={filters.website} onChange={(e) => setFilters(f => ({...f, website: e.target.value as any}))} className="w-full bg-[#050505] border border-white/10 rounded-lg text-xs p-3 text-gray-300 focus:border-pink-500 outline-none">
                                <option value="all">Mostrar Tudo</option>
                                <option value="without">🚨 Sem Site (Oportunidades)</option>
                                <option value="weak">⚠️ Sites Fracos (Wix/Gratuito)</option>
                                <option value="with">✅ Com Site Profissional</option>
                            </select>
                        </div>
                        <div>
                             <label className="text-[10px] uppercase font-bold text-gray-500 block mb-2">Distância (GPS)</label>
                             <div className="flex items-center gap-3">
                                <input type="range" min="0" max="50" step="1" value={filters.maxDistanceKm} disabled={!userCoords} onChange={(e) => setFilters(f => ({...f, maxDistanceKm: parseInt(e.target.value)}))} className="flex-1 h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-pink-500" />
                                <span className="text-xs text-pink-400 w-12 text-right font-mono">{filters.maxDistanceKm === 0 ? '∞' : `${filters.maxDistanceKm}km`}</span>
                             </div>
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-3 cursor-pointer text-xs text-gray-400 group hover:text-white transition-colors">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${filters.hasPhone ? 'bg-pink-500 border-pink-400' : 'border-gray-600 bg-black'}`}>
                                     {filters.hasPhone && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                                <input type="checkbox" checked={filters.hasPhone} onChange={() => setFilters(f => ({...f, hasPhone: !f.hasPhone}))} className="hidden" />
                                Apenas com Telefone
                            </label>
                        </div>
                    </div>
                 </div>
            </div>

            {searched && (
                 <div className="flex items-center justify-between gap-3 mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${loading ? 'bg-yellow-500 animate-pulse' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`}></div>
                        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                            {loading ? 'Sincronizando satélites...' : `Alvos Identificados: ${processedLeads.length} `}
                            {!loading && currentPlan === 'FREE' && processedLeads.length > limits.leadsLimit && (
                                <span className="text-red-400 ml-2">(Mostrando apenas {limits.leadsLimit} no plano FREE)</span>
                            )}
                        </span>
                    </div>

                    {!loading && processedLeads.length > 0 && (
                        <button onClick={() => exportLeadsToExcel(visibleLeads)} className="flex items-center gap-2 px-4 py-2 bg-green-600/20 hover:bg-green-600/40 text-green-400 text-xs font-bold rounded-lg border border-green-500/30 transition-colors uppercase tracking-wider">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                            Baixar Excel (.xlsx)
                        </button>
                    )}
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
                        />
                    ))}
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
                        <button onClick={handleLoadMore} className="px-8 py-3 bg-[#0f0b1e] border border-white/10 hover:border-pink-500/50 hover:text-white text-gray-400 rounded-xl text-sm font-bold uppercase tracking-widest transition-all hover:shadow-[0_0_20px_rgba(236,72,153,0.2)]">
                            Carregar Mais Dados
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeadFinder;
