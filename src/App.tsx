import React, { useState, useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { type BoardData, type Task, Priority } from "./types/types";
import { saveBoard, loadBoard } from "./services/storage";
import { INITIAL_DATA } from "./constants/initialData";
import Column from "./components/Column";
import TaskCard from "./components/TaskCard";
import TaskModal from "./components/TaskModal";
import ConfirmationModal from "./components/ConfirmationModal";
import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { v4 as uuidv4 } from "uuid";
import { MoonIcon, SunIcon, LaptopIcon } from "lucide-react";

const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
      <button
        onClick={() => setTheme("light")}
        className={`p-1.5 rounded-md transition-colors ${
          theme === "light"
            ? "bg-white dark:bg-gray-600 text-blue-600 shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        }`}
        title="Light Mode"
      >
        <SunIcon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme("system")}
        className={`p-1.5 rounded-md transition-colors ${
          theme === "system"
            ? "bg-white dark:bg-gray-600 text-blue-600 shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        }`}
        title="System Mode"
      >
        <LaptopIcon className="w-4 h-4" />
      </button>
      <button
        onClick={() => setTheme("dark")}
        className={`p-1.5 rounded-md transition-colors ${
          theme === "dark"
            ? "bg-white dark:bg-gray-600 text-blue-600 shadow-sm"
            : "text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
        }`}
        title="Dark Mode"
      >
        <MoonIcon className="w-4 h-4" />
      </button>
    </div>
  );
};

