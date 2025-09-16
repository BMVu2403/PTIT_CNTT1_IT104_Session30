import React from "react";
import type { Task } from "./TodoApp";

interface Props {
  tasks: Task[];
  toggleTask: (id: number) => void;
  deleteTask: (task: Task) => void;
  editTask: (task: Task) => void;
}

const TaskList: React.FC<Props> = ({
  tasks,
  toggleTask,
  deleteTask,
  editTask,
}) => {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id}>
          <div>
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
            />
            <span className={task.completed ? "done" : ""}>{task.title}</span>
          </div>
          <div>
            <button onClick={() => editTask(task)} title="Sửa">
              ✏️
            </button>
            <button onClick={() => deleteTask(task)} title="Xóa">
              🗑️
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default TaskList;
