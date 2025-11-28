import React, { useMemo } from "react";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import type { Column as ColumnType, Task } from "../types/types";
import TaskCard from "./TaskCard";
import { PlusIcon } from "./Icons";

interface Props {
  column: ColumnType;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (columnId: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const Column: React.FC<Props> = ({
  column,
  tasks,
  onTaskClick,
  onAddTask,
  onDeleteTask,
}) => {
  const taskIds = useMemo(() => tasks.map((task) => task.id), [tasks]);

  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  return (
    <div className="flex flex-col w-full md:w-80 h-auto md:h-full bg-gray-50/80 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex-shrink-0 backdrop-blur-sm transition-colors duration-300">
      <div className="p-4 flex justify-between items-center border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-gray-700 dark:text-gray-200">
            {column.title}
          </h2>
          <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column.id)}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        >
          <PlusIcon className="w-5 h-5" />
        </button>
      </div>

      <div
        ref={setNodeRef}
        className="flex-1 p-3 overflow-y-auto custom-scrollbar transition-colors duration-200"
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={onTaskClick}
              onDelete={onDeleteTask}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="h-24 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg flex items-center justify-center text-gray-400 dark:text-gray-500 text-sm">
            Drop tasks here
          </div>
        )}
      </div>
    </div>
  );
};

export default Column;
