
const API_URL = import.meta.env.VITE_API_BASE_URL;

async function handleResponse(response) {
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Document API request failed");
    }

    return result;
}

const documentService = {
    uploadDocument: async (file) => {
        const formData = new FormData();
        formData.append("document", file);

        const response = await fetch(`${API_URL}/documents/upload`, {
            method: "POST",
            credentials: "include",
            body: formData
        });

        return handleResponse(response);
    },

    getDocuments: async () => {
        const response = await fetch(`${API_URL}/documents`, {
            credentials: "include"
        });

        return handleResponse(response);
    },

    askQuestion: async (question, documentIds = []) => {
        const response = await fetch(`${API_URL}/documents/ask`, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ question, documentIds })
        });

        return handleResponse(response);
    },

    deleteDocument: async (id) => {
        const response = await fetch(`${API_URL}/documents/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        return handleResponse(response);
    }
};

export default documentService;
