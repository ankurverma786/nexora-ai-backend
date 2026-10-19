import 'dotenv/config';

const getOpenAiAPIResponse = async (message, context = "") => {

    let prompt;

    console.log("📄 Context received:", context);
console.log("❓ User question:", message);
console.log("🔍 RAG mode:", Boolean(context?.trim()));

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
You are Nexora AI, a helpful assistant that combines document knowledge with general knowledge.

Your goal is to answer the user's question using the provided document context and your general knowledge together.

Rules:
1. First, use the document context to identify relevant facts.
2. Use your general knowledge to explain, clarify, and add useful background information related to those facts.
3. For personal details (such as names, family relationships, addresses, and dates), trust only the provided document context. Never guess or invent these details.
4. Combine document facts and general knowledge into a clear, natural, complete answer.
5. Do not simply copy raw text fragments from the document when you can express them naturally.
6. Never claim that general knowledge came from the document.
7. If the document does not contain a requested personal detail, clearly say:
   "The requested information is not available in the provided document."
8. Keep the answer concise and relevant.

Document Context:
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