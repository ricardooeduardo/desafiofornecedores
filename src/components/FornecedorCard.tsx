import React from 'react';

import { Fornecedor } from '@/types/fornecedor';

interface FornecedorCardProps {
    fornecedor: Fornecedor;
    onView: (fornecedor: Fornecedor) => void;
    onEdit: (fornecedor: Fornecedor) => void;
    onDelete: (id: string) => void;
}

const FornecedorCard: React.FC<FornecedorCardProps> = ({ fornecedor, onView, onEdit, onDelete }) => {
    // Processar produtos para exibição (máx 2 + "+X")
    const produtosArray = Array.isArray(fornecedor.produtos)
        ? fornecedor.produtos
        : (fornecedor.produtos?.split(',').map(p => p.trim()).filter(Boolean) || []);

    const displayProdutos = produtosArray.slice(0, 2);
    const extraProdutos = produtosArray.length > 2 ? produtosArray.length - 2 : 0;

    return (
        <div className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-xl ${fornecedor.preferencial ? 'border-amber-200 ring-1 ring-amber-50' : 'border-slate-100'
            }`}>
            {/* Header / Brand Color */}
            <div className={`h-2 w-full ${fornecedor.preferencial ? 'bg-amber-400' : 'bg-blue-500'}`}></div>

            <div className="flex flex-1 flex-col p-6">
                {/* Badge Preferencial */}
                <div className="mb-4 flex items-center justify-between">
                    {fornecedor.preferencial ? (
                        <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-600 ring-1 ring-amber-200">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            VIP / Preferencial
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 rounded-full bg-slate-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 ring-1 ring-slate-200">
                            Fornecedor
                        </div>
                    )}

                    {/* Indicadores rápidos (Reps e Docs) */}
                    <div className="flex gap-2">
                        {/* Representantes Icon */}
                        {fornecedor.representantes && fornecedor.representantes.length > 0 && (
                            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-blue-500" title={`${fornecedor.representantes.length} Representantes`}>
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                </svg>
                            </div>
                        )}
                        {/* Docs Icon Placeholder - Since we don't have doc count here easily yet, we can show it if needed */}
                    </div>
                </div>

                {/* Nome e Localização */}
                <h3 className="mb-1 text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors uppercase truncate">
                    {fornecedor.nome}
                </h3>
                <p className="flex items-center text-sm text-slate-500 mb-4">
                    <svg className="mr-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {fornecedor.cidade} - {fornecedor.estado}
                </p>

                {/* Produtos */}
                <div className="mb-6 flex flex-wrap gap-2">
                    {displayProdutos.map((prod, i) => (
                        <span key={i} className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                            {prod}
                        </span>
                    ))}
                    {extraProdutos > 0 && (
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-600">
                            +{extraProdutos}
                        </span>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="mt-auto grid grid-cols-3 gap-2 border-t border-slate-50 pt-4">
                    <button
                        onClick={() => onView(fornecedor)}
                        className="flex flex-col items-center justify-center rounded-xl py-2 text-slate-500 transition-all hover:bg-slate-50 hover:text-blue-600"
                    >
                        <svg className="mb-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase">Ver</span>
                    </button>
                    <button
                        onClick={() => onEdit(fornecedor)}
                        className="flex flex-col items-center justify-center rounded-xl py-2 text-slate-500 transition-all hover:bg-slate-50 hover:text-amber-600"
                    >
                        <svg className="mb-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase">Editar</span>
                    </button>
                    <button
                        onClick={() => onDelete(fornecedor.id)}
                        className="flex flex-col items-center justify-center rounded-xl py-2 text-slate-500 transition-all hover:bg-red-50 hover:text-red-600"
                    >
                        <svg className="mb-1 h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span className="text-[10px] font-bold uppercase">Excluir</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FornecedorCard;
