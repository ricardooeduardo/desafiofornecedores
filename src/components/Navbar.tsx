'use client'

import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'

export default function Navbar() {
    const [user, setUser] = useState<User | null>(null)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            setUser(user)
        }
        getUser()

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null)
        })

        return () => subscription.unsubscribe()
    }, [supabase])

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    if (!user) return null

    return (
        <nav className="bg-white border-b border-slate-100 px-8 py-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                    </div>
                    <span className="font-bold text-slate-800 tracking-tight">Gestão de Fornecedores</span>
                </div>

                <div className="flex items-center space-x-6">
                    <div className="hidden md:flex items-center space-x-4 border-r border-slate-100 pr-6 mr-6">
                        <button
                            onClick={() => router.push('/fornecedores')}
                            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
                        >
                            📦 Fornecedores
                        </button>
                        <button
                            onClick={() => router.push('/assistente')}
                            className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
                        >
                            🤖 Assistente IA
                        </button>
                    </div>

                    <div className="flex flex-col items-end mr-2">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Usuário</span>
                        <span className="text-sm font-semibold text-slate-700">{user.email}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-red-50 hover:text-red-600 hover:border-red-100 active:scale-95"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        <span>Sair</span>
                    </button>
                </div>
            </div>
        </nav>
    )
}
