import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');

    if (!query) {
        return NextResponse.json({ error: 'Query parameter is required' }, { status: 400 });
    }

    const supabase = createClient();

    try {
        // Busca avançada: Fornecedores vinculados a produtos ou serviços que contenham o termo
        const { data, error } = await supabase
            .from('fornecedores')
            .select(`
                *,
                fornecedor_produtos!inner(produtos!inner(nome)),
                fornecedor_servicos!inner(servicos!inner(nome))
            `)
            .or(`nome.ilike.%${query}%, cidade.ilike.%${query}%, fornecedor_produtos.produtos.nome.ilike.%${query}%, fornecedor_servicos.servicos.nome.ilike.%${query}%`)
            .order('preferencial', { ascending: false })
            .order('nome', { ascending: true });

        if (error) throw error;

        // Transformar para um formato limpo
        const transformed = (data || []).map(f => ({
            id: f.id,
            nome: f.nome,
            cidade: f.cidade,
            estado: f.estado,
            preferencial: f.preferencial,
            produtos: f.fornecedor_produtos?.map((p: any) => p.produtos?.nome) || [],
            servicos: f.fornecedor_servicos?.map((s: any) => s.servicos?.nome) || []
        }));

        return NextResponse.json(transformed);
    } catch (error: any) {
        console.error('Search error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
