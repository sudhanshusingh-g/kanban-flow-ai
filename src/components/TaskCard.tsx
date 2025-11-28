import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type Task, Priority } from "../types/types";
import { CalendarIcon, TrashIcon, ClockIcon } from "./Icons";

interface Props {
  task: Task;
  onClick: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const PriorityColors: Record<Priority, string> = {
  [Priority.HIGH]:
    "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
  [Priority.MEDIUM]:
    "bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
  [Priority.LOW]:
    "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-800",
};

const TaskCard: React.FC<Props> = ({ task, onClick, onDelete }) => {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  // Safe access to subtasks in case of malformed data
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter((s) => s.completed).length;
  const totalSubtasks = subtasks.length;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="opacity-30 bg-gray-50 dark:bg-gray-800 p-4 mb-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 h-[120px]"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onClick(task)}
      className="p-4 mb-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all cursor-pointer group select-none touch-none relative"
    >
      <div className="flex justify-between items-start mb-2">
        <span
          className={`text-xs font-semibold px-2 py-1 rounded-full border ${
            PriorityColors[task.priority]
          }`}
        >
          {task.priority}
        </span>
        <button
          onClick={handleDelete}
          className="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity md:opacity-0"
          title="Delete Task"
        >
          <TrashIcon className="w-4 h-4" />
        </button>
      </div>

      <h3 className="text-sm font-medium text-gray-800 dark:text-gray-100 mb-1 leading-tight">
        {task.title}
      </h3>

      <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 h-8">
        {task.description || "No description provided."}
      </p>

      <div className="flex flex-col gap-1 mb-3">
        {task.dueDate && (
          <div className="flex items-center text-red-500 dark:text-red-400 text-xs font-medium">
            <ClockIcon className="w-3 h-3 mr-1" />
            Due:{" "}
            {new Date(task.dueDate).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </div>
        )}
        <div className="flex items-center text-gray-400 dark:text-gray-500 text-xs">
          <CalendarIcon className="w-3 h-3 mr-1" />
          Created:{" "}
          {new Date(task.createdAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
          })}
        </div>
      </div>

      <div className="flex items-center justify-between mt-2">
        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-1.5 mr-2">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
            style={{
              width:
                totalSubtasks > 0
                  ? `${(completedSubtasks / totalSubtasks) * 100}%`
                  : "0%",
            }}
          />
        </div>
        <span className="text-xs text-gray-400 dark:text-gray-500 font-mono">
          {completedSubtasks}/{totalSubtasks}
        </span>
      </div>
    </div>
  );
};

export default React.memo(TaskCard);
