const http = require("node:http");
const { Pool } = require("pg");

const db = new Pool({ connectionTimeoutMillis: 3000 });

async function readDescription(request) {
    let body = "";
    for await (const chunk of request) {
        body += chunk;
        if (body.length > 4096) throw new RangeError("Request is too large");
    }
    const description = JSON.parse(body)?.description;
    if (typeof description !== "string" || !description.trim() || description.trim().length > 255) {
        throw new RangeError("Enter a description of 1–255 characters");
    }
    return description.trim();
}

const server = http.createServer(async (request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    const method = request.method;
    const id = /^\/todos\/([1-9]\d{0,8})$/.exec(path)?.[1];
    const send = (status, data) => {
        response.writeHead(status, { "Content-Type": "application/json" });
        response.end(JSON.stringify(data));
    };
    try {
        if (path === "/health" && method === "GET") {
            await db.query("SELECT 1 FROM todo LIMIT 1");
            return send(200, { status: "ok" });
        }
        if (path === "/todos" && method === "GET") {
            const result = await db.query("SELECT * FROM todo ORDER BY todo_id");
            return send(200, result.rows);
        }
        if (path === "/todos" && method === "POST") {
            const result = await db.query("INSERT INTO todo(description) VALUES ($1) RETURNING *", [
                await readDescription(request),
            ]);
            return send(201, result.rows[0]);
        }
        if (id && method === "PUT") {
            const result = await db.query("UPDATE todo SET description = $1 WHERE todo_id = $2 RETURNING *", [
                await readDescription(request), id,
            ]);
            return result.rowCount ? send(200, result.rows[0]) : send(404, { error: "Todo not found" });
        }
        if (id && method === "DELETE") {
            const result = await db.query("DELETE FROM todo WHERE todo_id = $1", [id]);
            return result.rowCount ? send(200, { deleted: true }) : send(404, { error: "Todo not found" });
        }
        return send(404, { error: "Route not found" });
    } catch (error) {
        if (error instanceof SyntaxError || error instanceof RangeError) {
            return send(400, { error: "Invalid description or JSON payload" });
        }
        console.error(error.message);
        return send(503, { error: "Database unavailable" });
    }
});
server.listen(5000, "0.0.0.0");
