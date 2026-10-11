import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});



export async function generateEmbedding(text) {

    // console.log("------ EMBEDDING SERVICE ------");

    // console.log("Text received:", text);

    const response = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: text
    });

    const embedding = response.embeddings[0].values;

    // console.log(
    //     "Embedding generated successfully"
    // );

    // console.log(
    //     "Embedding length:",
    //     embedding.length
    // );

    // console.log(
    //     "First 10 values:",
    //     embedding.slice(0, 10)
    // );

    // console.log("-------------------------------");

    return embedding;
}





