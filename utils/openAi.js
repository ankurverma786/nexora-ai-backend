import 'dotenv/config';

const getOpenAiAPIResponse = async (message, context = "") => {

    let prompt;

    // =====================================
    // NORMAL AI MODE
    // =====================================

    if (!context || context.trim() === "") {

        prompt = `
You are a helpful AI assistant.

Answer the user's question normally using your general knowledge.

Rules:
1. Give a clear and accurate answer.
2. You may use your general knowledge.
3. Do not say that information is unavailable just because no document context was provided.
4. Keep the answer concise and helpful.

User Question:
${message}
`;

    }

    // =====================================
    // RAG MODE
    // =====================================

    else {

        prompt = `
You are a RAG assistant.

Answer ONLY using information explicitly present in the provided context.

Rules:
1. Never complete an incomplete sentence using your own knowledge.
2. Never infer missing information.
3. Never invent facts.
4. If the context does not contain the answer, clearly say:
   "The information is not available in the provided document."
5. Keep the answer concise and factual.

Context:
-------------------------
${context}
-------------------------

User Question:
${message}
`;
    }


    const options = {

        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": process.env.GEMINI_API_KEY
        },

        body: JSON.stringify({

            contents: [
                {
                    parts: [
                        {
                            text: prompt
                        }
                    ]
                }
            ]

        })
    };


    try {

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            options
        );


        const data = await response.json();


        if (!response.ok) {

            console.log(
                "Gemini API Error:",
                data
            );

            throw new Error(
                data?.error?.message ||
                "Gemini API request failed"
            );
        }


        const text =
            data.candidates?.[0]?.content?.parts?.[0]?.text;


        if (!text) {

            throw new Error(
                "No text received from Gemini API"
            );
        }


        return text;


    } catch (err) {

        console.log(
            "OpenAI/Gemini Error:",
            err
        );

        throw err;
    }
};


export default getOpenAiAPIResponse;