import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

async function api(path, method = "GET", description) {
    const options = { method };
    if (description !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify({ description });
    }
    const response = await fetch("/api" + path, options);
    if (!response.ok) throw new Error("Todo request failed (" + response.status + ")");
    return response.json();
}

function TodoList() {
    const [todos, setTodos] = useState([]);
    const [description, setDescription] = useState("");
    const [editing, setEditing] = useState(null);
    const [error, setError] = useState("");
    async function refresh() {
        setTodos(await api("/todos"));
    }
    async function run(action) {
        try {
            setError("");
            await action();
            await refresh();
        } catch (failure) {
            setError(failure.message);
        }
    }
    useEffect(() => { run(async () => {}); }, []);
    return <>
        <h1>Todo list</h1>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={event => {
            event.preventDefault();
            run(async () => {
                await api(editing ? "/todos/" + editing : "/todos", editing ? "PUT" : "POST", description);
                setDescription("");
                setEditing(null);
            });
        }}>
            <label>Task <input value={description} required maxLength={255}
                onChange={event => setDescription(event.target.value)} /></label>
            <button>{editing ? "Save edit" : "Add task"}</button>
            {editing && <button type="button" onClick={() => {
                setEditing(null);
                setDescription("");
            }}>Cancel</button>}
        </form>
        <ul>{todos.map(todo => <li key={todo.todo_id}>
            {todo.description}{" "}
            <button onClick={() => {
                setEditing(todo.todo_id);
                setDescription(todo.description);
            }}>Edit</button>{" "}
            <button onClick={() => run(() => api("/todos/" + todo.todo_id, "DELETE"))}>Delete</button>
        </li>)}</ul>
    </>;
}

createRoot(document.getElementById("root")).render(<TodoList />);
