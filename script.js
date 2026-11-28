const passForm = document.getElementById("passForm");

if (passForm) {
  const STORAGE_KEY = "campusRideStudents";
  let students = [];

  const approvedCount = document.getElementById("approvedCount");
  const pendingCount = document.getElementById("pendingCount");
  const rejectedCount = document.getElementById("rejectedCount");
  const totalCount = document.getElementById("totalCount");
  const recordsBody = document.getElementById("recordsBody");
  const emptyState = document.getElementById("emptyState");
  const visibleCount = document.getElementById("visibleCount");
  const searchInput = document.getElementById("searchInput");
  const statusFilter = document.getElementById("statusFilter");
  const formMessage = document.getElementById("formMessage");

  function loadStudents() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
      students = Array.isArray(stored) ? stored : [];
    } catch {
      students = [];
    }
  }

  function saveStudents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  function makeTextElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function updateStatus(id, status) {
    const student = students.find((item) => item.id === id);
    if (!student) return;

    student.status = status;
    saveStudents();
    render();
  }

  function renderStatusList(status, listId, countId) {
    const list = document.getElementById(listId);
    const count = document.getElementById(countId);
    const filtered = students.filter((student) => student.status === status);

    list.replaceChildren();
    count.textContent = String(filtered.length);

    if (filtered.length === 0) {
      list.appendChild(makeTextElement(
        "p",
        "student-list-empty",
        `No ${status.toLowerCase()} students`
      ));
      return;
    }

    filtered.forEach((student) => {
      const card = document.createElement("article");
      card.className = "student-card";

      const details = document.createElement("div");
      details.appendChild(makeTextElement("strong", "student-name", student.name));
      details.appendChild(makeTextElement(
        "span",
        "student-details",
        `${student.registration} · ${student.route} · ${student.duration}`
      ));

      const badge = makeTextElement(
        "span",
        `status-badge status-${status.toLowerCase()}`,
        status
      );
      card.append(details, badge);
      list.appendChild(card);
    });
  }

  function renderTable() {
    const search = searchInput.value.trim().toLowerCase();
    const filter = statusFilter.value;
    const filtered = students.filter((student) => {
      const matchesStatus = filter === "All" || student.status === filter;
      const matchesSearch =
        student.name.toLowerCase().includes(search) ||
        student.registration.toLowerCase().includes(search);
      return matchesStatus && matchesSearch;
    });

    recordsBody.replaceChildren();
    visibleCount.textContent = `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;
    emptyState.hidden = filtered.length !== 0;

    filtered.forEach((student) => {
      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      nameCell.appendChild(makeTextElement("strong", "", student.name));

      const registrationCell = document.createElement("td");
      registrationCell.textContent = student.registration;

      const routeCell = document.createElement("td");
      routeCell.textContent = `${student.route} · ${student.duration}`;

      const statusCell = document.createElement("td");
      statusCell.appendChild(makeTextElement(
        "span",
        `status-badge status-${student.status.toLowerCase()}`,
        student.status
      ));

      const actionCell = document.createElement("td");
      const select = document.createElement("select");
      select.className = "status-select";
      select.setAttribute("aria-label", `Update status for ${student.name}`);

      ["Pending", "Approved", "Rejected"].forEach((status) => {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = status;
        option.selected = student.status === status;
        select.appendChild(option);
      });

      select.addEventListener("change", () => updateStatus(student.id, select.value));
      actionCell.appendChild(select);

      row.append(nameCell, registrationCell, routeCell, statusCell, actionCell);
      recordsBody.appendChild(row);
    });
  }

  function render() {
    totalCount.textContent = String(students.length);
    pendingCount.textContent = String(students.filter((student) => student.status === "Pending").length);
    approvedCount.textContent = String(students.filter((student) => student.status === "Approved").length);
    rejectedCount.textContent = String(students.filter((student) => student.status === "Rejected").length);

    renderTable();
    renderStatusList("Pending", "pendingList", "pendingListCount");
    renderStatusList("Approved", "approvedList", "approvedListCount");
    renderStatusList("Rejected", "rejectedList", "rejectedListCount");
  }

  passForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const registration = document.getElementById("registration").value.trim();
    const route = document.getElementById("route").value;
    const duration = document.getElementById("duration").value;

    if (!name || !registration || !route || !duration) {
      formMessage.textContent = "Please complete all fields.";
      return;
    }

    const duplicate = students.some(
      (student) => student.registration.toLowerCase() === registration.toLowerCase()
    );
    if (duplicate) {
      formMessage.textContent = "A request with this registration number already exists.";
      return;
    }

    students.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      registration,
      route,
      duration,
      status: "Pending"
    });

    saveStudents();
    passForm.reset();
    formMessage.textContent = "Request submitted and marked Pending.";
    render();
  });

  searchInput.addEventListener("input", renderTable);
  statusFilter.addEventListener("change", renderTable);

  loadStudents();
  render();
}

else {
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
}
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("active");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    document.querySelectorAll(".nav-links a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("active");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }