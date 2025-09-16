import React from "react";

interface Props {
  filter: "all" | "completed" | "active";
  setFilter: (filter: "all" | "completed" | "active") => void;
}

const TaskFilter: React.FC<Props> = ({ filter, setFilter }) => {
  return (
    <div className="task-filter">
      <button
        className={filter === "all" ? "active" : ""}
        onClick={() => setFilter("all")}
      >
        Tất cả
      </button>
      <button
        className={filter === "completed" ? "active" : ""}
        onClick={() => setFilter("completed")}
      >
        Hoàn thành
      </button>
      <button
        className={filter === "active" ? "active" : ""}
        onClick={() => setFilter("active")}
      >
        Đang thực hiện
      </button>
    </div>
  );
};

export default TaskFilter;