const KanbanBoard: React.FC = () => {
  const [data, setData] = useState<BoardData>(INITIAL_DATA);
  const [isLoaded, setIsLoaded] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [pendingColumnId, setPendingColumnId] = useState<string | null>(null);

  // Confirmation Modal State
  const [confirmationModal, setConfirmationModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    isDangerous?: boolean;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "All">("All");

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load data on mount
  useEffect(() => {
    const loadedData = loadBoard();
    if (loadedData) {
      setData(loadedData);
    }
    setIsLoaded(true);
  }, []);

  // Save data on change
  useEffect(() => {
    if (isLoaded) {
      saveBoard(data);
    }
  }, [data, isLoaded]);

  const findColumn = (id: string | null) => {
    if (!id) return null;
    if (data.columns[id]) return id;
    return Object.keys(data.columns).find((key) =>
      data.columns[key].taskIds.includes(id)
    );
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    const overId = over?.id;

    if (!overId || active.id === overId) return;

    const activeColumnId = findColumn(active.id as string);
    const overColumnId = findColumn(overId as string);

    if (!activeColumnId || !overColumnId || activeColumnId === overColumnId)
      return;

    setData((prev) => {
      const activeColumn = prev.columns[activeColumnId];
      const overColumn = prev.columns[overColumnId];

      const overItems = overColumn.taskIds;

      const overIndex = overItems.indexOf(overId as string);

      let newIndex;
      if (overId in prev.columns) {
        newIndex = overItems.length + 1;
      } else {
        const isBelowOverItem =
          over &&
          active.rect.current.translated &&
          active.rect.current.translated.top > over.rect.top + over.rect.height;

        const modifier = isBelowOverItem ? 1 : 0;
        newIndex = overIndex >= 0 ? overIndex + modifier : overItems.length + 1;
      }

      return {
        ...prev,
        columns: {
          ...prev.columns,
          [activeColumnId]: {
            ...activeColumn,
            taskIds: [
              ...prev.columns[activeColumnId].taskIds.filter(
                (item) => item !== active.id
              ),
            ],
          },
          [overColumnId]: {
            ...overColumn,
            taskIds: [
              ...prev.columns[overColumnId].taskIds.slice(0, newIndex),
              active.id as string,
              ...prev.columns[overColumnId].taskIds.slice(
                newIndex,
                prev.columns[overColumnId].taskIds.length
              ),
            ],
          },
        },
      };
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const activeColumnId = findColumn(active.id as string);
    const overColumnId = findColumn(over?.id as string);

    if (
      !activeColumnId ||
      !overColumnId ||
      activeColumnId !== overColumnId ||
      !over
    ) {
      setActiveId(null);
      return;
    }

    const activeIndex = data.columns[activeColumnId].taskIds.indexOf(
      active.id as string
    );
    const overIndex = data.columns[overColumnId].taskIds.indexOf(
      over.id as string
    );

    if (activeIndex !== overIndex) {
      setData((prev) => ({
        ...prev,
        columns: {
          ...prev.columns,
          [activeColumnId]: {
            ...prev.columns[activeColumnId],
            taskIds: arrayMove(
              prev.columns[activeColumnId].taskIds,
              activeIndex,
              overIndex
            ),
          },
        },
      }));
    }

    setActiveId(null);
  };

  const handleTaskClick = (task: Task) => {
    setActiveTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = (updatedTask: Task) => {
    if (pendingColumnId) {
      // This is a new task being saved for the first time
      setData((prev) => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [updatedTask.id]: updatedTask,
        },
        columns: {
          ...prev.columns,
          [pendingColumnId]: {
            ...prev.columns[pendingColumnId],
            taskIds: [...prev.columns[pendingColumnId].taskIds, updatedTask.id],
          },
        },
      }));
      setPendingColumnId(null);
    } else {
      // Updating existing task
      setData((prev) => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [updatedTask.id]: updatedTask,
        },
      }));
    }
    setIsModalOpen(false);
    setActiveTask(null);
  };

  const requestDeleteTask = (taskId: string) => {
    setConfirmationModal({
      isOpen: true,
      title: "Delete Task",
      message: "Are you sure you want to delete this task? This action cannot be undone.",
      isDangerous: true,
      onConfirm: () => {
        handleDeleteTask(taskId);
        setConfirmationModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  const handleDeleteTask = (taskId: string) => {
    setData((prev) => {
      const newTasks = { ...prev.tasks };
      delete newTasks[taskId];

      const newColumns = { ...prev.columns };
      for (const colId in newColumns) {
        newColumns[colId].taskIds = newColumns[colId].taskIds.filter(
          (id) => id !== taskId
        );
      }

      return {
        ...prev,
        tasks: newTasks,
        columns: newColumns,
      };
    });
    setIsModalOpen(false);
    setActiveTask(null);
  };

  const handleAddNewTask = (columnId: string) => {
    const newTaskId = `task-${uuidv4()}`;
    const newTask: Task = {
      id: newTaskId,
      title: "New Task",
      description: "",
      priority: Priority.MEDIUM,
      subtasks: [],
      createdAt: Date.now(),
    };

    // Do NOT add to data yet. Just set active task and pending column.
    setActiveTask(newTask);
    setPendingColumnId(columnId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setActiveTask(null);
    setPendingColumnId(null); // Discard new task if cancelled
  };

  const resetBoard = () => {
    setConfirmationModal({
      isOpen: true,
      title: "Reset Board",
      message: "Are you sure you want to reset the board to default? All changes will be lost.",
      isDangerous: true,
      onConfirm: () => {
        setData(INITIAL_DATA);
        setConfirmationModal((prev) => ({ ...prev, isOpen: false }));
      },
    });
  };

  // Filter Logic
  const getFilteredTasks = (taskIds: string[]) => {
    return taskIds
      .map((id) => data.tasks[id])
      .filter((task) => {
        if (!task) return false;
        const matchesSearch = task.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase());
        const matchesPriority =
          priorityFilter === "All" || task.priority === priorityFilter;
        return matchesSearch && matchesPriority;
      });
  };

  if (!isLoaded)
    return (
      <div className="h-screen w-full flex items-center justify-center text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900">
        Loading...
      </div>
    );

  return (
    <div className="h-screen flex flex-col bg-linear-to-br from-gray-100 to-gray-200 dark:from-gray-900 dark:to-gray-800 overflow-hidden transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 md:h-16 md:py-0 flex flex-wrap md:flex-nowrap items-center justify-between shrink-0 z-10 shadow-sm transition-colors duration-300 gap-y-3">
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-blue-200 dark:shadow-none shadow-lg">
              K
            </div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white tracking-tight">
              Kanban<span className="text-blue-600 dark:text-blue-400">Flow</span> AI
            </h1>
          </div>
          
          {/* Mobile Theme Toggle (visible only on mobile) */}
          <div className="md:hidden">
             <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4 w-full md:w-auto justify-between md:justify-end overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1 border border-gray-200 dark:border-gray-600 shrink-0">
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none focus:ring-0 text-sm px-2 w-32 md:w-48 text-gray-700 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <select
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as Priority | "All")
            }
            className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 shrink-0"
          >
            <option value="All">All</option>
            {Object.values(Priority).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          <button
            onClick={resetBoard}
            className="text-xs text-gray-400 hover:text-red-500 underline whitespace-nowrap"
          >
            Reset
          </button>
        </div>
      </header>

      {/* Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="flex flex-col md:flex-row h-auto md:h-full gap-4">
            {data.columnOrder.map((columnId) => {
              const column = data.columns[columnId];
              const tasks = getFilteredTasks(column.taskIds);

              return (
                <Column
                  key={column.id}
                  column={column}
                  tasks={tasks}
                  onTaskClick={handleTaskClick}
                  onAddTask={handleAddNewTask}
                  onDeleteTask={requestDeleteTask}
                />
              );
            })}
          </div>
        </div>
        <DragOverlay>
          {activeId ? (
            <TaskCard
              task={data.tasks[activeId]}
              onClick={() => {}}
              onDelete={() => {}}
            />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Modals */}
      {activeTask && (
        <TaskModal
          task={activeTask}
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveTask}
          onDelete={requestDeleteTask}
        />
      )}

      <ConfirmationModal
        isOpen={confirmationModal.isOpen}
        title={confirmationModal.title}
        message={confirmationModal.message}
        onConfirm={confirmationModal.onConfirm}
        onCancel={() => setConfirmationModal((prev) => ({ ...prev, isOpen: false }))}
        isDangerous={confirmationModal.isDangerous}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider defaultTheme="system" storageKey="kanban-theme">
      <KanbanBoard />
    </ThemeProvider>
  );
};

export default App;

