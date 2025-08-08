 
        let projects = JSON.parse(localStorage.getItem("projects")) || [];

        function addProject() {
            const name = document.getElementById("projectName").value.trim();
            const estimateHours = parseFloat(document.getElementById("estimateHours").value);

            if (!name || isNaN(estimateHours) || estimateHours <= 0) {
                alert("Please enter project name and valid estimate hours");
                return;
            }

            const newProject = {
                id: Date.now(),
                name: name,
                startDateTime: null,
                estimateHours: estimateHours,
                closeTime: null,
                totalTime: 0,
                isRunning: false,
                lastStartTime: null,
                status: "Not Started",
                wasDelayed: false
            };

            projects.push(newProject);
            saveProjects();
            renderProjects();

            document.getElementById("projectName").value = "";
            document.getElementById("estimateHours").value = "";
        }

        function toggleTimer(id) {
            const project = projects.find(p => p.id === id);
            if (!project || project.status === "Closed") return;

            if (project.isRunning) {
                project.totalTime += Math.floor((Date.now() - project.lastStartTime) / 1000);
                project.isRunning = false;
                project.lastStartTime = null;
            } else {
                if (project.status === "Not Started") {
                    project.status = "Started";
                    project.startDateTime = new Date().toLocaleString();
                }
                project.lastStartTime = Date.now();
                project.isRunning = true;
            }

            saveProjects();
            renderProjects();
        }

        function closeProject(id) {
            const project = projects.find(p => p.id === id);
            if (!project) return;

            if (project.isRunning) {
                project.totalTime += Math.floor((Date.now() - project.lastStartTime) / 1000);
            }

            project.isRunning = false;
            project.lastStartTime = null;
            project.status = "Closed";
            project.closeTime = new Date().toLocaleString();

            if (project.totalTime > project.estimateHours * 3600) {
                project.wasDelayed = true;
            }

            saveProjects();
            renderProjects();
        }

        function saveProjects() {
            localStorage.setItem("projects", JSON.stringify(projects));
        }

        function formatTime(seconds) {
            const days = Math.floor(seconds / (3600 * 24));
            const hours = Math.floor((seconds % (3600 * 24)) / 3600);
            const minutes = Math.floor((seconds % 3600) / 60);
            const secs = seconds % 60;
            let dayStr = days > 0 ? `${days}d ` : "";
            return `${dayStr}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }

        function getStatus(project) {
            if (project.status === "Closed") {
                return project.wasDelayed ? "Closed (Delayed)" : "Closed";
            }
            if (project.status === "Not Started") return "Not Started";

            const totalSeconds = project.isRunning
                ? project.totalTime + Math.floor((Date.now() - project.lastStartTime) / 1000)
                : project.totalTime;

            if (totalSeconds > project.estimateHours * 3600) {
                project.wasDelayed = true;
                return "Delayed";
            }
            return project.isRunning ? "In Progress" : "Started";
        }

        function getStatusClass(status) {
            if (status === "Not Started") return "status-not-started";
            if (status === "Started") return "status-started";
            if (status === "In Progress") return "status-in-progress";
            if (status === "Delayed") return "status-delayed";
            if (status === "Closed") return "status-closed";
            if (status === "Closed (Delayed)") return "status-closed-delayed";
            return "";
        }

        function renderProjects() {
            Number = 1
            const tableBody = document.getElementById("projectTable");
            tableBody.innerHTML = "";

            projects.forEach(project => {
                let totalSeconds = project.totalTime;
                if (project.isRunning) {
                    totalSeconds += Math.floor((Date.now() - project.lastStartTime) / 1000);
                }

                const status = getStatus(project);

                const row = document.createElement("tr");
                row.innerHTML = `
                
            <td style='font-weight:bold;font-size:18px'>${project.name}</td>
            <td>${project.startDateTime ? project.startDateTime : "-"}</td>
            <td>${project.estimateHours}</td>
            <td>${formatTime(totalSeconds)}</td>
            <td class="${getStatusClass(status)}">${status}</td>
            <td>${project.closeTime ? project.closeTime : "-"}</td>
            <td>
                ${status.startsWith("Closed") ?
                        `<button class="close-btn" disabled><i class="fas fa-lock"></i> Closed</button>` :
                        `<button class="${project.isRunning ? 'stop-btn' : ''}" onclick="toggleTimer(${project.id})">
                        <i class="fas ${project.isRunning ? 'fa-pause' : (project.status === "Not Started" ? 'fa-play' : 'fa-play-circle')}"></i>
                        ${project.isRunning ? 'Stop' : (project.status === "Not Started" ? 'Start' : 'Resume')}
                    </button>
                    <button class="close-btn" onclick="closeProject(${project.id})"><i class="fas fa-times"></i> Close</button>`}
            </td>
        `;
           Number++;
                tableBody.appendChild(row);
            });
        }

        setInterval(renderProjects, 1000);
        renderProjects();
    