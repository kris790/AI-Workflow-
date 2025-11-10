
# AI Workflow Automation SaaS

This repository contains the frontend implementation for **AI Workflow**, a powerful AI-powered workflow automation SaaS application tailored for Small and Medium-sized Enterprises (SMEs). The application is designed to streamline cross-departmental tasks, provide AI-driven task suggestions, and improve overall productivity by reducing manual inefficiencies.

This project was developed iteratively, starting from a basic MVP and evolving into a feature-rich, collaborative platform prototype. It leverages the **Google Gemini 2.5 Pro API** for its core intelligence.

---

## ✨ Core Features

The application includes a comprehensive set of features designed to provide a seamless and intelligent workflow management experience:

#### 1. **AI-Powered Workflow Generation**
-   **Natural Language Input**: Users can describe a complex workflow in plain English.
-   **Intelligent Task Breakdown**: The Gemini AI analyzes the description and automatically generates a logical, step-by-step workflow.
-   **Content Generation**: For specific task types, the AI generates relevant content:
    -   **Emails**: Creates complete subject lines and body content.
    -   **Calendar Events**: Defines event titles, descriptions, and durations.
-   **Smart Team Assignment**: Intelligently assigns each generated task to the most appropriate team member based on their role.

#### 2. **No-Code Interactive Workflow Editor**
-   **Drag-and-Drop Reordering**: Easily re-sequence tasks to match the desired process flow.
-   **Inline Editing**: Click to edit any task's title, description, type, and assignee.
-   **Add & Delete Tasks**: Manually add new steps or remove unnecessary ones.
-   **Dependency Visualization**: Clear visual connectors and parent task labels show the flow of work.

#### 3. **Workflow Simulation & Execution**
-   **Run & Reset**: Simulate the workflow execution to see the process in action.
-   **Real-Time Progress**: A progress bar provides a visual overview of the workflow's status.
-   **Task Statuses**: Each task moves through distinct states (`Pending`, `Running`, `Completed`, `Failed`) with unique visual indicators.
-   **Integration-Aware Logic**: The simulation realistically fails tasks that depend on unconfigured external services (e.g., Google).

#### 4. **Team Collaboration**
-   **User Authentication**: Secure sign-up and login flow to manage user sessions.
-   **Team Management**: A dedicated view to manage the team roster and add new members.
-   **Task-Based Commenting**: A threaded comment section on each task card for contextual discussions.
-   **Notification Center**: A real-time notification panel alerts users to important events like task assignments and completions.

#### 5. **Analytics & AI Insights**
-   **Analytics Dashboard**: Visualizes key metrics like workflow success rates, average execution time, and team workload distribution.
-   **Bottleneck Identification**: The dashboard highlights which task types fail most often.
-   **AI-Powered Suggestions**: After each workflow run, Gemini analyzes the outcome and provides actionable insights for process optimization.
-   **Execution History**: A log of recent workflow runs provides a clear audit trail.

#### 6. **Persistence & Usability**
-   **User-Specific Workflows**: Workflows are saved and loaded on a per-user basis (simulated via `localStorage`).
-   **Guided Onboarding**: A multi-step tour introduces new users to the core features of the application.
-   **Helpful UI Cues**: Features like tooltips and highlighted cards guide users to complete required information, such as missing task descriptions.

---

## 🛠️ Tech Stack

-   **Frontend**: [React.js](https://reactjs.org/) (with TypeScript)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
-   **AI Engine**: [Google Gemini 2.5 Pro API](https://ai.google.dev/)
-   **Local Persistence**: Browser `localStorage` (for MVP purposes)

---

## 📂 Project Structure

The project is organized into a clean and modular structure:

```
/
├── public/
├── src/
│   ├── components/       # Reusable React components (TaskCard, Header, etc.)
│   │   ├── AIInsights.tsx
│   │   ├── Auth.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Header.tsx
│   │   ├── OnboardingModal.tsx
│   │   ├── ...
│   ├── services/         # Modules for external API interactions
│   │   └── geminiService.ts
│   ├── App.tsx           # Main application component and state management
│   ├── index.tsx         # Application entry point
│   └── types.ts          # TypeScript type definitions and enums
├── index.html            # Main HTML file
└── README.md             # This file
```

---

## 🚀 How to Use

1.  **Authenticate**: Start by creating an account or logging in.
2.  **Describe a Workflow**: In the main "Workflow" view, type a description of a business process into the text area.
3.  **Generate**: Click "Generate Workflow" to let the AI create the steps.
4.  **Customize**: Edit, reorder, add, or delete tasks as needed to perfect the workflow.
5.  **Connect Services**: In the "Integrations" panel, connect your Google account (simulated) to enable Email and Calendar tasks.
6.  **Run Simulation**: Click "Run Workflow" to watch the automation unfold.
7.  **Review Insights**: After the run, check the "AI Insights" panel for optimization tips.
8.  **Save & Load**: Name your workflow and click "Save". You can load it later from the dropdown.
9.  **Collaborate**: Switch to the "Team" view to manage your team or add comments to tasks.
10. **Analyze**: Visit the "Dashboard" to see analytics on your team's performance and workflow efficiency.

---

## 🔮 Future Development Roadmap

This prototype lays the foundation for a full-fledged SaaS product. The next strategic steps would involve:

-   **Phase 1: Foundational Backend**: Transition from `localStorage` to a real backend (Node.js/Express) and database (PostgreSQL) with a production-ready authentication system.
-   **Phase 2: Live Integrations**: Replace simulated actions with real API calls to services like Google Workspace (Gmail, Calendar) using OAuth2.
-   **Phase 3: Advanced Collaboration**: Implement real-time updates using WebSockets for live notifications and a more dynamic collaborative experience.
-   **Phase 4: Monetization & Polish**: Introduce subscription plans, billing integration, and conduct a full UI/UX and accessibility audit.
