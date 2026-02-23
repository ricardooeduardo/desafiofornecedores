import { supabaseAdmin } from '@/lib/supabase';

export async function getFornecedoresForRag(query: string) {
    // Extrair palavras-chave básicas
    const keywords = query.split(' ').filter(word => word.length > 3);

    // Se não houver keywords, usamos a query inteira
    const filterTerm = keywords.length > 0 ? keywords.join(' | ') : query;

    // Busca no banco usando join relacional
    // Nota: Usamos ilike ou busca de texto para encontrar relevância básica
    const { data, error } = await supabaseAdmin
        .from('fornecedores')
        .select(`
      id,
      nome,
      cnpj,
      email_empres,
      telefone_emp,
      site,
      descricao,
      cep,
      logradouro,
      numero,
      bairro,
      cidade,
      estado,
      complemento,
      preferencial,
      fornecedor_produtos(produtos(nome)),
      fornecedor_servicos(servicos(nome)),
      representantes(nome, telefone, email)
    `)
        .or(`nome.ilike.%${query}%, descricao.ilike.%${query}%, cidade.ilike.%${query}%`)
        .order('preferencial', { ascending: false })
        .limit(5);

    if (error) {
        console.error('Erro ao buscar dados para RAG:', error);
        return [];
    }

    return data;
}

export function formatContext(fornecedores: any[]) {
    if (!fornecedores || fornecedores.length === 0) {
        return "Nenhum fornecedor relevante encontrado no banco de dados.";
    }

    return fornecedores.map(f => {
        const prods = f.fornecedor_produtos?.map((p: any) => p.produtos?.nome).join(', ') || 'N/A';
        const servs = f.fornecedor_servicos?.map((s: any) => s.servicos?.nome).join(', ') || 'N/A';
        const reps = f.representantes?.map((r: any) => `${r.nome} (${r.telefone})`).join('; ') || 'N/A';

        return `
Fornecedor: ${f.nome}
Local: ${f.cidade}/${f.estado}
Preferencial: ${f.preferencial ? 'Sim' : 'Não'}
Descrição: ${f.descricao || 'N/A'}
Produtos: ${prods}
Serviços: ${servs}
Representantes: ${reps}
    `.trim();
    }).join('\n---\n');
}
