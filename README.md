
## 🚀 Overview

**KanbanFlow AI** is a modern, lightweight Kanban board built with  **React + TypeScript** .

It helps users visually manage tasks across different project stages while providing a smooth, intuitive experience with  **drag-and-drop** ,  **AI-assisted task generation** , and  **local persistence** .

This project is designed to demonstrate real-world engineering practices, clean component architecture, and modern UI/UX patterns.


## ✨ **Features**

### 🧠 **AI-Powered Task Assistance**

* Generate task descriptions using an AI helper (mock/integrated depending on environment).
* AI improves user efficiency and helps break down high-level tasks into actionable subtasks.

### 🎯 **Fully Functional Kanban Workflow**

* Organize tasks into multiple columns (Backlog, In Progress, Review, Done).
* Drag tasks between columns to update progress.
* Add, edit, delete, and reorder tasks.

### 🎨 **Theme Switcher (Light / Dark Mode)**

* Toggle between themes with a single click.
* UI persists the user’s theme preference via  **localStorage** .

### 📦 **LocalStorage Persistence**

* All tasks, columns, and app settings persist even after page refresh.
* No backend required — the board state is saved locally.

### 🧩 **Subtasks & Priority Levels**

* Add subtasks to break large tasks into smaller actionable items.
* Assign priority levels (Low, Medium, High, Urgent).
* Clean visual indicators for priority.

### 🖱️ **Drag & Drop (Smooth & Modern)**

* Built using a drag-and-drop library compatible with React.
* Smooth animations and reorder logic for tasks inside columns.



| Layer                       | Technology                                                               |
| --------------------------- | ------------------------------------------------------------------------ |
| **Frontend**          | React + TypeScript                                                       |
| **State Persistence** | LocalStorage                                                             |
| **Drag & Drop**       | e.g.,`@dnd-kit/core`,`@dnd-kit/sortable ` ,`` `@dnd-kit/utilities `` |
| **Styling**           | Tailwind CSS                                                             |
| **Utilities**         | UUID for unique task IDs                                                 |



## 📦 **Installation & Setup**

### **1. Clone the repository**

<pre class="overflow-visible!" data-start="2734" data-end="2820"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-sh"><span><span>git </span><span>clone</span><span> https://github.com/yourusername/kanbanflow-ai.git
</span><span>cd</span><span> kanbanflow-ai
</span></span></code></div></div></pre>

### **2. Install dependencies**

<pre class="overflow-visible!" data-start="2854" data-end="2875"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-sh"><span><span>npm install
</span></span></code></div></div></pre>

### **3. Run locally**

<pre class="overflow-visible!" data-start="2900" data-end="2921"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-sh"><span><span>npm run dev
</span></span></code></div></div></pre>

### **4. Build for production**

<pre class="overflow-visible!" data-start="2955" data-end="2978"><div class="contain-inline-size rounded-2xl relative bg-token-sidebar-surface-primary"><div class="sticky top-9"><div class="absolute end-0 bottom-0 flex h-9 items-center pe-2"><div class="bg-token-bg-elevated-secondary text-token-text-secondary flex items-center gap-4 rounded-sm px-2 font-sans text-xs"></div></div></div><div class="overflow-y-auto p-4" dir="ltr"><code class="whitespace-pre! language-sh"><span><span>npm run build</span></span></code></div></div></pre>
