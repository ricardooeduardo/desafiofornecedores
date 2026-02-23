'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import FornecedorCard from '@/components/FornecedorCard';
import FornecedorViewModal from '@/components/FornecedorViewModal';
import FornecedorEditModal from '@/components/FornecedorEditModal';
import { Fornecedor, Representante } from '@/types/fornecedor';

const supabase = createClient();

export default function FornecedoresPage() {
    const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Estados para Modais
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedFornecedor, setSelectedFornecedor] = useState<Fornecedor | null>(null);

    useEffect(() => {
        fetchFornecedores();
    }, []);

    async function fetchFornecedores() {
        try {
            setLoading(true);
            const { data, error } = await supabase
                .from('fornecedores')
                .select(`
                    *,
                    representantes (*),
                    fornecedor_produtos(produtos(nome)),
                    fornecedor_servicos(servicos(nome))
                `)
                .order('preferencial', { ascending: false })
                .order('nome', { ascending: true });

            if (error) throw error;

            // Transformar os dados para manter a compatibilidade com o resto do código
            const transformedData = (data || []).map(f => ({
                ...f,
                produtos: f.fornecedor_produtos?.map((p: any) => p.produtos?.nome).filter(Boolean) || [],
                servicos: f.fornecedor_servicos?.map((s: any) => s.servicos?.nome).filter(Boolean) || []
            }));

            setFornecedores(transformedData);
        } catch (error) {
            console.error('Erro ao buscar fornecedores:', error);
        } finally {
            setLoading(false);
        }
    }

    const handleOpenAddModal = () => {
        setSelectedFornecedor(null);
        setIsEditModalOpen(true);
    };

    const handleOpenEditModal = (fornecedor: Fornecedor) => {
        setSelectedFornecedor(fornecedor);
        setIsEditModalOpen(true);
    };

    const handleOpenViewModal = (fornecedor: Fornecedor) => {
        setSelectedFornecedor(fornecedor);
        setIsViewModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este fornecedor?')) return;
        try {
            const { error } = await supabase.from('fornecedores').delete().eq('id', id);
            if (error) throw error;
            fetchFornecedores();
        } catch (error: any) {
            alert(error.message || 'Erro ao excluir fornecedor.');
        }
    };

    const filteredFornecedores = fornecedores.filter((f) => {
        const term = searchTerm.toLowerCase();
        const productsStr = Array.isArray(f.produtos) ? f.produtos.join(' ') : f.produtos || '';
        const servicesStr = Array.isArray(f.servicos) ? f.servicos.join(' ') : f.servicos || '';

        return (
            (f.nome || '').toLowerCase().includes(term) ||
            (f.cidade || '').toLowerCase().includes(term) ||
            productsStr.toLowerCase().includes(term) ||
            servicesStr.toLowerCase().includes(term)
        );
    });

    return (
        <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-12">
            <div className="mx-auto max-w-7xl">
                {/* Header Section */}
                <div className="mb-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="h-8 w-1.5 rounded-full bg-blue-600"></div>
                            <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Fornecedores</h1>
                        </div>
                        <p className="text-slate-500 font-medium">Gestão centralizada e inteligente da sua rede de parceiros.</p>
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="relative group w-full max-w-md">
                            <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center">
                                <svg className="h-5 w-5 text-slate-400 group-focus-within:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            <input
                                type="text"
                                placeholder="Buscar por nome, produto ou cidade..."
                                className="w-full rounded-2xl border-none bg-white py-4 pl-12 pr-6 text-sm font-medium text-slate-900 shadow-sm ring-1 ring-slate-200 transition-all focus:ring-2 focus:ring-blue-500 outline-none"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <button
                            onClick={() => window.location.href = '/assistente'}
                            className="inline-flex items-center gap-2 rounded-2xl bg-white px-8 py-4 text-sm font-black uppercase tracking-widest text-blue-600 shadow-xl shadow-blue-50 transition-all hover:bg-blue-50 active:scale-95 ring-1 ring-blue-100"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Buscar com IA
                        </button>
                        <button
                            onClick={handleOpenAddModal}
                            className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-8 py-4 text-sm font-black uppercase tracking-widest text-white shadow-xl shadow-slate-200 transition-all hover:bg-slate-800 active:scale-95"
                        >
                            <svg className="mr-2 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                            </svg>
                            Novo Parceiro
                        </button>
                    </div>
                </div>

                {/* Dashboard Grid */}
                {loading ? (
                    <div className="flex h-96 items-center justify-center">
                        <div className="relative h-12 w-12">
                            <div className="absolute inset-0 animate-ping rounded-full bg-blue-400 opacity-20"></div>
                            <div className="h-12 w-12 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
                        </div>
                    </div>
                ) : filteredFornecedores.length > 0 ? (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredFornecedores.map((fornecedor) => (
                            <FornecedorCard
                                key={fornecedor.id}
                                fornecedor={fornecedor}
                                onView={handleOpenViewModal}
                                onEdit={handleOpenEditModal}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200 shadow-inner">
                        <div className="mb-6 rounded-3xl bg-slate-50 p-8">
                            <svg className="h-16 w-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                        <h3 className="text-2xl font-black text-slate-900 uppercase">Nenhum resultado</h3>
                        <p className="mt-2 text-slate-500 max-w-xs font-medium">Sua busca não retornou fornecedores. Verifique os termos ou adicione um novo.</p>
                    </div>
                )}
            </div>

            {/* Modals */}
            <FornecedorEditModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                fornecedor={selectedFornecedor}
                onSaveSuccess={fetchFornecedores}
            />

            <FornecedorViewModal
                isOpen={isViewModalOpen}
                onClose={() => setIsViewModalOpen(false)}
                fornecedor={selectedFornecedor}
            />
        </div>
    );
}
