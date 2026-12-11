
require("dotenv").config();

async function testGemini() {
    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_EMBEDDING_MODEL}:embedContent`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "x-goog-api-key": process.env.GEMINI_API_KEY
                },
                body: JSON.stringify({
                    content: {
                        parts: [
                            {
                                text: "PulseWorks AI document intelligence"
                            }
                        ]
                    },
                    taskType: "RETRIEVAL_DOCUMENT",
                    outputDimensionality: 1536
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(JSON.stringify(data));
        }

        console.log("Gemini connection successful!");
        console.log(
            "Embedding dimensions:",
            data.embedding.values.length
        );

    } catch (error) {
        console.error("Gemini test failed:", error.message);
    }
}

testGemini();
