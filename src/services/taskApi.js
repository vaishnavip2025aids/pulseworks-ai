const API_URL = import.meta.env.VITE_API_BASE_URL;

export const getTasks = async () => {
    const response = await fetch(`${API_URL}/tasks`);

    if (!response.ok) {
        throw new Error("Failed to fetch tasks");
    }

    const result = await response.json();
    return result.data;
};

export const createTask = async (task) => {
    const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(task)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Failed to create task");
    }

    return result.data;
};

export const deleteTask = async (id) => {
    const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        throw new Error("Failed to delete task");
    }

    return response.json();
};