import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "");

export async function getAiRecommendation(message: string, context: string) {
    // Fallback Mock if API Key is missing
    if (!process.env.GOOGLE_GEMINI_API_KEY) {
        console.warn("GOOGLE_GEMINI_API_KEY não encontrada. Usando fallback mock.");
        return `Com base na sua necessidade ("${message}"), encontrei os seguintes fornecedores no sistema:
        
${context}

*Nota: Esta é uma resposta de demonstração (mock) pois a chave da API de IA não foi configurada.*`;
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
            Você é um assistente inteligente de um sistema de gestão de fornecedores.
            Sua tarefa é ajudar o usuário a encontrar os melhores parceiros com base na necessidade dele.
            
            CONTEXTO DE FORNECEDORES NO BANCO:
            ${context}
            
            MENSAGEM DO USUÁRIO:
            "${message}"
            
            INSTRUÇÕES:
            1. Analise os fornecedores fornecidos no contexto.
            2. Recomende os mais adequados para a necessidade do usuário.
            3. Destaque os fornecedores "PREFERENCIAIS" (VIP).
            4. Se não encontrar nenhum fornecedor adequado no contexto, informe educadamente.
            5. Responda em Português de forma profissional e amigável.
            6. Não use Markdown complexo, foque em clareza.
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Erro na API de IA:", error);
        return "Desculpe, ocorreu um erro ao processar sua recomendação com IA.";
    }
}
