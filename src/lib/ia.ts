import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

const openai = new OpenAI({
    apiKey: apiKey,
});

export async function getAiRecommendation(userMessage: string, context: string) {
    if (!apiKey) {
        return `[FALLBACK MOCK] Com base na sua necessidade: "${userMessage}", recomendamos os seguintes fornecedores encontrados:
    
${context}

*Nota: Esta é uma resposta de simulação pois a chave OpenAI não foi detectada.*`;
    }

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "Você é um assistente especializado em recomendar fornecedores corporativos de forma objetiva e profissional."
                },
                {
                    role: "user",
                    content: `
            NECESSIDADE DO USUÁRIO:
            "${userMessage}"

            FORNECEDORES ENCONTRADOS NO BANCO:
            ${context}

            INSTRUÇÕES:
            1. Analise a necessidade do usuário e compare com os fornecedores disponíveis.
            2. Recomende os mais adequados (máximo 3).
            3. Destaque os fornecedores "PREFERENCIAIS" se forem relevantes.
            4. Responda em tópicos claros.
            5. Seja profissional e direto.
          `
                }
            ],
            temperature: 0.7,
            max_tokens: 500,
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('Erro na OpenAI:', error);
        throw new Error('Falha ao processar recomendação de IA.');
    }
}
