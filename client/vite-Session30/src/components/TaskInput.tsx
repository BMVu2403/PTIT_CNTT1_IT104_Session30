import React, { useState, useRef } from "react";

interface Props {
  addTask: (title: string) => void;
  tasks: { id: number; title: string; completed: boolean }[];
}

const TaskInput: React.FC<Props> = ({ addTask, tasks }) => {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    const value = title.trim();

    if (!value) {
      setError("Tên công việc không được để trống.");
      return;
    }

    const isDuplicate = tasks.some(
      (t) => t.title.toLowerCase() === value.toLowerCase()
    );
    if (isDuplicate) {
      setError("Tên công việc không được phép trùng.");
      return;
    }

    // Hợp lệ
    addTask(value);
    setTitle("");
    setError("");
    inputRef.current?.focus();
  };

  return (
    <div>
      <div className="task-input">
        <input
          ref={inputRef}
          type="text"
          placeholder="Nhập tên công việc"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setError(""); // reset lỗi khi gõ lại
          }}
          className={error ? "input-error" : ""}
        />
        <button onClick={handleAdd}>Thêm công việc</button>
      </div>

      {/* hiển thị lỗi bên dưới input */}
      {error && <div className="error-text">{error}</div>}
    </div>
  );
};

export default TaskInput;
