'use client';

import { useState } from 'react';
import AssistenteResponse from '@/components/AssistenteResponse';
import FornecedorCard from '@/components/FornecedorCard';

export default function AssistentePage() {
    const [mensagem, setMensagem] = useState('');
    const [loading, setLoading] = useState(false);
    const [resultado, setResultado] = useState<{ resposta: string, fornecedoresRelacionados: any[] } | null>(null);

    const handleSearch = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!mensagem.trim() || loading) return;

        setLoading(true);
        setResultado(null);

        try {
            const response = await fetch('/api/ia', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mensagem }),
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            setResultado(data);
        } catch (error) {
            console.error('Erro na consulta:', error);
            alert('Erro ao buscar recomendação. Verifique se as chaves de API estão configuradas corretamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12">
            <div className="mx-auto max-w-5xl">
                {/* Header Section */}
                <div className="mb-12 text-center md:text-left">
                    <div className="inline-flex items-center gap-3 mb-4 rounded-2xl bg-blue-50 px-4 py-2 ring-1 ring-blue-100">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
                        </span>
                        <span className="text-xs font-black uppercase tracking-widest text-blue-600">Assistente Inteligente RAG Ativo</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 uppercase leading-tight mb-4">
                        Busque com <span className="text-blue-600">Inteligência</span> Artificial
                    </h1>
                    <p className="max-w-2xl text-lg font-medium text-slate-500 italic">
                        "Encontre parceiros comerciais em segundos usando nossa IA que analisa todo o seu banco de fornecedores."
                    </p>
                </div>

                {/* Search Section */}
                <div className="mb-12 rounded-[2.5rem] bg-white p-8 shadow-2xl shadow-slate-200 ring-1 ring-slate-100 transition-all hover:shadow-slate-300">
                    <div className="space-y-6">
                        <div>
                            <label htmlFor="ia-input" className="mb-3 block text-xs font-bold uppercase tracking-[0.2em] text-slate-400 ml-1">
                                Descreva sua necessidade comercial
                            </label>
                            <textarea
                                id="ia-input"
                                rows={4}
                                value={mensagem}
                                onChange={(e) => setMensagem(e.target.value)}
                                placeholder="Ex: Preciso de cimento para uma obra em São José dos Campos. Busque fornecedores VIP se houver."
                                className="w-full rounded-2xl border-none bg-slate-50 p-6 text-lg font-medium text-slate-900 shadow-inner outline-none transition-all placeholder:text-slate-400 focus:ring-4 focus:ring-blue-100"
                            />
                        </div>

                        <button
                            onClick={() => handleSearch()}
                            disabled={loading}
                            className="group relative w-full overflow-hidden rounded-2xl bg-blue-600 py-6 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="h-5 w-5 animate-spin rounded-full border-3 border-white border-t-transparent"></div>
                                    <span>Buscando e Analisando...</span>
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-2">
                                    <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    <span>Buscar com IA</span>
                                </div>
                            )}
                        </button>
                    </div>
                </div>

                {/* Results Section */}
                {resultado && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <AssistenteResponse resposta={resultado.resposta} />

                        {resultado.fornecedoresRelacionados.length > 0 && (
                            <div className="space-y-8">
                                <div className="flex items-center gap-4">
                                    <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 whitespace-nowrap leading-none">
                                        Fornecedores Identificados no Banco
                                    </h3>
                                    <div className="h-[1px] w-full bg-slate-200"></div>
                                </div>
                                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                                    {resultado.fornecedoresRelacionados.map((f: any) => (
                                        <FornecedorCard
                                            key={f.id}
                                            fornecedor={{
                                                ...f,
                                                produtos: f.fornecedor_produtos?.map((p: any) => p.produtos?.nome) || [],
                                                servicos: f.fornecedor_servicos?.map((s: any) => s.servicos?.nome) || [],
                                            }}
                                            onView={() => { }}
                                            onEdit={() => { }}
                                            onDelete={() => { }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
