
const EMBEDDING_MODEL =
    process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";

const OLLAMA_BASE_URL =
    process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";

const EMBEDDING_DIMENSIONS = 768;

// Split document text into overlapping chunks
function splitText(text, chunkSize = 1200, overlap = 200) {
    const chunks = [];

    const cleanText = text
        .replace(/\r/g, "")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

    let start = 0;

    while (start < cleanText.length) {
        let end = Math.min(start + chunkSize, cleanText.length);

        if (end < cleanText.length) {
            const boundary = cleanText.lastIndexOf("\n", end);

            if (boundary > start + chunkSize * 0.6) {
                end = boundary;
            }
        }

        const chunk = cleanText.slice(start, end).trim();

        if (chunk) {
            chunks.push(chunk);
        }

        if (end >= cleanText.length) break;

        start = Math.max(start + 1, end - overlap);
    }

    return chunks;
}

// Normalize embedding vector
function normalizeEmbedding(values) {
    const magnitude = Math.sqrt(
        values.reduce((sum, value) => sum + value * value, 0)
    );

    if (!magnitude) {
        throw new Error("Ollama returned an invalid embedding");
    }

    return values.map(value => value / magnitude);
}

// Generate embeddings using local Ollama
async function generateEmbeddings(texts) {
    if (!Array.isArray(texts) || texts.length === 0) {
        return [];
    }

    const embeddings = [];

    // Process in batches to avoid oversized requests
    for (let i = 0; i < texts.length; i += 20) {
        const batch = texts.slice(i, i + 20);

        const response = await fetch(
            `${OLLAMA_BASE_URL}/api/embed`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    model: EMBEDDING_MODEL,
                    input: batch
                }),

                signal: AbortSignal.timeout(120000)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            console.error("Ollama embedding error:", result);

            throw new Error(
                result.error || "Ollama embedding generation failed"
            );
        }

        if (
            !Array.isArray(result.embeddings) ||
            result.embeddings.length !== batch.length
        ) {
            throw new Error("Invalid embedding response from Ollama");
        }

        for (const vector of result.embeddings) {
            if (
                !Array.isArray(vector) ||
                vector.length !== EMBEDDING_DIMENSIONS ||
                !vector.every(Number.isFinite)
            ) {
                throw new Error(
                    "Unexpected Ollama embedding dimensions"
                );
            }

            embeddings.push(normalizeEmbedding(vector));
        }
    }

    return embeddings;
}

// Extract document text
async function extractDocumentText(file) {
    if (file.mimetype === "application/pdf") {
        const pdfParse = require("pdf-parse");
        const result = await pdfParse(file.buffer);

        return result.text;
    }

    if (
        file.mimetype ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
        const mammoth = require("mammoth");

        const result = await mammoth.extractRawText({
            buffer: file.buffer
        });

        return result.value;
    }

    if (file.mimetype === "text/plain") {
        return file.buffer.toString("utf8");
    }

    throw new Error("Unsupported document format");
}

module.exports = {
    splitText,
    generateEmbeddings,
    extractDocumentText
};
