
import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";
const SOCKET_URL = API.replace(/\/api\/?$/, "");

export default function ActivityChatPage() {
    const { user } = useAuth();

    const [socket, setSocket] = useState(null);
    const [activities, setActivities] = useState([]);
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [content, setContent] = useState("");
    const [unread, setUnread] = useState(0);
    const [error, setError] = useState("");
    const [online, setOnline] = useState(false);

    const bottomRef = useRef(null);
    const selectedUserRef = useRef(null);

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    const request = async (url, options = {}) => {
        const response = await fetch(`${API}${url}`, {
            ...options,
            credentials: "include",
            headers: {
                ...(options.body ? { "Content-Type": "application/json" } : {}),
                ...options.headers
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Request failed");
        }

        return data;
    };

    // Load initial data.
    useEffect(() => {
        let active = true;

        async function loadData() {
            try {
                const [activityData, userData] = await Promise.all([
                    request("/activity"),
                    request("/chat/users")
                ]);

                if (!active) return;

                setActivities(activityData.data);
                setUsers(userData.data);
            } catch (err) {
                if (active) setError(err.message);
            }
        }

        loadData();

        return () => {
            active = false;
        };
    }, []);

    // Connect authenticated Socket.IO client.
    useEffect(() => {
        if (!user) return;

        const connection = io(SOCKET_URL, {
            withCredentials: true,
            transports: ["websocket", "polling"]
        });

        setSocket(connection);

        connection.on("connect", () => {
            setOnline(true);
            setError("");
        });

        connection.on("disconnect", () => {
            setOnline(false);
        });

        connection.on("connect_error", (err) => {
            setOnline(false);
            setError(`Socket connection failed: ${err.message}`);
        });

        connection.on("activity:new", (activity) => {
            setActivities(prev => [
                activity,
                ...prev.filter(item => item._id !== activity._id)
            ].slice(0, 50));
        });

        connection.on("chat:message", (message) => {
            const activeUser = selectedUserRef.current;
            const senderId = message.sender?._id;

            if (activeUser && senderId === activeUser._id) {
                setMessages(prev =>
                    prev.some(m => m._id === message._id)
                        ? prev
                        : [...prev, message]
                );

                request(`/chat/read/${senderId}`, {
                    method: "PATCH"
                }).catch(console.error);
            } else {
                setUnread(prev => prev + 1);
            }
        });

        connection.on("notification:new", () => {
            // Notification badge is updated by the message event.
        });

        return () => {
            connection.disconnect();
            setSocket(null);
        };
    }, [user]);

    // Load selected user's conversation.
    useEffect(() => {
        if (!selectedUser) {
            setMessages([]);
            return;
        }

        let active = true;

        async function loadMessages() {
            try {
                const result = await request(
                    `/chat/messages/${selectedUser._id}`
                );

                if (active) {
                    setMessages(result.data);
                    setUnread(0);
                }
            } catch (err) {
                if (active) setError(err.message);
            }
        }

        loadMessages();

        return () => {
            active = false;
        };
    }, [selectedUser]);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();

        if (!content.trim() || !selectedUser) return;

        const text = content.trim();
        setContent("");
        setError("");

        try {
            const result = await request("/chat/messages", {
                method: "POST",
                body: JSON.stringify({
                    receiverId: selectedUser._id,
                    content: text
                })
            });

            setMessages(prev =>
                prev.some(m => m._id === result.data._id)
                    ? prev
                    : [...prev, result.data]
            );
        } catch (err) {
            setContent(text);
            setError(err.message);
        }
    };

    const formatDate = (date) =>
        new Date(date).toLocaleString();

    return (
        <section className="activity-page">
            <div className="main__head">
                <div>
                    <h1>Workspace Activity & Chat</h1>
                    <p>Live team updates and private messages.</p>
                </div>

                <span className={online ? "online" : "offline"}>
                    {online ? "● Connected" : "● Disconnected"}
                </span>
            </div>

            {error && (
                <div className="alert alert--error">{error}</div>
            )}

            <div className="activity-grid">

                {/* LIVE ACTIVITY FEED */}
                <section className="panel activity-panel">
                    <h2>Live Activity Feed</h2>
                    <p className="muted">
                        Real-time workspace activities
                    </p>

                    <div className="activity-list">
                        {activities.length === 0 && (
                            <p className="muted">No activities yet.</p>
                        )}

                        {activities.map(activity => (
                            <article
                                className="activity-item"
                                key={activity._id}
                            >
                                <div className="activity-avatar">
                                    {activity.user?.name?.charAt(0) || "U"}
                                </div>

                                <div>
                                    <strong>
                                        {activity.user?.name || "User"}
                                    </strong>

                                    <p>{activity.description}</p>

                                    <small>
                                        {formatDate(activity.createdAt)}
                                    </small>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* PRIVATE CHAT */}
                <section className="panel chat-panel">
                    <h2>
                        Team Chat
                        {unread > 0 && (
                            <span className="unread-badge">
                                {unread} new
                            </span>
                        )}
                    </h2>

                    <label className="chat-label">
                        Select team member
                    </label>

                    <select
                        value={selectedUser?._id || ""}
                        onChange={(e) => {
                            const selected = users.find(
                                u => u._id === e.target.value
                            );
                            setSelectedUser(selected || null);
                        }}
                    >
                        <option value="">Choose a user</option>

                        {users.map(u => (
                            <option key={u._id} value={u._id}>
                                {u.name} ({u.role})
                            </option>
                        ))}
                    </select>

                    <div className="chat-messages">
                        {!selectedUser && (
                            <p className="muted">
                                Select a team member to start chatting.
                            </p>
                        )}

                        {selectedUser && messages.map(message => {
                            const isMine =
                                message.sender?._id === user?.id;

                            return (
                                <div
                                    key={message._id}
                                    className={`chat-message ${isMine ? "mine" : "theirs"
                                        }`}
                                >
                                    <strong>
                                        {isMine ? "You" : message.sender?.name}
                                    </strong>

                                    <p>{message.content}</p>

                                    <small>
                                        {formatDate(message.createdAt)}
                                    </small>
                                </div>
                            );
                        })}

                        <div ref={bottomRef} />
                    </div>

                    <form
                        className="chat-form"
                        onSubmit={sendMessage}
                    >
                        <input
                            type="text"
                            placeholder="Type your message..."
                            value={content}
                            onChange={e => setContent(e.target.value)}
                            maxLength={2000}
                            disabled={!selectedUser}
                        />

                        <button
                            className="btn btn--primary"
                            type="submit"
                            disabled={!selectedUser || !content.trim()}
                        >
                            Send
                        </button>
                    </form>
                </section>

            </div>
        </section>
    );
}
