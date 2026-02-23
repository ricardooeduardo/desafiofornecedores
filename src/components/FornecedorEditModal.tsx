import React, { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import DocumentManager from './DocumentManager';

import { Fornecedor, Representante } from '@/types/fornecedor';

interface FornecedorEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    fornecedor: Fornecedor | null; // null means 'Add' mode
    onSaveSuccess: () => void;
}

const supabase = createClient();

const FornecedorEditModal: React.FC<FornecedorEditModalProps> = ({ isOpen, onClose, fornecedor, onSaveSuccess }) => {
    const [isLoadingCep, setIsLoadingCep] = useState(false);
    const [formData, setFormData] = useState({
        nome: '',
        cnpj: '',
        email_empres: '',
        telefone_emp: '',
        site: '',
        descricao: '',
        cep: '',
        logradouro: '',
        numero: '',
        bairro: '',
        cidade: '',
        estado: '',
        complemento: '',
        preferencial: false,
        produtos: '',
        servicos: '',
        representantes: [] as Representante[]
    });

    useEffect(() => {
        if (isOpen) {
            if (fornecedor) {
                // Edit Mode
                setFormData({
                    nome: fornecedor.nome || '',
                    cnpj: fornecedor.cnpj || '',
                    email_empres: fornecedor.email_empres || '',
                    telefone_emp: fornecedor.telefone_emp || '',
                    site: fornecedor.site || '',
                    descricao: fornecedor.descricao || '',
                    cep: fornecedor.cep || '',
                    logradouro: fornecedor.logradouro || '',
                    numero: fornecedor.numero || '',
                    bairro: fornecedor.bairro || '',
                    cidade: fornecedor.cidade || '',
                    estado: fornecedor.estado || '',
                    complemento: fornecedor.complemento || '',
                    preferencial: fornecedor.preferencial || false,
                    produtos: Array.isArray(fornecedor.produtos) ? fornecedor.produtos.join(', ') : (fornecedor.produtos || ''),
                    servicos: Array.isArray(fornecedor.servicos) ? fornecedor.servicos.join(', ') : (fornecedor.servicos || ''),
                    representantes: fornecedor.representantes || []
                });
            } else {
                // Add Mode
                setFormData({
                    nome: '',
                    cnpj: '',
                    email_empres: '',
                    telefone_emp: '',
                    site: '',
                    descricao: '',
                    cep: '',
                    logradouro: '',
                    numero: '',
                    bairro: '',
                    cidade: '',
                    estado: '',
                    complemento: '',
                    preferencial: false,
                    produtos: '',
                    servicos: '',
                    representantes: []
                });
            }
        }
    }, [isOpen, fornecedor]);

    const formatCEP = (value: string) => {
        return value
            .replace(/\D/g, '')
            .replace(/(\d{5})(\d)/, '$1-$2')
            .substring(0, 9);
    };

    const handleCepChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const maskedValue = formatCEP(e.target.value);
        setFormData({ ...formData, cep: maskedValue });
        const rawCep = maskedValue.replace(/\D/g, '');
        if (rawCep.length === 8) fetchAddress(rawCep);
    };

    const fetchAddress = async (cep: string) => {
        const rawCep = cep.replace(/\D/g, '');
        if (rawCep.length !== 8 || isLoadingCep) return;
        try {
            setIsLoadingCep(true);
            const response = await fetch(`https://viacep.com.br/ws/${rawCep}/json/`);
            const data = await response.json();
            if (data.erro) {
                setIsLoadingCep(false);
                alert('CEP não encontrado.');
                return;
            }
            setFormData(prev => ({
                ...prev,
                logradouro: data.logradouro || prev.logradouro,
                bairro: data.bairro || prev.bairro,
                cidade: data.localidade || prev.cidade,
                estado: data.uf || prev.estado
            }));
        } catch (error) {
            console.error('Erro ao buscar CEP:', error);
            alert('Erro ao buscar endereço. Você pode preencher manualmente.');
        } finally {
            setIsLoadingCep(false);
        }
    };

    const handleAddRepresentante = () => {
        setFormData({
            ...formData,
            representantes: [...formData.representantes, { nome: '', telefone: '', email: '' }]
        });
    };

    const handleRemoveRepresentante = (index: number) => {
        const newReps = [...formData.representantes];
        newReps.splice(index, 1);
        setFormData({ ...formData, representantes: newReps });
    };

    const handleRepresentanteChange = (index: number, field: keyof Representante, value: string) => {
        const newReps = [...formData.representantes];
        newReps[index] = { ...newReps[index], [field]: value };
        setFormData({ ...formData, representantes: newReps });
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const supplierData = {
                nome: formData.nome,
                cnpj: formData.cnpj,
                email_empres: formData.email_empres,
                telefone_emp: formData.telefone_emp,
                site: formData.site,
                descricao: formData.descricao,
                cidade: formData.cidade,
                estado: formData.estado,
                preferencial: formData.preferencial,
            };

            let supplierId: string;

            if (!fornecedor) {
                // ADD
                const { data, error } = await supabase.from('fornecedores').insert([supplierData]).select().single();
                if (error) throw error;
                supplierId = data.id;
            } else {
                // EDIT
                const { error } = await supabase.from('fornecedores').update(supplierData).eq('id', fornecedor.id);
                if (error) throw error;
                supplierId = fornecedor.id;
            }

            // Sync Relações
            if (fornecedor) {
                await supabase.from('fornecedor_produtos').delete().eq('fornecedor_id', supplierId);
                await supabase.from('fornecedor_servicos').delete().eq('fornecedor_id', supplierId);
                await supabase.from('representantes').delete().eq('fornecedor_id', supplierId);
            }

            // Produtos
            const productNames = formData.produtos.split(',').map(p => p.trim()).filter(Boolean);
            for (const name of productNames) {
                let { data: prodData } = await supabase.from('produtos').select('id').eq('nome', name).maybeSingle();
                let productId = prodData?.id;
                if (!prodData) {
                    const { data: newP, error: e1 } = await supabase.from('produtos').insert({ nome: name }).select().single();
                    if (e1) throw e1;
                    productId = newP.id;
                }
                await supabase.from('fornecedor_produtos').insert({ fornecedor_id: supplierId, produto_id: productId });
            }

            // Serviços
            const serviceNames = formData.servicos.split(',').map(s => s.trim()).filter(Boolean);
            for (const name of serviceNames) {
                let { data: servData } = await supabase.from('servicos').select('id').eq('nome', name).maybeSingle();
                let serviceId = servData?.id;
                if (!servData) {
                    const { data: newS, error: e2 } = await supabase.from('servicos').insert({ nome: name }).select().single();
                    if (e2) throw e2;
                    serviceId = newS.id;
                }
                await supabase.from('fornecedor_servicos').insert({ fornecedor_id: supplierId, servico_id: serviceId });
            }

            // Representantes
            const repsToInsert = formData.representantes
                .filter(rep => rep.nome.trim() !== '')
                .map(rep => ({ fornecedor_id: supplierId, nome: rep.nome, telefone: rep.telefone, email: rep.email }));

            if (repsToInsert.length > 0) {
                const { error: repE } = await supabase.from('representantes').insert(repsToInsert);
                if (repE) throw repE;
            }

            onSaveSuccess();
            onClose();
        } catch (error: any) {
            console.error('Erro ao salvar:', error);
            alert(error.message || 'Erro ao salvar fornecedor.');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden rounded-3xl bg-white shadow-2xl animate-in fade-in zoom-in duration-200">
                <div className="flex-none border-b border-slate-100 bg-slate-50/50 px-8 py-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-slate-900">
                            {!fornecedor ? 'Novo fornecedor' : 'Editar fornecedor'}
                        </h2>
                        <button onClick={onClose} className="rounded-full p-2 text-slate-400 transition-colors hover:bg-slate-200 hover:text-slate-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSave} className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                        {/* Dados da Empresa */}
                        <div>
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Dados da Empresa</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700">Nome da Empresa</label>
                                    <input
                                        type="text" required className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="Ex: ABC Tecnologia"
                                        value={formData.nome}
                                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">CNPJ</label>
                                    <input
                                        type="text" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="00.000.000/0000-00"
                                        value={formData.cnpj}
                                        onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Site</label>
                                    <input
                                        type="text" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="www.exemplo.com.br"
                                        value={formData.site}
                                        onChange={(e) => setFormData({ ...formData, site: e.target.value })}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700">Descrição</label>
                                    <textarea
                                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="Breve descrição da empresa..."
                                        rows={2}
                                        value={formData.descricao}
                                        onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Contato */}
                        <div>
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Contato</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Telefone Comercial</label>
                                    <input
                                        type="text" required className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="(00) 00000-0000"
                                        value={formData.telefone_emp}
                                        onChange={(e) => setFormData({ ...formData, telefone_emp: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">E-mail Comercial</label>
                                    <input
                                        type="email" required className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        placeholder="contato@empresa.com"
                                        value={formData.email_empres}
                                        onChange={(e) => setFormData({ ...formData, email_empres: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Endereço */}
                        <div>
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Endereço</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="relative">
                                    <label className="block text-sm font-semibold text-slate-700">CEP</label>
                                    <div className="relative mt-1.5">
                                        <input
                                            type="text"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                            placeholder="00000-000"
                                            value={formData.cep}
                                            onChange={handleCepChange}
                                            onBlur={() => fetchAddress(formData.cep)}
                                        />
                                        {isLoadingCep && (
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700">Logradouro</label>
                                    <input
                                        type="text" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        value={formData.logradouro}
                                        onChange={(e) => setFormData({ ...formData, logradouro: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Número</label>
                                    <input
                                        type="text" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        value={formData.numero}
                                        onChange={(e) => setFormData({ ...formData, numero: e.target.value })}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700">Bairro</label>
                                    <input
                                        type="text" className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        value={formData.bairro}
                                        onChange={(e) => setFormData({ ...formData, bairro: e.target.value })}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700">Cidade</label>
                                    <input
                                        type="text" required className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        value={formData.cidade}
                                        onChange={(e) => setFormData({ ...formData, cidade: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Estado</label>
                                    <input
                                        type="text" required className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        value={formData.estado}
                                        onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Categorias */}
                        <div>
                            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Categorias</h3>
                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Produtos (separados por vírgula)</label>
                                    <textarea
                                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        rows={2}
                                        value={formData.produtos}
                                        onChange={(e) => setFormData({ ...formData, produtos: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700">Serviços (separados por vírgula)</label>
                                    <textarea
                                        className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 transition-all focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-50"
                                        rows={2}
                                        value={formData.servicos}
                                        onChange={(e) => setFormData({ ...formData, servicos: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Representantes */}
                        <div>
                            <div className="mb-4 flex items-center justify-between">
                                <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Representantes</h3>
                                <button type="button" onClick={handleAddRepresentante} className="text-xs font-bold text-blue-600 hover:text-blue-700">
                                    + Adicionar representante
                                </button>
                            </div>
                            <div className="space-y-4">
                                {formData.representantes.map((rep, index) => (
                                    <div key={index} className="relative rounded-2xl border border-slate-100 bg-slate-50/50 p-4 pt-8">
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveRepresentante(index)}
                                            className="absolute right-2 top-2 rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                        >
                                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                            <input
                                                type="text" placeholder="Nome"
                                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                value={rep.nome}
                                                onChange={(e) => handleRepresentanteChange(index, 'nome', e.target.value)}
                                            />
                                            <input
                                                type="text" placeholder="Telefone"
                                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                value={rep.telefone}
                                                onChange={(e) => handleRepresentanteChange(index, 'telefone', e.target.value)}
                                            />
                                            <input
                                                type="email" placeholder="Email"
                                                className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
                                                value={rep.email}
                                                onChange={(e) => handleRepresentanteChange(index, 'email', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Documentos */}
                        {fornecedor && (
                            <DocumentManager fornecedorId={fornecedor.id} />
                        )}

                        <div className="flex items-center gap-3">
                            <input
                                type="checkbox" id="preferencial-edit" className="h-5 w-5 rounded-lg border-slate-300 text-blue-600"
                                checked={formData.preferencial}
                                onChange={(e) => setFormData({ ...formData, preferencial: e.target.checked })}
                            />
                            <label htmlFor="preferencial-edit" className="text-sm font-medium text-slate-700">
                                Fornecedor VIP / Preferencial
                            </label>
                        </div>
                    </div>

                    <div className="flex-none border-t border-slate-100 bg-slate-50/50 p-8">
                        <div className="flex gap-3">
                            <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-slate-200 bg-white py-3 font-bold text-slate-600">
                                Cancelar
                            </button>
                            <button type="submit" className="flex-1 rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95">
                                {!fornecedor ? 'Salvar Fornecedor' : 'Atualizar Dados'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FornecedorEditModal;
