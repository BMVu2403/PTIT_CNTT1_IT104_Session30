import React, { useEffect, useState } from "react";
import axios from "axios";
import TaskInput from "./TaskInput";
import TaskList from "./TaskList";
import TaskFilter from "./TaskFilter";
import "../App.css";

export interface Task {
  id: number;
  title: string;
  completed: boolean;
}

const API = "http://localhost:3000/tasks";

const TodoApp: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<"all" | "completed" | "active">("all");
  const [loading, setLoading] = useState(false);

  // Modal delete
  const [showModal, setShowModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  // Modal edit
  const [showEditModal, setShowEditModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editError, setEditError] = useState("");

  // Lấy danh sách công việc
  useEffect(() => {
    setLoading(true);
    axios
      .get<Task[]>(API)
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  }, []);

  // Thêm
  const addTask = (title: string) => {
    if (!title.trim()) return;
    const newTask = { title: title.trim(), completed: false };
    setLoading(true);
    axios
      .post<Task>(API, newTask)
      .then((res) => setTasks((prev) => [...prev, res.data]))
      .finally(() => setLoading(false));
  };

  // Toggle hoàn thành
  const toggleTask = (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    setLoading(true);
    axios
      .put<Task>(`${API}/${id}`, { ...task, completed: !task.completed })
      .then((res) =>
        setTasks((prev) => prev.map((t) => (t.id === id ? res.data : t)))
      )
      .finally(() => setLoading(false));
  };

  // Xóa
  const handleDeleteClick = (task: Task) => {
    setTaskToDelete(task);
    setShowModal(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      setLoading(true);
      axios
        .delete(`${API}/${taskToDelete.id}`)
        .then(() =>
          setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id))
        )
        .finally(() => {
          setLoading(false);
          setShowModal(false);
          setTaskToDelete(null);
        });
    }
  };

  const cancelDelete = () => {
    setShowModal(false);
    setTaskToDelete(null);
  };

  // Sửa
  const handleEditClick = (task: Task) => {
    setTaskToEdit(task);
    setEditTitle(task.title);
    setEditError("");
    setShowEditModal(true);
  };

  const confirmUpdate = () => {
    if (!editTitle.trim()) {
      setEditError("Tên công việc không được để trống.");
      return;
    }

    const isDuplicate = tasks.some(
      (t) =>
        t.title.toLowerCase() === editTitle.trim().toLowerCase() &&
        t.id !== taskToEdit?.id
    );
    if (isDuplicate) {
      setEditError("Tên công việc không được phép trùng.");
      return;
    }

    if (taskToEdit) {
      setLoading(true);
      axios
        .put<Task>(`${API}/${taskToEdit.id}`, {
          ...taskToEdit,
          title: editTitle.trim(),
        })
        .then((res) =>
          setTasks((prev) =>
            prev.map((t) => (t.id === taskToEdit.id ? res.data : t))
          )
        )
        .finally(() => {
          setLoading(false);
          setShowEditModal(false);
          setTaskToEdit(null);
        });
    }
  };

  const cancelUpdate = () => {
    setShowEditModal(false);
    setTaskToEdit(null);
    setEditTitle("");
    setEditError("");
  };

  // Xóa tất cả đã hoàn thành
  const clearCompleted = () => {
    const done = tasks.filter((t) => t.completed);
    setLoading(true);
    Promise.all(done.map((t) => axios.delete(`${API}/${t.id}`)))
      .then(() => setTasks((prev) => prev.filter((t) => !t.completed)))
      .finally(() => setLoading(false));
  };

  // Xóa tất cả
  const clearAll = () => {
    setLoading(true);
    Promise.all(tasks.map((t) => axios.delete(`${API}/${t.id}`)))
      .then(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  // Lọc
  const filteredTasks = tasks.filter((t) => {
    if (filter === "completed") return t.completed;
    if (filter === "active") return !t.completed;
    return true;
  });

  return (
    <div className="todo-container">
      <h2>Quản lý công việc</h2>
      <TaskInput addTask={addTask} tasks={tasks} />
      <TaskFilter filter={filter} setFilter={setFilter} />

      <div className="task-list-wrapper">
        {loading ? (
          <div className="loading-spinner"></div>
        ) : (
          <TaskList
            tasks={filteredTasks}
            toggleTask={toggleTask}
            deleteTask={handleDeleteClick}
            editTask={handleEditClick}
          />
        )}
      </div>

      <div className="actions">
        <button className="clear-completed" onClick={clearCompleted}>
          Xóa công việc hoàn thành
        </button>
        <button className="clear-all" onClick={clearAll}>
          Xóa tất cả công việc
        </button>
      </div>

      {/* Modal xác nhận xóa */}
      {showModal && taskToDelete && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Xác nhận</h3>
              <button className="modal-close" onClick={cancelDelete}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="modal-icon">!</div>
              <p>
                Bạn có chắc chắn muốn xóa công việc <b>{taskToDelete.title}</b>{" "}
                không?
              </p>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={cancelDelete}>
                Hủy
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal sửa */}
      {showEditModal && taskToEdit && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Sửa công việc</h3>
              <button className="modal-close" onClick={cancelUpdate}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => {
                  setEditTitle(e.target.value);
                  setEditError("");
                }}
                className={editError ? "input-error" : ""}
                placeholder="Nhập tên công việc"
                style={{
                  flex: 1,
                  padding: "8px",
                  borderRadius: "6px",
                  border: "1px solid #ddd",
                  width: "100%",
                }}
              />
            </div>
            {editError && <div className="error-text">{editError}</div>}
            <div className="modal-actions">
              <button className="btn-cancel" onClick={cancelUpdate}>
                Hủy
              </button>
              <button
                className="btn-danger"
                style={{ background: "#1976d2" }}
                onClick={confirmUpdate}
              >
                Cập nhật
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TodoApp;
