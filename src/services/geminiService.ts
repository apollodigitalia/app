
import { GoogleGenAI } from "@google/genai";
import { ClientNiche, AIAgent } from "../types/types";

export class AIService {
  async getChatResponse(message: string, client: ClientNiche, agent?: AIAgent) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    // Prioritiza o agente selecionado, fallback para os campos legados do cliente
    const agentName = agent?.name || client.ai_agent_name || "Apollo AI";
    const agentRole = agent?.role || client.ai_agent_role || `Consultor Estratégico em ${client.niche}`;
    const aiContext = agent?.context || client.ai_context || "";

    const systemInstruction = `Você é o ${agentName}, atuando como ${agentRole}. 
        Seu objetivo é prestar consultoria de alto nível para a empresa "${client.name}", que atua no nicho: "${client.niche}".
        
        Descrição do Cliente: "${client.description}".
        
        ${aiContext ? `DIRETRIZES DE PERSONA E CONTEXTO ESPECÍFICO: "${aiContext}".` : 'Mantenha um tom profissional, direto e focado em resultados de marketing digital.'}
        
        Suas respostas devem ser baseadas em dados, estratégias de ROI e psicologia de conversão. 
        Sempre que sugerir algo, explique o "porquê" estratégico por trás da recomendação.
        Formate suas respostas utilizando Markdown para clareza (tópicos, negrito, etc).`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: message,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
      });

      return response.text;
    } catch (error: any) {
      console.error("Gemini AI Error:", error);
      const errorMsg = error?.message || "Erro inesperado na conexão com a IA";
      return `Desculpe, tive um problema técnico ao processar sua análise (${errorMsg}). Por favor, tente novamente em alguns instantes.`;
    }
  }
}

export const aiService = new AIService();