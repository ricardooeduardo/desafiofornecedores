import React from 'react';

interface AssistenteResponseProps {
    resposta: string;
}

const AssistenteResponse: React.FC<AssistenteResponseProps> = ({ resposta }) => {
    return (
        <div className="rounded-2xl bg-white p-8 shadow-lg ring-1 ring-slate-100 transition-all hover:shadow-xl animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="flex items-center gap-3 mb-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <h2 className="text-xl font-black text-slate-900 uppercase">Recomendação do Assistente</h2>
            </div>
            <div className="prose prose-slate max-w-none">
                <p className="whitespace-pre-wrap text-lg leading-relaxed text-slate-700 font-medium">
                    {resposta}
                </p>
            </div>
        </div>
    );
};

export default AssistenteResponse;
