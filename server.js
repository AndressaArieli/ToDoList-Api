// server.js
const express = require("express");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3000;

// middleware para interpretar JSON no body
app.use(express.json());

// "banco de dados" em memória
let todos = [];

// Validação simples de tarefa
function validateTodo(data) {
  if (
    !data ||
    !data.title ||
    typeof data.title !== "string" ||
    data.title.trim() === ""
  ) {
    return "Título é obrigatório e deve ser uma string não vazia.";
  }
  return null;
}

/* === ROTAS === */

// Listar todas as tarefas
app.get("/todos", (req, res) => {
  // 200 OK é o padrão, res.json já envia status 200
  res.status(200).json(todos);
});

// Buscar tarefa por ID
app.get("/todos/:id", (req, res) => {
  const { id } = req.params;
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: "Tarefa não encontrada." });
  }

  return res.status(200).json(todo);
});

// Criar nova tarefa
app.post("/todos", (req, res) => {
  const error = validateTodo(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const todo = {
    id: uuidv4(),
    title: req.body.title.trim(),
    description: req.body.description ? String(req.body.description) : "",
    completed: false,
    createdAt: new Date().toISOString(),
  };

  todos.push(todo);
  return res.status(201).json(todo); // 201 Created
});

// Atualizar tarefa (substituir/atualizar campos)
app.put("/todos/:id", (req, res) => {
  const { id } = req.params;
  const todo = todos.find((t) => t.id === id);

  if (!todo) {
    return res.status(404).json({ error: "Tarefa não encontrada." });
  }

  // valida título se estiver sendo enviado
  if (req.body.title !== undefined) {
    const err = validateTodo({ title: req.body.title });
    if (err) return res.status(400).json({ error: err });
    todo.title = req.body.title.trim();
  }

  // description é opcional
  if (req.body.description !== undefined) {
    todo.description = String(req.body.description);
  }

  // completed pode ser booleano
  if (typeof req.body.completed === "boolean") {
    todo.completed = req.body.completed;
  }

  todo.updatedAt = new Date().toISOString();

  return res.json(todo); // 200 OK
});

// Deletar tarefa
app.delete("/todos/:id", (req, res) => {
  const { id } = req.params;
  const index = todos.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Tarefa não encontrada." });
  }

  todos.splice(index, 1);
  return res.status(204).send(); // 204 No Content (resposta vazia)
});

/* === Iniciar servidor === */
app.listen(PORT, () => {
  console.log(`API ToDo rodando em http://localhost:${PORT}`);
});
