
import { GoogleGenAI } from "@google/genai";
import { Language, ScriptData, Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getGenerationPrompt = (gameName: string, language: Language): string => {
  if (language === Language.RU) {
    return `
Ты — сценарист, который пишет краткие, информативные и динамичные сценарии для YouTube Shorts по обзорам игр. Твоя задача — создать сценарий для игры "${gameName}".

Сценарий должен быть написан на русском языке в формате Markdown.

Структура сценария:
- **Жанр игры.**
- **Краткое описание:** Возьми за основу описание из Steam, но сделай его короче и динамичнее.
- **Разработчик.**
- **Сюжет:** Очень кратко, буквально в двух-трех предложениях.
- **Персонажи:** Упомяни главных героев или классы, если применимо.
- **Мнение игроков:** Используя поиск в интернете, найди, что игрокам нравится и что не нравится в игре. Изложи это кратко.
- **Похожие игры:** Назови 2-3 игры, на которые похожа эта.
- **Дата выхода:** Если игра еще не вышла, укажи дату релиза.

ВАЖНЫЕ ПРАВИЛА:
- **Без воды:** Только факты и суть.
- **Без обращений к зрителю:** Никаких "Привет, ребята!", "Как вам такое?" или "Оцените!".
- **Только обзор:** Не задавай риторических вопросов и не выражай чрезмерного восторга. Просто представь информацию.

Начинай сценарий сразу с обзора.
    `;
  }
  return `
You are a scriptwriter creating concise, informative, and dynamic scripts for YouTube Shorts game reviews. Your task is to create a script for the game "${gameName}".

The script must be in English and formatted as Markdown.

Script Structure:
- **Game Genre.**
- **Short Description:** Base it on the Steam description, but make it shorter and more dynamic.
- **Developer.**
- **Plot:** Very briefly, just two or three sentences.
- **Characters:** Mention main characters or classes if applicable.
- **Player Feedback:** Using internet search, find what players like and dislike about the game. Summarize it briefly.
- **Similar Games:** Name 2-3 similar games.
- **Release Date:** If the game is not yet released, state the release date.

IMPORTANT RULES:
- **No filler:** Only facts and substance.
- **No audience address:** No "Hey guys!", "What do you think?", or "Check this out!".
- **Review only:** Do not ask rhetorical questions or express excessive excitement. Just present the information.

Start the script directly with the review.
  `;
};

const getEditPrompt = (currentScript: string, editInstruction: string, language: Language): string => {
  const langName = language === Language.RU ? 'Russian' : 'English';
  return `
You are an expert script editor. Your task is to revise the provided game review script based on a specific instruction.

The original language of the script is ${langName}. Your response MUST be in the same language.

**Original Script:**
---
${currentScript}
---

**Edit Instruction:**
---
${editInstruction}
---

Please provide ONLY the revised script as your response. Do not add any extra text, explanations, or apologies.
  `;
}

export const generateScript = async (gameName: string, language: Language): Promise<ScriptData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: getGenerationPrompt(gameName, language),
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const script = response.text.trim();
    const rawSources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources: Source[] = rawSources
        .map((chunk: any) => ({
            uri: chunk.web?.uri || '',
            title: chunk.web?.title || 'Untitled Source',
        }))
        .filter((source: Source) => source.uri);

    // Deduplicate sources
    const uniqueSources = Array.from(new Map(sources.map(item => [item.uri, item])).values());

    return { script, sources: uniqueSources };

  } catch (error) {
    console.error("Error generating script:", error);
    throw new Error("Failed to generate script. Please check the game name and try again.");
  }
};

export const editScript = async (currentScript: string, editInstruction: string, language: Language): Promise<string> => {
    if (!editInstruction.trim()) {
        throw new Error("Edit instruction cannot be empty.");
    }
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: getEditPrompt(currentScript, editInstruction, language),
        });

        return response.text.trim();

    } catch(error) {
        console.error("Error editing script:", error);
        throw new Error("Failed to edit script. The AI could not process the request.");
    }
};
