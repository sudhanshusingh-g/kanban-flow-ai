import { Priority, type BoardData } from "../types/types";
import { v4 as uuidv4 } from "uuid";

export const INITIAL_DATA: BoardData = {
  tasks: {
    "task-1": {
      id: "task-1",
      title: "Create Technical Design Document",
      description:
        "Draft architecture diagrams, define APIs, and outline major components for the new feature.",
      priority: Priority.MEDIUM,
      subtasks: [
        { id: uuidv4(), text: "API interface design", completed: false },
        { id: uuidv4(), text: "Data models & storage", completed: false },
        { id: uuidv4(), text: "Sequence diagrams", completed: false },
      ],
      createdAt: Date.now(),
    },

    "task-2": {
      id: "task-2",
      title: "Build User Authentication Module",
      description:
        "Implement secure JWT-based login and registration flows with validation and error handling.",
      priority: Priority.HIGH,
      subtasks: [
        { id: uuidv4(), text: "Setup backend endpoints", completed: false },
        { id: uuidv4(), text: "Integrate React form UI", completed: false },
        { id: uuidv4(), text: "Add token refresh mechanism", completed: false },
      ],
      createdAt: Date.now(),
    },

    "task-3": {
      id: "task-3",
      title: "Create CI/CD Pipeline",
      description:
        "Configure GitHub Actions pipeline to run tests, lint, and deploy to staging on merge.",
      priority: Priority.HIGH,
      subtasks: [
        {
          id: uuidv4(),
          text: "Add ESLint & Prettier checks",
          completed: false,
        },
        { id: uuidv4(), text: "Configure test automation", completed: false },
        { id: uuidv4(), text: "Create deployment workflow", completed: false },
      ],
      createdAt: Date.now(),
    },

    "task-4": {
      id: "task-4",
      title: "Fix UI Regression Bug",
      description:
        "Dashboard layout breaks on smaller screens after recent update. Needs responsive fixes.",
      priority: Priority.HIGH,
      subtasks: [
        { id: uuidv4(), text: "Reproduce bug", completed: false },
        { id: uuidv4(), text: "Fix layout grid", completed: false },
        { id: uuidv4(), text: "Write regression test", completed: false },
      ],
      createdAt: Date.now(),
    },

    "task-5": {
      id: "task-5",
      title: "Optimize API Performance",
      description:
        "Improve response times by adding caching layer and reducing DB calls.",
      priority: Priority.MEDIUM,
      subtasks: [
        { id: uuidv4(), text: "Add Redis caching", completed: false },
        { id: uuidv4(), text: "Profile slow queries", completed: false },
      ],
      createdAt: Date.now(),
    },
  },

  columns: {
    "col-1": {
      id: "col-1",
      title: "Backlog",
      taskIds: ["task-1", "task-2", "task-3", "task-5"],
    },
    "col-2": { id: "col-2", title: "In Progress", taskIds: ["task-4"] },
    "col-3": { id: "col-3", title: "Review", taskIds: [] },
    "col-4": { id: "col-4", title: "Done", taskIds: [] },
  },

  columnOrder: ["col-1", "col-2", "col-3", "col-4"],
};
