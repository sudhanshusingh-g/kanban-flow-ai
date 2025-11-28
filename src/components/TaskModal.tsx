import React, { useState, useEffect } from "react";
import { type Task, Priority, type Subtask } from "../types/types";
import { XIcon, SparklesIcon, TrashIcon, PlusIcon } from "./Icons";
import { GoogleGenAI, Type } from "@google/genai";
import { v4 as uuidv4 } from "uuid";

interface Props {
  task: Task;
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const TaskModal: React.FC<Props> = ({
  task,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate || "");
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Sync state when task changes or modal opens
  useEffect(() => {
    if (isOpen) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setDueDate(task.dueDate || "");
      setSubtasks(task.subtasks);
      setAiError(null);
    }
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave({
      ...task,
      title,
      description,
      priority,
      dueDate,
      subtasks,
    });
    onClose();
  };

  const handleEnhanceWithAI = async () => {
    if (!title) return;
    setIsAiLoading(true);
    setAiError(null);

    try {
      const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_API_KEY });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `I have a task titled "${title}". Please generate a detailed, professional description for it, and break it down into 3 to 5 actionable subtasks. Also suggest a priority level based on the urgency implied by the title (Low, Medium, or High).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              subtasks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              prioritySuggestion: {
                type: Type.STRING,
                enum: ["Low", "Medium", "High"],
              },
            },
            required: ["description", "subtasks", "prioritySuggestion"],
          },
        },
      });

      const data = JSON.parse(response.text || "{}");

      if (data.description) setDescription(data.description);
      if (data.prioritySuggestion)
        setPriority(data.prioritySuggestion as Priority);
      if (data.subtasks && Array.isArray(data.subtasks)) {
        const newSubtasks = data.subtasks.map((st: string) => ({
          id: uuidv4(),
          text: st,
          completed: false,
        }));
        setSubtasks([...subtasks, ...newSubtasks]);
      }
    } catch (error) {
      console.error("AI Generation failed:", error);
      setAiError("Failed to generate AI content. Ensure your API Key is valid.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleSubtask = (id: string) => {
    setSubtasks(
      subtasks.map((s) => (s.id === id ? { ...s, completed: !s.completed } : s))
    );
  };

  const deleteSubtask = (id: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== id));
  };

  const addSubtask = () => {
    setSubtasks([
      ...subtasks,
      { id: uuidv4(), text: "New subtask", completed: false },
    ]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center md:p-4 bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-800 w-full h-full md:h-auto md:max-h-[90vh] md:max-w-2xl md:rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-200 border-none md:border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            Edit Task
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => onDelete(task.id)}
              className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
              title="Delete Task"
            >
              <TrashIcon className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Task Title
            </label>
            <div className="flex gap-2 flex-wrap">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-shadow text-lg font-medium"
                placeholder="Enter task title..."
              />
              <button
                onClick={handleEnhanceWithAI}
                disabled={isAiLoading || !title}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-white font-medium transition-all shadow-md
                  ${
                    isAiLoading
                      ? "bg-indigo-400 cursor-wait"
                      : "bg-linear-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 hover:shadow-lg"
                  }
                `}
              >
                <SparklesIcon
                  className={`w-5 h-5 ${isAiLoading ? "animate-spin" : ""}`}
                />
                {isAiLoading ? "Thinking..." : "AI Enhance"}
              </button>
            </div>
            {aiError && (
              <p className="text-red-500 text-sm mt-1">{aiError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {(Object.values(Priority) as string[]).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
          </div>

          {/* Created At (Read Only) */}
          <div className="text-xs text-gray-400 dark:text-gray-500">
            Created on: {new Date(task.createdAt).toLocaleString()}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none resize-none leading-relaxed"
              placeholder="Add a detailed description..."
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Subtasks
              </label>
              <button
                onClick={addSubtask}
                className="text-xs flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium px-2 py-1 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
              >
                <PlusIcon className="w-3 h-3" /> Add Item
              </button>
            </div>
            <div className="space-y-2">
              {subtasks.map((sub, idx) => (
                <div
                  key={sub.id}
                  className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-md group"
                >
                  <input
                    type="checkbox"
                    checked={sub.completed}
                    onChange={() => toggleSubtask(sub.id)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 dark:bg-gray-600 dark:border-gray-500"
                  />
                  <input
                    type="text"
                    value={sub.text}
                    onChange={(e) => {
                      const newSubs = [...subtasks];
                      newSubs[idx].text = e.target.value;
                      setSubtasks(newSubs);
                    }}
                    className={`flex-1 bg-transparent border-none focus:ring-0 text-sm ${
                      sub.completed
                        ? "line-through text-gray-400 dark:text-gray-500"
                        : "text-gray-700 dark:text-gray-200"
                    }`}
                  />
                  <button
                    onClick={() => deleteSubtask(sub.id)}
                    className="text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <XIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {subtasks.length === 0 && (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                  No subtasks yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 shadow-md hover:shadow-lg transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
