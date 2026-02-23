import React, { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';

import { Fornecedor } from '@/types/fornecedor';

interface Documento {
    id: string;
    nome_arquivo: string;
    url_arquivo: string;
    tipo_documento: string;
    data_upload: string;
}

interface FornecedorViewModalProps {
    fornecedor: Fornecedor | null;
    isOpen: boolean;
    onClose: () => void;
}

const supabase = createClient();

const FornecedorViewModal: React.FC<FornecedorViewModalProps> = ({ fornecedor, isOpen, onClose }) => {
    const [documentos, setDocumentos] = useState<Documento[]>([]);
    const [loadingDocs, setLoadingDocs] = useState(false);

    useEffect(() => {
        if (isOpen && fornecedor?.id) {
            fetchDocuments(fornecedor.id);
        }
    }, [isOpen, fornecedor]);

    const fetchDocuments = async (id: string) => {
        try {
            setLoadingDocs(true);
            const { data, error } = await supabase
                .from('fornecedor_documentos')
                .select('*')
                .eq('fornecedor_id', id)
                .order('data_upload', { ascending: false });

            if (error) throw error;
            setDocumentos(data || []);
        } catch (error) {
            console.error('Erro ao buscar documentos:', error);
        } finally {
            setLoadingDocs(false);
        }
    };

    if (!isOpen || !fornecedor) return null;

    const produtosArray = Array.isArray(fornecedor.produtos) ? fornecedor.produtos : (fornecedor.produtos?.split(',') || []);
    const servicosArray = Array.isArray(fornecedor.servicos) ? fornecedor.servicos : (fornecedor.servicos?.split(',') || []);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

            <div className="relative flex h-full max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl transition-all">
                {/* Header */}
                <div className={`flex flex-none items-center justify-between p-8 ${fornecedor.preferencial ? 'bg-amber-50' : 'bg-slate-50'}`}>
                    <div className="flex items-center gap-4">
                        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg ${fornecedor.preferencial ? 'bg-amber-400 shadow-amber-200' : 'bg-blue-600 shadow-blue-200'}`}>
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-900 uppercase leading-tight">{fornecedor.nome}</h2>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold uppercase tracking-widest ${fornecedor.preferencial ? 'text-amber-600' : 'text-slate-500'}`}>
                                    {fornecedor.preferencial ? 'Parceiro VIP' : 'Fornecedor Cadastrado'}
                                </span>
                                <span className="text-slate-300">•</span>
                                <span className="text-xs font-medium text-slate-500">{fornecedor.cnpj}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="rounded-xl p-2 text-slate-400 transition-all hover:bg-white hover:text-slate-600 hover:shadow-sm">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-8 pt-4 custom-scrollbar">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                        {/* Coluna 1: Informações Gerais e Contato */}
                        <div className="space-y-10">
                            {/* Sobre */}
                            <section>
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Sobre a Empresa</h3>
                                <p className="text-slate-600 leading-relaxed italic">
                                    {fornecedor.descricao || 'Nenhuma descrição fornecida.'}
                                </p>
                                {fornecedor.site && (
                                    <a href={fornecedor.site} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center text-sm font-bold text-blue-600 hover:underline">
                                        <svg className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                        Visitar Website
                                    </a>
                                )}
                            </section>

                            {/* Contato e Endereço */}
                            <section className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-100">
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Contato & Localização</h3>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 rounded-lg bg-white p-2 text-blue-500 shadow-sm ring-1 ring-slate-100">
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase text-slate-400">E-mail Comercial</p>
                                            <p className="text-sm font-medium text-slate-700">{fornecedor.email_empres}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <div className="mt-0.5 rounded-lg bg-white p-2 text-blue-500 shadow-sm ring-1 ring-slate-100">
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase text-slate-400">Telefone</p>
                                            <p className="text-sm font-medium text-slate-700">{fornecedor.telefone_emp}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 border-t border-slate-200 pt-4">
                                        <div className="mt-0.5 rounded-lg bg-white p-2 text-blue-500 shadow-sm ring-1 ring-slate-100">
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-bold uppercase text-slate-400">Endereço Completo</p>
                                            <p className="text-sm font-medium text-slate-700">
                                                {fornecedor.logradouro}, {fornecedor.numero}
                                                {fornecedor.complemento && ` - ${fornecedor.complemento}`}
                                            </p>
                                            <p className="text-sm text-slate-500">
                                                {fornecedor.bairro} • {fornecedor.cidade} - {fornecedor.estado}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-1">CEP: {fornecedor.cep}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>

                        {/* Coluna 2: Categorias, Representantes e Documentos */}
                        <div className="space-y-10">
                            {/* Categorias */}
                            <section>
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Portfólio</h3>
                                <div className="space-y-4">
                                    <div>
                                        <p className="mb-2 text-[10px] font-bold uppercase text-slate-400">Produtos</p>
                                        <div className="flex flex-wrap gap-2">
                                            {produtosArray.length > 0 ? produtosArray.map((p, i) => (
                                                <span key={i} className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 ring-1 ring-blue-100">
                                                    {p.trim()}
                                                </span>
                                            )) : <span className="text-xs text-slate-400 italic">Nenhum produto listado</span>}
                                        </div>
                                    </div>
                                    <div>
                                        <p className="mb-2 text-[10px] font-bold uppercase text-slate-400">Serviços</p>
                                        <div className="flex flex-wrap gap-2">
                                            {servicosArray.length > 0 ? servicosArray.map((s, i) => (
                                                <span key={i} className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600 ring-1 ring-emerald-100">
                                                    {s.trim()}
                                                </span>
                                            )) : <span className="text-xs text-slate-400 italic">Nenhum serviço listado</span>}
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* Representantes */}
                            <section>
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Representantes ({fornecedor.representantes?.length || 0})</h3>
                                <div className="space-y-3">
                                    {fornecedor.representantes && fornecedor.representantes.length > 0 ? (
                                        fornecedor.representantes.map((rep, i) => (
                                            <div key={i} className="rounded-2xl border border-slate-100 p-4 transition-all hover:bg-slate-50">
                                                <p className="text-sm font-bold text-slate-700">{rep.nome}</p>
                                                <div className="mt-1 flex gap-4 text-xs text-slate-500">
                                                    <span className="flex items-center gap-1">
                                                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                                        </svg>
                                                        {rep.telefone}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                        </svg>
                                                        {rep.email}
                                                    </span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-400 italic">Nenhum representante vinculado.</p>
                                    )}
                                </div>
                            </section>

                            {/* Documentos */}
                            <section>
                                <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Documentos Anexados</h3>
                                <div className="space-y-2">
                                    {loadingDocs ? (
                                        <div className="flex justify-center p-4">
                                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
                                        </div>
                                    ) : documentos.length > 0 ? (
                                        documentos.map((doc) => (
                                            <div key={doc.id} className="group flex items-center justify-between rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100 transition-all hover:bg-white hover:shadow-md">
                                                <div className="flex items-center gap-3">
                                                    <div className="rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-100">
                                                        {doc.tipo_documento.includes('pdf') ? (
                                                            <svg className="h-4 w-4 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M7 2a2 2 0 00-2 2v16a2 2 0 002 2h10a2 2 0 002-2V4a2 2 0 00-2-2H7zm0 2h10v16H7V4zm1 2v2h8V6H8zm0 4v2h8v-2H8zm0 4v2h5v-2H8z" />
                                                            </svg>
                                                        ) : (
                                                            <svg className="h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M4 5a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V7a2 2 0 00-2-2H4zm0 2h16v10H4V7zm2 2v2h2V9H6zm4 0v2h2V9h-2zm4 0v2h2V9h-2zM6 13v2h2v-2H6zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2z" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="max-w-[180px] truncate text-xs font-bold text-slate-700" title={doc.nome_arquivo}>
                                                            {doc.nome_arquivo}
                                                        </p>
                                                        <p className="text-[10px] text-slate-400">
                                                            Postado em {new Date(doc.data_upload).toLocaleDateString('pt-BR')}
                                                        </p>
                                                    </div>
                                                </div>
                                                <a
                                                    href={doc.url_arquivo}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-bold text-slate-600 transition-all hover:bg-blue-600 hover:text-white hover:border-blue-600"
                                                >
                                                    VISUALIZAR
                                                </a>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-400 italic">Nenhum documento anexado.</p>
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex-none border-t border-slate-100 bg-slate-50/50 p-6">
                    <button
                        onClick={onClose}
                        className="w-full rounded-2xl bg-slate-900 py-4 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 active:scale-[0.98]"
                    >
                        Fechar Visualização
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FornecedorViewModal;
