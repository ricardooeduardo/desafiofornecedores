'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'
import { v4 as uuidv4 } from 'uuid'

interface Documento {
    id: string;
    fornecedor_id: string;
    nome_arquivo: string;
    tipo_documento: string;
    url_arquivo: string;
    data_upload: string;
}

interface DocumentManagerProps {
    fornecedorId: string;
}

export default function DocumentManager({ fornecedorId }: DocumentManagerProps) {
    const [documents, setDocuments] = useState<Documento[]>([])
    const [uploading, setUploading] = useState(false)
    const [uploadProgress, setUploadProgress] = useState(0)
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    const fetchDocuments = useCallback(async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('fornecedor_documentos')
                .select('*')
                .eq('fornecedor_id', fornecedorId)
                .order('data_upload', { ascending: false })

            if (error) throw error
            setDocuments(data || [])
        } catch (error) {
            console.error('Erro ao buscar documentos:', error)
        } finally {
            setLoading(false)
        }
    }, [fornecedorId, supabase])

    useEffect(() => {
        if (fornecedorId) {
            fetchDocuments()
        }
    }, [fornecedorId, fetchDocuments])

    const validateFile = (file: File) => {
        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png']
        const maxSize = 10 * 1024 * 1024 // 10MB

        if (!allowedTypes.includes(file.type)) {
            alert('Apenas PDF, JPG e PNG são permitidos.')
            return false
        }

        if (file.size > maxSize) {
            alert('O arquivo deve ter no máximo 10MB.')
            return false
        }

        return true
    }

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file || !validateFile(file)) return

        try {
            setUploading(true)
            setUploadProgress(10)

            const fileExt = file.name.split('.').pop()
            const fileName = `${uuidv4()}.${fileExt}`
            const filePath = `${fornecedorId}/${fileName}`

            // 1. Upload para o Storage
            const { error: storageError } = await supabase.storage
                .from('documentos')
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false
                })

            if (storageError) throw storageError
            setUploadProgress(60)

            // 2. Obter URL pública
            const { data: { publicUrl } } = supabase.storage
                .from('documentos')
                .getPublicUrl(filePath)

            // 3. Salvar metadados no Banco
            const { error: dbError } = await supabase
                .from('fornecedor_documentos')
                .insert([{
                    fornecedor_id: fornecedorId,
                    nome_arquivo: file.name,
                    tipo_documento: file.type,
                    url_arquivo: publicUrl
                }])

            if (dbError) throw dbError

            setUploadProgress(100)
            setTimeout(() => {
                setUploading(false)
                setUploadProgress(0)
                fetchDocuments()
            }, 500)

        } catch (error: any) {
            console.error('Erro no upload:', error)
            alert(error.message || 'Erro ao fazer upload do arquivo.')
            setUploading(false)
            setUploadProgress(0)
        }
    }

    const handleDelete = async (doc: Documento) => {
        if (!confirm(`Tem certeza que deseja excluir "${doc.nome_arquivo}"?`)) return

        try {
            // Extrair path do storage da URL (assume-se que a URL contém o path)
            // No caso do Supabase getPublicUrl, ele segue um padrão.
            // Para ser mais seguro, poderíamos salvar o storage_path no banco.
            // Aqui vamos tentar inferir ou usar o nome do arquivo se tivéssemos salvo.
            // Ajuste: Vamos assumir que o doc.url_arquivo contém o path após o bucket name.
            const urlParts = doc.url_arquivo.split('/documentos/')
            const storagePath = urlParts[1]

            if (!storagePath) throw new Error('Caminho do arquivo não identificado.')

            // 1. Remover do Storage
            const { error: storageError } = await supabase.storage
                .from('documentos')
                .remove([storagePath])

            if (storageError) throw storageError

            // 2. Remover do Banco
            const { error: dbError } = await supabase
                .from('fornecedor_documentos')
                .delete()
                .eq('id', doc.id)

            if (dbError) throw dbError

            fetchDocuments()
        } catch (error: any) {
            console.error('Erro ao deletar:', error)
            alert(error.message || 'Erro ao excluir documento.')
        }
    }

    const getFileIcon = (type: string) => {
        if (type.includes('pdf')) return (
            <svg className="h-8 w-8 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9v-2h2v2zm0-4H9V7h2v5z" />
            </svg>
        )
        return (
            <svg className="h-8 w-8 text-blue-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
            </svg>
        )
    }

    return (
        <div className="mt-6 border-t border-slate-100 pt-6">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Documentos do Fornecedor</h3>

            {/* Área de Upload */}
            <div className="relative mb-6">
                <div className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-8 transition-all hover:bg-slate-100 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                    <input
                        type="file"
                        className="absolute inset-0 cursor-pointer opacity-0"
                        onChange={handleUpload}
                        accept=".pdf,.jpg,.jpeg,.png"
                        disabled={uploading}
                    />
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                        </svg>
                    </div>
                    <p className="text-sm font-semibold text-slate-700">Clique ou arraste arquivos aqui</p>
                    <p className="mt-1 text-xs text-slate-500">PDF, JPG ou PNG (Máx. 10MB)</p>

                    {uploading && (
                        <div className="absolute inset-x-8 bottom-4">
                            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                                <div
                                    className="h-full bg-blue-600 transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                ></div>
                            </div>
                            <p className="mt-2 text-center text-xs font-bold text-blue-600">Enviando... {uploadProgress}%</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Lista de Documentos */}
            {loading ? (
                <div className="flex py-4 justify-center">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-500"></div>
                </div>
            ) : documents.length > 0 ? (
                <div className="space-y-3">
                    {documents.map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white p-4 shadow-sm transition-all hover:shadow-md">
                            <div className="flex items-center space-x-4">
                                <div className="flex-shrink-0">
                                    {getFileIcon(doc.tipo_documento)}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700 truncate max-w-[200px]">{doc.nome_arquivo}</p>
                                    <p className="text-[10px] text-slate-400">
                                        {new Date(doc.data_upload).toLocaleDateString('pt-BR')} - {doc.tipo_documento.split('/')[1].toUpperCase()}
                                    </p>
                                </div>
                            </div>

                            <div className="flex space-x-2">
                                <a
                                    href={doc.url_arquivo}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-lg bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-600"
                                    title="Visualizar"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                </a>
                                <button
                                    onClick={() => handleDelete(doc)}
                                    className="rounded-lg bg-slate-50 p-2 text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
                                    title="Excluir"
                                >
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl bg-slate-50/50 py-8 text-center border border-slate-100 border-dashed">
                    <p className="text-sm text-slate-400 italic">Nenhum documento anexado.</p>
                </div>
            )}
        </div>
    )
}
