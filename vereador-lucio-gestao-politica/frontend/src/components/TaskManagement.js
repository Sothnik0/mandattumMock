// frontend/src/components/TaskManagement.js

import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import '../styles/TaskManagement.css';
import TaskForm from './TaskForm';
import api from '../services/api';

const TaskManagement = () => {
  const [tasks, setTasks] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const statuses = ['A Fazer', 'Em Andamento', 'Concluído'];

  // ============================================================
  // 1) Buscar tarefas ao iniciar
  // ============================================================
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        const response = await api.get('/tarefas');
        setTasks(response.data);
        setError(null);
      } catch (err) {
        console.error('Erro ao buscar tarefas:', err);
        setError('Falha ao carregar as tarefas.');
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // ============================================================
  // 2) Adicionar nova tarefa
  // ============================================================
  const handleAddTask = async (newTask) => {
    try {
      const response = await api.post('/tarefas', newTask);
      setTasks((prev) => [...prev, response.data]);
      handleCloseForm();
    } catch (err) {
      console.error("Erro ao adicionar tarefa:", err);
      setError("Falha ao criar a tarefa.");
    }
  };

  // ============================================================
  // 3) Deletar tarefa
  // ============================================================
  const handleDeleteTask = async (taskId) => {
    try {
      await api.delete(`/tarefas/${taskId}`);
      setTasks((prev) => prev.filter(task => task.id !== taskId));
    } catch (err) {
      console.error("Erro ao deletar tarefa:", err);
      setError("Falha ao deletar a tarefa.");
    }
  };

  // ============================================================
  // 4) Editar tarefa
  // ============================================================
  const handleEditTask = async (updatedTask) => {
    try {
      const response = await api.put(`/tarefas/${updatedTask.id}`, updatedTask);

      setTasks((prev) =>
        prev.map(task =>
          task.id === updatedTask.id ? response.data : task
        )
      );

      handleCloseForm();
    } catch (err) {
      console.error("Erro ao editar tarefa:", err);
      setError("Falha ao editar a tarefa.");
    }
  };

  // ============================================================
  // 5) Drag and Drop — com conversão segura de ID
  // ============================================================
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    if (!destination ||
      (destination.droppableId === source.droppableId &&
       destination.index === source.index)) {
      return;
    }

    const draggedId = Number(draggableId); // Convertendo ID de volta para número

    const originalTask = tasks.find(t => t.id === draggedId);
    if (!originalTask) return;

    const updatedTask = { ...originalTask, status: destination.droppableId };

    // Atualização otimista
    setTasks((prev) =>
      prev.map(t => t.id === draggedId ? updatedTask : t)
    );

    try {
      await api.put(`/tarefas/${draggedId}`, updatedTask);
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      setError("Não foi possível salvar a mudança de status.");

      // Reverter UI
      setTasks((prev) =>
        prev.map(t => t.id === draggedId ? originalTask : t)
      );
    }
  };

  // ============================================================
  // 6) Visuais
  // ============================================================
  const handleOpenForm = (task = null) => {
    setTaskToEdit(task);
    setShowTaskForm(true);
  };

  const handleCloseForm = () => {
    setTaskToEdit(null);
    setShowTaskForm(false);
  };

  const getPriorityColorClass = (priority) => {
    switch (priority) {
      case 'Alta': return 'priority-high';
      case 'Média': return 'priority-medium';
      case 'Baixa': return 'priority-low';
      default: return '';
    }
  };

  // ============================================================
  // 7) Renderização
  // ============================================================
  if (loading) return <p>Carregando...</p>;

  return (
    <div className="task-management-container">
      <div className="kanban-header">
        <div className="kanban-header-text">
          <h1>Gestão de Tarefas</h1>
          <p>Organize e acompanhe o progresso das tarefas</p>
        </div>
        <button className="new-task-button" onClick={() => handleOpenForm()}>
          + Nova Tarefa
        </button>
      </div>

      {/* Exibe erro sem travar a tela */}
      {error && <p className="error-message">{error}</p>}

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {statuses.map((status) => (
            <Droppable droppableId={status} key={status}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className={`kanban-column ${status.toLowerCase().replace(' ', '-')}`}
                >
                  <h3 className={`column-title ${status.toLowerCase().replace(' ', '-')}`}>
                    {status}
                  </h3>

                  <div className="task-list">
                    {tasks
                      .filter((task) => task.status === status)
                      .map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={String(task.id)} // ID como string
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="task-card"
                            >
                              <div className="task-header">
                                <span className="task-category">
                                  {task.category || "Sem categoria"}
                                </span>
                              </div>

                              <h4>{task.titulo}</h4>
                              <p className="task-description">{task.descricao}</p>

                              <div className="task-card-footer">
                                <div className="task-details">
                                  <span className={`task-priority ${getPriorityColorClass(task.priority)}`}>
                                    {task.priority}
                                  </span>

                                  {/* Data segura */}
                                  <span className="task-date">
                                    {task.data ? new Date(task.data).toLocaleDateString() : "-"}
                                  </span>
                                </div>

                                <div className="task-actions">
                                  <i className="fas fa-pen edit-icon" onClick={() => handleOpenForm(task)}></i>
                                  <i className="fas fa-trash-alt delete-icon" onClick={() => handleDeleteTask(task.id)}></i>

                                  <span className={`responsible-initials ${getPriorityColorClass(task.priority)}`}>
                                    {task.responsible ? task.responsible.charAt(0).toUpperCase() : "?"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}

                    {provided.placeholder}
                  </div>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>

      {showTaskForm && (
        <TaskForm
          onClose={handleCloseForm}
          onAddTask={handleAddTask}
          onEditTask={handleEditTask}
          taskToEdit={taskToEdit}
        />
      )}
    </div>
  );
};

export default TaskManagement;
