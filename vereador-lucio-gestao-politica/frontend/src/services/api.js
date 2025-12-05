// MOCK API COMPLETA COM LOCALSTORAGE
// Simula axios: retorna { data, status }

const delay = (ms = 400) => new Promise(res => setTimeout(res, ms));

// ---------------------------
// DADOS INICIAIS DE MOCK
// ---------------------------
// Dados de Mock para a rota /dashboard/stats
const INITIAL_DASHBOARD_STATS = {
    totalTarefas: 42,
    totalUsuarios: 5,
    totalAcoesConcluidas: 18,

    tasksByStatus: [
        { status: "A Fazer", count: 12 },
        { status: "Em Andamento", count: 8 },
        { status: "Concluído", count: 22 }
    ],

    tasksByResponsible: [
        { responsible: "Maria", count: 10 },
        { responsible: "João", count: 5 },
        { responsible: "Ana", count: 8 }
    ],

    tasksProgress: [
        { month: "2025-01", tarefas_concluidas: 5, novas_tarefas: 7 },
        { month: "2025-02", tarefas_concluidas: 4, novas_tarefas: 9 },
        { month: "2025-03", tarefas_concluidas: 6, novas_tarefas: 5 },
        { month: "2025-04", tarefas_concluidas: 8, novas_tarefas: 10 },
    ],

    distributionBySex: [
        { sexo: "Masculino", count: 120 },
        { sexo: "Feminino", count: 160 }
    ],

    distributionByAge: [
        { age_group: "18-25", count: 50 },
        { age_group: "26-40", count: 110 },
        { age_group: "41-60", count: 90 },
        { age_group: "60+", count: 30 }
    ],

    peopleByNeighborhood: [
        { bairro: "Centro", count: 80 },
        { bairro: "São José", count: 65 },
        { bairro: "Industrial", count: 45 },
        { bairro: "Vila Nova", count: 30 },
    ]
};

// Dados de Mock Iniciais para a rota /acoes (Actions.js e Dashboard.js)
const INITIAL_ACOES_DATA = [
    { id: '1', titulo: "Reunião no Bairro A", bairro: "Centro", tipo: "Reunião", data: "2025-12-10T10:00:00Z", latitude: -10.9472, longitude: -37.0731 },
    { id: '2', titulo: "Visita Comunitária B", bairro: "São José", tipo: "Visita", data: "2025-12-11T14:30:00Z", latitude: -10.9300, longitude: -37.0500 },
    { id: '3', titulo: "Evento Esportivo C", bairro: "Industrial", tipo: "Evento", data: "2025-12-15T09:00:00Z", latitude: -10.9600, longitude: -37.0800 },
];

// Dados de Mock Iniciais para a rota /contatos (Cadastro.js)
const INITIAL_CONTATOS_DATA = [
    { id: 'c1', nome_completo: 'Júlia Mendes', bairro: 'Centro', telefone: '79988887777', profile_id: 'b9988984-6aab-44b6-9d81-f86d95a4ceb3' },
    { id: 'c2', nome_completo: 'Pedro Silva', bairro: 'São José', telefone: '79977776666', profile_id: 'b9988984-6aab-44b6-9d81-f86d95a4ceb3' },
    { id: 'c3', nome_completo: 'Ana Oliveira', bairro: 'Industrial', telefone: '79966665555', profile_id: 'b9988984-6aab-44b6-9d81-f86d95a4ceb3' },
];

// ---------------------------
// UTILIDADES LOCALSTORAGE
// ---------------------------
const load = (key, fallback) => {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        if (data === null) {
             save(key, fallback); 
             return fallback;
        }
        return data;
    } catch {
        save(key, fallback);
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

    // AÇÕES - CREATE (Para Actions.js)
    if (url === "/acoes") {
        const acoes = load("mock_acoes", INITIAL_ACOES_DATA); 

        const newAcao = {
            id: String(Date.now()), 
            latitude: body.latitude || -10.94 + Math.random() * 0.05,
            longitude: body.longitude || -37.07 + Math.random() * 0.05,
            ...body,
        };

        acoes.push(newAcao);
        save("mock_acoes", acoes);

        return { status: 201, data: newAcao };
    }

    // CONTATOS - CREATE (Para Cadastro.js)
    if (url === "/contatos") {
        const contatos = load("mock_contatos", INITIAL_CONTATOS_DATA); 

        const newContato = {
            id: String(Date.now()),
            // O Cadastro.js envia o profile_id hardcoded
            ...body, 
        };

        contatos.push(newContato);
        save("mock_contatos", contatos);

        return { status: 201, data: newContato };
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

    // DASHBOARD - STATS
    if (url === "/dashboard/stats") {
        return { status: 200, data: INITIAL_DASHBOARD_STATS };
    }

    // TAREFAS
    if (url === "/tarefas") {
        const tasks = load("mock_tasks", []);
        return { status: 200, data: tasks };
    }

    // AÇÕES - GET ALL (Dashboard.js e Actions.js)
    if (url === "/acoes") {
        const acoes = load("mock_acoes", INITIAL_ACOES_DATA); 
        return { status: 200, data: acoes };
    }

    // CONTATOS - GET ALL (Cadastro.js)
    if (url === "/contatos") {
        const contatos = load("mock_contatos", INITIAL_CONTATOS_DATA); 
        return { status: 200, data: contatos };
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

    // AÇÕES - UPDATE (Para Actions.js)
    if (url.startsWith("/acoes/")) {
        const id = url.replace("/acoes/", "");
        const acoes = load("mock_acoes", INITIAL_ACOES_DATA);

        const updated = acoes.map(a => (a.id === id ? { ...a, ...body } : a));

        save("mock_acoes", updated);

        const acaoUpdated = updated.find(a => a.id === id);

        return { status: 200, data: acaoUpdated };
    }
    
    // CONTATOS - UPDATE (Para Cadastro.js)
    if (url.startsWith("/contatos/")) {
        const id = url.replace("/contatos/", "");
        const contatos = load("mock_contatos", INITIAL_CONTATOS_DATA);

        const updated = contatos.map(c => (c.id === id ? { ...c, ...body } : c));

        save("mock_contatos", updated);

        const contatoUpdated = updated.find(c => c.id === id);

        return { status: 200, data: contatoUpdated };
    }


    throw new Error("PUT endpoint não mockado: " + url);
};

// ---------------------------
// DELETE
// ---------------------------
const del = async (url) => {
    await delay();

    // TAREFAS - DELETE
    if (url.startsWith("/tarefas/")) {
        const id = url.replace("/tarefas/", "");
        const tasks = load("mock_tasks", []);

        const filtered = tasks.filter(t => t.id !== id);

        save("mock_tasks", filtered);

        return { status: 200, data: { message: "Tarefa removida." } };
    }

    // AÇÕES - DELETE (Para Actions.js)
    if (url.startsWith("/acoes/")) {
        const id = url.replace("/acoes/", "");
        const acoes = load("mock_acoes", INITIAL_ACOES_DATA);

        const filtered = acoes.filter(a => a.id !== id);

        save("mock_acoes", filtered);

        return { status: 200, data: { message: "Ação removida." } };
    }
    
    // CONTATOS - DELETE (Para Cadastro.js)
    if (url.startsWith("/contatos/")) {
        const id = url.replace("/contatos/", "");
        const contatos = load("mock_contatos", INITIAL_CONTATOS_DATA);

        const filtered = contatos.filter(c => c.id !== id);

        save("mock_contatos", filtered);

        return { status: 200, data: { message: "Contato removido." } };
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