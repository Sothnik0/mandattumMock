// MOCK API COMPLETA COM LOCALSTORAGE
// Simula axios: retorna { data, status }

const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

// ---------------------------
// UTILIDADES LOCALSTORAGE
// ---------------------------
const load = (key, fallback) => {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch {
        return fallback;
    }
};

const save = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
};

// ---------------------------
// LOGIN
// ---------------------------
const MOCK_USER = {
    email: "admin@teste.com",
    senha: "123456",
    token: "mock-token-123",
};

const post = async (url, body) => {
    await delay();

    // LOGIN
    if (url === "/login") {
        if (body.email === MOCK_USER.email && body.senha === MOCK_USER.senha) {
            return { status: 200, data: { token: MOCK_USER.token } };
        }
        return { status: 401, data: { message: "Credenciais inválidas." } };
    }

    // TAREFAS - CREATE
    if (url === "/tarefas") {
        const tasks = load("mock_tasks", []);

        const newTask = {
            id: String(Date.now()),
            ...body,
        };

        tasks.push(newTask);
        save("mock_tasks", tasks);

        return { status: 201, data: newTask };
    }

    throw new Error("POST endpoint não mockado: " + url);
};

// ---------------------------
// GET
// ---------------------------
const get = async (url, { params } = {}) => {
    await delay();

    // PERFIL
    if (url === "/config/profile") {
        const profile = load("mock_profile", {
            first_name: "Admin",
            last_name: "Sistema",
            email: "admin@teste.com",
        });
        return { status: 200, data: profile };
    }

    // TAREFAS
    if (url === "/tarefas") {
        const tasks = load("mock_tasks", []);
        return { status: 200, data: tasks };
    }

    // ELEIÇÕES
    if (url === "/eleicoes/stats") {
        return {
            status: 200,
            data: {
                totalVotosAbsolutos: 28901,
                mediaPercentualPorBairro: "34.8%",
                resultadosPorBairro: [
                    { bairro: "Centro", votos: 3500, percentual: 12.1 },
                    { bairro: "Siqueira Campos", votos: 3000, percentual: 10.4 },
                    { bairro: "Getúlio Vargas", votos: 2700, percentual: 9.2 },
                    { bairro: "Bugio", votos: 2600, percentual: 9.0 },
                    { bairro: "Jabotiana", votos: 2400, percentual: 8.3 },
                    { bairro: "Inácio Barbosa", votos: 2300, percentual: 8.0 },
                    { bairro: "Aeroporto", votos: 2200, percentual: 7.4 },
                    { bairro: "Santos Dumont", votos: 2100, percentual: 7.1 },
                    { bairro: "Japãozinho", votos: 2000, percentual: 6.7 },
                    { bairro: "Zona de Expansão", votos: 1900, percentual: 6.3 }
                ]
            }
        };
    }

    throw new Error("GET endpoint não mockado: " + url);
};

// ---------------------------
// PUT
// ---------------------------
const put = async (url, body) => {
    await delay();

    // PERFIL
    if (url === "/config/profile") {
        save("mock_profile", body);
        return { status: 200, data: body };
    }

    // TAREFAS - UPDATE
    if (url.startsWith("/tarefas/")) {
        const id = url.replace("/tarefas/", "");
        const tasks = load("mock_tasks", []);

        const updated = tasks.map(t => (t.id === id ? { ...t, ...body } : t));

        save("mock_tasks", updated);

        const taskUpdated = updated.find(t => t.id === id);

        return { status: 200, data: taskUpdated };
    }

    throw new Error("PUT endpoint não mockado: " + url);
};

// ---------------------------
// DELETE
// ---------------------------
const del = async (url) => {
    await delay();

    if (url.startsWith("/tarefas/")) {
        const id = url.replace("/tarefas/", "");
        const tasks = load("mock_tasks", []);

        const filtered = tasks.filter(t => t.id !== id);

        save("mock_tasks", filtered);

        return { status: 200, data: { message: "Tarefa removida." } };
    }

    throw new Error("DELETE endpoint não mockado: " + url);
};

// ---------------------------
// EXPORTAÇÃO
// ---------------------------
const api = {
    get,
    post,
    put,
    delete: del,
};

export default api;
