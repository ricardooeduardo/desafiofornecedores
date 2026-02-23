import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(req: Request) {
    try {
        const { mensagem } = await req.json();

        if (!mensagem) {
            return NextResponse.json({ error: 'Mensagem obrigatória' }, { status: 400 });
        }

        // 1️⃣ Buscar fornecedores com dados completos
        console.log('Iniciando busca no Supabase para RAG...');
        const { data: fornecedores, error } = await supabaseAdmin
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
            `);

        if (error) {
            console.error('Erro na busca do Supabase:', error);
            throw error;
        }

        console.log(`Encontrados ${fornecedores?.length || 0} fornecedores no total.`);

        // 2️⃣ Filtrar relacionados (Melhorado com palavras-chave)
        const keywords = mensagem.toLowerCase().split(/\s+/).filter(w => w.length > 2);

        const relacionados = (fornecedores || []).filter(f => {
            const searchString = JSON.stringify(f).toLowerCase();
            // Se o usuário digitou uma frase, verificamos se alguma palavra importante bate
            // ou se a frase inteira bate (caso seja um nome específico)
            return keywords.some(word => searchString.includes(word)) || searchString.includes(mensagem.toLowerCase());
        }).slice(0, 7);

        console.log(`Relacionados encontrados: ${relacionados.length}`);

        const contexto = relacionados.map(f => {
            const prods = f.fornecedor_produtos?.map((p: any) => p.produtos?.nome).filter(Boolean).join(', ') || 'N/A';
            const servs = f.fornecedor_servicos?.map((s: any) => s.servicos?.nome).filter(Boolean).join(', ') || 'N/A';
            const reps = f.representantes?.map((r: any) => `${r.nome} (${r.telefone})`).join('; ') || 'N/A';

            return `
Fornecedor: ${f.nome}
Local: ${f.cidade}/${f.estado}
Preferencial: ${f.preferencial ? "Sim" : "Não"}
Produtos: ${prods}
Serviços: ${servs}
Representantes: ${reps}
`.trim();
        }).join('\n---\n') || "";

        // 3️⃣ Chamar OpenAI diretamente conforme solicitado
        console.log('Chamando OpenAI API...');
        const respostaIA = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: "Você é um assistente especializado em recomendar fornecedores corporativos de forma objetiva e profissional."
                    },
                    {
                        role: "user",
                        content: `
Necessidade: ${mensagem}

Fornecedores encontrados no banco:
${contexto || "Nenhum fornecedor encontrado no banco para esta necessidade específica."}

INSTRUÇÕES:
1. Recomende os mais adequados e destaque os preferenciais.
2. Seja profissional, direto e use tópicos claros.
3. Se não houver fornecedores adequados, informe educadamente.
`
                    }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        const data = await respostaIA.json();

        if (data.error) {
            console.error('Erro retornado pela OpenAI:', data.error);

            // Fallback Mock em caso de erro de cota ou limite (429)
            const mockTexto = `[MOCK - FALLBACK] Com base na sua necessidade, os seguintes fornecedores no banco podem ajudar:

${contexto || "Não encontramos fornecedores específicos no banco para esta busca."}

*Nota: Esta é uma resposta de simulação do assistente pois a API da OpenAI retornou um erro (provavelmente limite de cota: ${data.error.message || '429'}).*`;

            return NextResponse.json({
                resposta: mockTexto,
                fornecedoresRelacionados: relacionados || []
            });
        }

        console.log('Resposta recebida da OpenAI com sucesso.');
        const texto = data.choices[0].message.content;

        // Retornar tanto o texto quanto as fontes para renderizar cards
        return NextResponse.json({
            resposta: texto,
            fornecedoresRelacionados: relacionados || []
        });

    } catch (error: any) {
        console.error('Erro na rota /api/ia:', error);
        return NextResponse.json({ error: 'Erro interno no servidor' }, { status: 500 });
    }
}
