# Tools and Technology Used

The development of the BEECode system necessitated the selection of a robust, scalable, and modern technology stack. The following tools and technologies were utilized to ensure high performance, security, and a seamless user experience.

## 1. Frontend Technologies

### 1.1 React.js
**React** is the primary library used for building the user interface. It was chosen for its component-based architecture, which allows for the creation of reusable UI components (e.g., the Code Editor, Output Panels, Navigation Bar). React's **Virtual DOM** ensures efficient rendering, which is crucial for a responsive IDE where users expect instant feedback. We utilized React Hooks (e.g., `useState`, `useEffect`) to manage stateful logic, such as tracking compilation status and handling async API calls.

### 1.2 Vite
**Vite** is a next-generation frontend build tool that was used to scaffold and serve the React application. Unlike traditional bundlers like Webpack, Vite leverages native ES modules to provide near-instant server start and Hot Module Replacement (HMR). This significantly accelerated the development lifecycle, allowing for rapid iteration and testing of UI changes.

### 1.3 Monaco Editor
The **Monaco Editor** is the code editor component that powers VS Code. By integrating `@monaco-editor/react`, we provided users with a professional-grade coding experience directly in the browser. Key features leveraged include syntax highlighting for Java, automatic indentation, line numbering, and code completion (IntelliSense). This choice ensures that students practice in an environment that aids their transition to professional desktop IDEs.

***

## 2. Backend Technologies

### 2.1 FastAPI
**FastAPI** is a modern, high-performance web framework for building APIs with Python 3.6+. It was selected for its native support of **asynchronous programming** (`async`/`await`), which is critical for handling multiple concurrent code submissions without blocking the server. FastAPI also provides automatic data validation using **Pydantic** models, ensuring that all incoming requests (e.g., code submissions, input data) adhere to strict schema definitions before processing.

### 2.2 Uvicorn
**Uvicorn** is an ASGI (Asynchronous Server Gateway Interface) web server implementation used to run the FastAPI application. It is built on `uvloop` and `httptools`, making it one of the fastest Python web servers available. Uvicorn manages the HTTP connections and passes requests to the FastAPI application, enabling high-throughput handling of student submissions.

### 2.3 Python
**Python** serves as the core programming language for the backend logic. Its rich ecosystem of libraries allowed for seamless integration with Docker (via the `docker` SDK) and OpenAI (via the definition of HTTP clients). Python's readability and robust error handling mechanisms made it ideal for implementing the complex orchestration logic required for the remote code execution engine.

***

## 3. Infrastructure & Virtualization

### 3.1 Docker
**Docker** is the cornerstone of the system's security and execution architecture. It is used to containerize the Java execution environment. For every code submission, the system spawns a transient, isolated Docker container.
*   **Isolation**: Uses Linux kernel namespaces to isolate the file system, network, and process ID space from the host.
*   **Resource Control**: Cgroups are strictly configured to limit memory usage (e.g., 512MB) and CPU cycles, preventing infinite loops or memory leaks from crashing the host server.
*   **Safety**: Containers are run with networking disabled (`--net none`) to preventing malicious external connections.

### 3.2 Git & GitHub
**Git** was used for version control, allowing for tracking changes, branching for feature development, and collaborative work. The codebase is hosted on **GitHub**, which serves as the central repository and documentation hub.

***

## 4. Database

### 4.1 SQLite
**SQLite** was chosen as the database management system. It is a C-language library that implements a small, fast, self-contained, high-reliability, full-featured, SQL database engine.
*   **Rationale**: As a serverless, file-based database, SQLite eliminated the operational overhead of managing a separate database server (like PostgreSQL or MySQL).
*   **Usage**: It stores user credentials, profile information, and the history of all code submissions and their results.

***

## 5. Artificial Intelligence

### 5.1 OpenAI API (GPT-3.5)
The system integrates with **OpenAI's GPT-3.5** model to provide intelligent error analysis. When a student's code fails to compile or runs into a runtime error, the raw stderr output is captured and sent to the LLM.
*   **Role**: The model functions as a virtual tutor, analyzing the cryptic compiler error messages and translating them into simple, beginner-friendly explanations with actionable examples.
*   **Integration**: Accessed via standard REST API endpoints, ensuring decoupled and scalable AI processing.
