# Detailed Hardware Requirements Analysis

This section provides a comprehensive analysis of the hardware resources required to deploy, operate, and access the BEECode platform. Given the system's cloud-native architecture, the resource burden is asymmetrically distributed, with the majority of the computational load placed on the server-side infrastructure, while the client-side requirements remain minimal. This design choice is intentional to maximize accessibility for students.

## 1. Server-Side Hardware Requirements

The server acts as the backbone of the BEECode application. It is responsible for hosting the web server, managing the database, and most importantly, acting as the virtualization host for executing user-submitted code in isolated environments. The following specifications are critical to ensure stability, security, and performance under load.

### 1.1 Central Processing Unit (CPU)
*   **Minimum Requirement**: Dual Core Processor (2.0 GHz or higher)
*   **Recommended**: Quad Core Processor (vCPUs) or higher
*   **Architecture**: x86_64 (Standard) or ARM64 (Supported by Docker)

**Justification and Technical Analysis**:
The CPU is the primary bottleneck for a code execution platform. When a user submits code, the backend must perform several CPU-intensive operations in rapid succession:
1.  **Request Serialization**: Parsing the incoming JSON payload and validating it against Pydantic schemas.
2.  **Container Orchestration**: The Docker daemon requires CPU cycles to namespace the process, set up control groups (cgroups), and initialize the virtual network stack for the new container.
3.  **Compilation**: The Java Compiler (`javac`) turns source code into bytecode. This is a computation-heavy process.
4.  **Execution via JVM**: The Java Virtual Machine (JVM) initialization and HotSpot execution engine consume significant cycles during startup.

In a classroom setting, submissions often arrive in "bursts" (e.g., at the end of a lab session). A robust multi-core processor is essential to handle this concurrency. The Python backend (FastAPI) utilizes asynchronous event loops to handle networking, but the underlying Docker processes run in parallel. A Quad-Core setup allows the Operating System scheduler to distribute these simultaneous compilation jobs across cores, preventing the main API thread from blocking. If the CPU is underpowered, users will experience "timeouts" not because their code is slow, but because the server is too busy to start their job.

### 1.2 Random Access Memory (RAM)
*   **Minimum Requirement**: 4 GB
*   **Recommended**: 8 GB or 16 GB (ECC Memory preferred for production)

**Justification and Technical Analysis**:
Memory is the most critical resource for container density (the number of students who can run code at the exact same time).
*   **Operating System Overhead**: The host Linux OS typically reserves 512MB - 1GB for kernel operations, file system caching, and background daemons.
*   **Docker Daemon & Images**: The Docker engine itself and the loaded images (e.g., `openjdk:17-slim`) reside in memory for fast access.
*   **Per-User Isolation Costs**: This is the primary driver for RAM requirements. Each user's code runs in a separate Docker container. To prevent one user from crashing the server by allocating too much memory (e.g., an infinite recursion causing a StackOverflow), we strictly limit each container to **512 MB** of RAM.
    *   *Calculation*: With 4GB of total RAM, after OS overhead (~1GB), we have ~3GB available. This allows for roughly **6 concurrent execution containers** (3GB / 512MB).
    *   *Scaling*: With 8GB RAM, this capacity doubles to ~14 concurrent containers. For a class of 60 students, 8GB is the recommended baseline to ensure no student waits in a queue.

### 1.3 Storage (Disk Drive)
*   **Minimum Requirement**: 20 GB free space
*   **Type**: Solid State Drive (SSD) or NVMe
*   **Throughput**: High Read/Write IOPS (Input/Output Operations Per Second)

**Justification and Technical Analysis**:
*   **Why SSD?**: The system relies on ephemeral file creation. For every single submission:
    1.  A temporary directory is created.
    2.  The `Main.java` file is written to disk.
    3.  The `javac` compiler reads this file and writes a `Main.class` file.
    4.  The Docker container executes it.
    5.  The directory is deleted.
    This creates a heavy "Write-Read-Delete" cycle. Traditional Hard Disk Drives (HDDs) with spinning platters have high latency (seek time) that would introduce a 2-3 second delay per submission, making the IDE feel sluggish. An SSD reduces this file I/O latency to milliseconds.
*   **Capacity Needs**:
    *   **Docker Images**: The base images (Java JDK, Python Runtime) can consume 1-2 GB.
    *   **Logs**: Server logs (Access logs, Error logs) grow over time.
    *   **Database**: The SQLite database (`bee_dev.db`) stores the entire history of student code. While text compresses well, thousands of submissions over a semester can grow the database to several hundred megabytes. 20GB provides a safe buffer for long-term operation.

---

## 2. Client-Side Hardware Requirements

The client-side refers to the device used by the student or instructor to access the BEECode platform. A core design philosophy of BEECode is "Accessibility First," meaning the hardware barrier for the user should be as low as possible.

### 2.1 Device Type and Processor
*   **Supported Devices**: Desktop PCs, Laptops, Netbooks, Tablets (iPad/Android), Chromebooks.
*   **Processor**: Minimum 1.0 GHz Single Core (e.g., Intel Celeron, ARM-based mobile chips).

**Justification and Technical Analysis**:
In a traditional environment, a student needs a powerful laptop to run an IDE like Eclipse or IntelliJ IDEA, which often demands 4GB+ of RAM just to open. BEECode shifts this burden to the cloud. The code editor (Monaco) runs entirely in the browser using JavaScript. The processor only needs to handle:
*   Rendering the text and syntax highlighting colors.
*   Managing the WebSocket/HTTP connection to the server.
*   Displaying the UI animations.
Even a 5-year-old budget laptop or a Raspberry Pi is sufficient to run the interface smoothly.

### 2.2 Random Access Memory (RAM)
*   **Minimum Requirement**: 2 GB
*   **Recommended**: 4 GB

**Justification and Technical Analysis**:
Modern web browsers (Chrome, Edge, Firefox) are notoriously memory-hungry. While the BEECode application itself is lightweight (the initial download bundle is less than 500KB), the browser tab environment requires RAM to manage the DOM (Document Object Model) elements. 2GB is the functional minimum to run a modern operating system (like Windows 10 or basic Linux) and a web browser side-by-side. This ensures that the scrolling is smooth and the typing experience is lag-free.

### 2.3 Display / Monitor
*   **Minimum Resolution**: 1024 x 768 pixels
*   **Recommended**: 1920 x 1080 (Full HD)

**Justification and Technical Analysis**:
Coding is a visual task that requires horizontal screen real estate.
*   **Split-Screen Layout**: The BEECode IDE uses a two-column layout: the "Problem Statement" on the left and the "Code Editor" on the right.
*   **Responsive Design**: On smaller screens (tablets or low-res projectors), the application is designed to stack these columns vertically or use tabs. However, for the best pedagogical experience, a Full HD monitor is recommended so the student can read the instructions and write the code simultaneously without constant scrolling.

---

## 3. Network Requirements (Connectivity)

Since BEECode is a SaaS (Software as a Service) platform, consistent network connectivity is a "virtual hardware" requirement.

*   **Bandwidth**: Minimum 1 Mbps (Upload/Download).
*   **Latency**: < 200ms recommended.

**Justification**:
Unlike video streaming, coding transmits very little data (text files are usually just a few kilobytes). However, **latency** is crucial. When a user creates a new line or requests an autocomplete suggestion, the round-trip time to the server must be short to prevent the interface from feeling "disconnecting." A stable Wi-Fi or 4G connection is sufficient. Offline mode is **not supported** as the compilation relies on the server-side Docker engine.
