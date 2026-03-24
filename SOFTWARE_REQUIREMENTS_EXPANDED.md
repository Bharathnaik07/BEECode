# Detailed Software Requirements Analysis

This section outlines the specific software environments, frameworks, and libraries required to develop, deploy, and maintain the BEECode platform. The selection of software was driven by the need for open-source availability, community support, and high-performance capabilities.

## 1. Server-Side Software Requirements

The server-side software stack is responsible for the heavy lifting: request handling, business logic execution, data persistence, and secure code runners.

### 1.1 Operating System (OS)
*   **Requirement**: Linux (Ubuntu 20.04 LTS or 22.04 LTS)
*   **Alternative**: Windows Server (via WSL2 - Windows Subsystem for Linux)

**Detailed Justification**:
While Python is cross-platform, the core security mechanism of BEECode—**Docker Containers**—relies heavily on Linux Kernel features.
*   **Kernel Namespaces**: Linux namespaces allow us to isolate the process ID (PID) space and network stack of each student's code. This is what prevents Student A from seeing Student B's processes.
*   **Control Groups (cgroups v2)**: The Linux kernel's cgroups feature allows us to set hard limits on memory execution (e.g., "Kill this process if it exceeds 512MB RAM").
*   **Stability**: Ubuntu LTS (Long Term Support) versions provide a stable, patched kernel environment essential for running a server 24/7 without unexpected reboots or crashes.

### 1.2 Containerization Engine
*   **Requirement**: Docker Engine (Community Edition) v20.10+

**Detailed Justification**:
Docker is not just a tool; it is the runtime environment module.
*   **Image Management**: We rely on Docker to pull and cache the OpenJDK images.
*   **CLI Integration**: The backend code programmatically invokes the Docker CLI to spawn containers. Version 20.10+ is required to ensure support for the latest security flags (`--pids-limit`, `--security-opt`) which are vital for preventing fork-bomb attacks.

### 1.3 Backend Framework & Runtime
*   **Language**: Python 3.9 or higher
*   **Framework**: FastAPI
*   **Web Server**: Uvicorn

**Detailed Justification**:
*   **Python 3.9+**: Selected for its rich standard library and the `asyncio` module, which is the foundation of our non-blocking architecture.
*   **FastAPI**: Unlike older synchronous frameworks (like Flask), FastAPI is built on Starlette and Pydantic. It allows the server to handle concurrent "waiting" states efficiently. When the server waits 2 seconds for a Docker container to finish, it doesn't block the thread; instead, it creates a coroutine, freeing up the CPU to handle new incoming requests. This maximizes throughput on limited hardware.
*   **Uvicorn**: An ASGI (Asynchronous Server Gateway Interface) server. It is the "doorway" that connects the raw TCP/IP sockets of the internet to our Python FastAPI application.

### 1.4 Database Management System
*   **Requirement**: SQLite 3

**Detailed Justification**:
*   **Embedded Nature**: SQLite is serverless. There is no separate "Database Process" to manage, configure, or secure. The database is simply a file on the disk (`bee_dev.db`).
*   **Transaction Support**: Despite being a file, it supports full ACID (Atomicity, Consistency, Isolation, Durability) transactions. This ensures that if the server crashes mid-request, we don't end up with half-saved user profiles.
*   **Concurrency**: While SQLite has locking limitations compared to PostgreSQL, it is perfectly sufficient for widespread reads (students viewing problems) and sequential writes (logging submission history).

### 1.5 Artificial Intelligence Integration
*   **Service**: OpenAI API
*   **Client Library**: `openai` (Python SDK)

**Detailed Justification**:
The software requires a valid API Key environment variable to communicate with OpenAI's servers. The `openai` Python library handles the HTTP request retry logic and error handling, ensuring reliable communication with the remote LLM service.

---

## 2. Client-Side Software Requirements

The client side is designed to extend the "Write Once, Run Anywhere" philosophy of Java to the IDE itself.

### 2.1 Web Browser
*   **Requirement**: Modern HTML5-Compliant Browser (Chrome 90+, Firefox 88+, Edge 90+, Safari 14+)

**Detailed Justification**:
*   **JavaScript Engine**: The Monaco Editor relies on high-performance JavaScript execution (V8 engine in Chrome/Edge, SpiderMonkey in Firefox).
*   **CSS Grid & Flexbox**: The complex split-pane UI utilizes modern CSS layout standards. Older browsers (like Internet Explorer) lack the rendering engines needed to display the interface correctly.
*   **Security Protocols**: The browser must support TLS 1.2/1.3 for secure HTTPS communication with the backend.

### 2.2 No Local Dependencies
*   **Java**: Not Required.
*   **Compiler**: Not Required.
*   **IDE**: Not Required.

**Justification**:
This is a key requirement *exclusion*. The user does NOT need to install the Java Developer Kit (JDK) or modify their `PATH` variables. This complete removal of local software requirements is the system's primary value proposition.

---

## 3. Development Tools (For Maintainers)

For engineers or instructors wishing to modify the BEECode source code, the following tools are required:

*   **Version Control**: Git (v2.30+).
*   **Code Editor**: Visual Studio Code (Recommended for its Python and React extensions).
*   **Package Managers**:
    *   `pip` (Python): For backend dependencies (`requirements.txt`).
    *   `npm` (Node.js): For frontend dependencies (`package.json`).
*   **API Testing**: Postman or Curl (for testing backend endpoints independently of the frontend).
