
import { useEffect, useState } from "react";
import documentService from "../services/documentService";

function DocumentAI() {
    const [documents, setDocuments] = useState([]);
    const [file, setFile] = useState(null);
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(false);
    const [asking, setAsking] = useState(false);
    const [error, setError] = useState("");

    const loadDocuments = async () => {
        try {
            const result = await documentService.getDocuments();
            setDocuments(result.documents || []);
        } catch (err) {
            setError(err.message || "Could not load documents.");
        }
    };

    useEffect(() => {
        loadDocuments();
    }, []);

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!file) {
            setError("Please select a document.");
            return;
        }

        setLoading(true);
        setError("");
        setAnswer(null);

        try {
            await documentService.uploadDocument(file);
            setFile(null);
            e.target.reset();
            await loadDocuments();
            alert("Document uploaded and processed successfully!");
        } catch (err) {
            setError(err.message || "Document upload failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleAsk = async (e) => {
        e.preventDefault();

        if (!question.trim()) {
            setError("Please enter a question.");
            return;
        }

        setAsking(true);
        setError("");
        setAnswer(null);

        try {
            const result = await documentService.askQuestion(question);
            setAnswer(result);
        } catch (err) {
            setError(err.message || "Could not answer your question.");
        } finally {
            setAsking(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this document?")) return;

        try {
            await documentService.deleteDocument(id);
            await loadDocuments();
            setAnswer(null);
        } catch (err) {
            setError(err.message || "Delete failed.");
        }
    };

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <h1>Document Intelligence</h1>
                <p>Upload documents and ask questions using AI-powered RAG.</p>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            <section style={styles.card}>
                <h2>Upload Document</h2>
                <p>Supported formats: PDF, DOCX and TXT. Maximum size: 10 MB.</p>

                <form onSubmit={handleUpload}>
                    <input
                        type="file"
                        accept=".pdf,.docx,.txt"
                        onChange={(e) => setFile(e.target.files[0] || null)}
                    />

                    <button disabled={loading || !file} style={styles.button}>
                        {loading ? "Processing document..." : "Upload Document"}
                    </button>
                </form>
            </section>

            <section style={styles.card}>
                <h2>Your Documents ({documents.length})</h2>

                {documents.length === 0 ? (
                    <p>No documents uploaded yet.</p>
                ) : (
                    documents.map((doc) => (
                        <div key={doc._id} style={styles.document}>
                            <div>
                                <strong>{doc.fileName}</strong>
                                <p>Status: {doc.status} | Chunks: {doc.chunkCount}</p>
                            </div>

                            <button
                                onClick={() => handleDelete(doc._id)}
                                style={styles.deleteButton}
                            >
                                Delete
                            </button>
                        </div>
                    ))
                )}
            </section>

            <section style={styles.card}>
                <h2>Ask Questions on Documents</h2>

                <form onSubmit={handleAsk}>
                    <textarea
                        value={question}
                        onChange={(e) => setQuestion(e.target.value)}
                        placeholder="Example: Summarize this document..."
                        rows="4"
                        style={styles.textarea}
                    />

                    <button disabled={asking || !question.trim()} style={styles.button}>
                        {asking ? "Finding answer..." : "Ask AI"}
                    </button>
                </form>

                {answer && (
                    <div style={styles.answer}>
                        <h3>AI Answer</h3>
                        <p style={{ whiteSpace: "pre-wrap" }}>{answer.answer}</p>

                        <h3>Sources</h3>
                        {answer.sources?.map((source, index) => (
                            <div key={index} style={styles.source}>
                                <strong>{source.fileName}</strong>
                                <p>Chunk: {source.chunkIndex}</p>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

const styles = {
    page: {
        maxWidth: "1000px",
        margin: "30px auto",
        padding: "20px",
        color: "#1f2937"
    },
    header: {
        marginBottom: "25px"
    },
    card: {
        background: "#ffffff",
        padding: "24px",
        borderRadius: "12px",
        marginBottom: "22px",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
    },
    button: {
        display: "block",
        marginTop: "15px",
        padding: "12px 22px",
        background: "#2563eb",
        color: "white",
        border: "none",
        borderRadius: "7px",
        cursor: "pointer"
    },
    deleteButton: {
        background: "#dc2626",
        color: "white",
        border: "none",
        padding: "9px 14px",
        borderRadius: "6px",
        cursor: "pointer"
    },
    document: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid #e5e7eb",
        padding: "12px 0",
        gap: "12px"
    },
    textarea: {
        width: "100%",
        boxSizing: "border-box",
        padding: "12px",
        border: "1px solid #d1d5db",
        borderRadius: "7px",
        resize: "vertical"
    },
    answer: {
        marginTop: "22px",
        padding: "18px",
        background: "#f3f4f6",
        borderRadius: "8px"
    },
    source: {
        padding: "10px",
        marginTop: "8px",
        background: "white",
        borderRadius: "6px"
    },
    error: {
        padding: "12px",
        marginBottom: "15px",
        background: "#fee2e2",
        color: "#991b1b",
        borderRadius: "7px"
    }
};

export default DocumentAI;
