/* =========================================
   NEXORA AI — COMPLETE INTERACTIVE SYSTEM
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* ---------------------------------------
     1. MOBILE NAVIGATION
  --------------------------------------- */

  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", function () {
      navMenu.classList.toggle("open");

      menuToggle.textContent =
        navMenu.classList.contains("open") ? "✕" : "☰";
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("open");
        menuToggle.textContent = "☰";
      });
    });
  }


  /* ---------------------------------------
     2. FOOTER YEAR
  --------------------------------------- */

  const footerYear = document.getElementById("footerYear");

  if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
  }


  /* ---------------------------------------
     3. DASHBOARD DATE
  --------------------------------------- */

  const dashboardDate = document.getElementById("dashboardDate");

  if (dashboardDate) {
    dashboardDate.textContent = new Date().toLocaleDateString(
      "en-US",
      {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
      }
    );
  }


  /* ---------------------------------------
     4. SCROLL REVEAL ANIMATION
  --------------------------------------- */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
      function (entries) {

        entries.forEach(function (entry) {

          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }

        });

      },
      {
        threshold: 0.12
      }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(function (element) {
      element.classList.add("visible");
    });

  }


  /* ---------------------------------------
     5. PROJECT FILTER
  --------------------------------------- */

  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

      const filter = button.dataset.filter;

      filterButtons.forEach(function (btn) {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      projectCards.forEach(function (card) {

        const category = card.dataset.category;

        const shouldShow =
          filter === "all" || category === filter;

        card.style.display = shouldShow ? "" : "none";

      });

    });

  });


  /* ---------------------------------------
     6. ARTIFACT SEARCH
  --------------------------------------- */

  const artifactSearch = document.getElementById("artifactSearch");
  const artifactCards = document.querySelectorAll(".artifact-card");

  if (artifactSearch) {

    artifactSearch.addEventListener("input", function () {

      const query = artifactSearch.value.toLowerCase().trim();

      artifactCards.forEach(function (card) {

        const searchableText =
          card.dataset.artifact + " " + card.textContent;

        const match =
          searchableText.toLowerCase().includes(query);

        card.style.display = match ? "" : "none";

      });

    });

  }


  /* ---------------------------------------
     7. TASK MANAGER
  --------------------------------------- */

  const taskForm = document.getElementById("taskForm");
  const taskInput = document.getElementById("taskInput");
  const taskPriority = document.getElementById("taskPriority");
  const taskList = document.getElementById("taskList");
  const taskCount = document.getElementById("taskCount");

  const taskProgressFill =
    document.getElementById("taskProgressFill");

  const taskProgressText =
    document.getElementById("taskProgressText");

  const taskFilterButtons =
    document.querySelectorAll(".task-filter");

  let tasks = [];

  try {

    tasks = JSON.parse(
      localStorage.getItem("nexora_tasks") || "[]"
    );

    if (!Array.isArray(tasks)) {
      tasks = [];
    }

  } catch (error) {

    tasks = [];

  }

  let currentTaskFilter = "all";


  function saveTasks() {

    try {
      localStorage.setItem(
        "nexora_tasks",
        JSON.stringify(tasks)
      );
    } catch (error) {
      console.warn("Task storage unavailable.");
    }

  }


  function renderTasks() {

    if (!taskList) return;

    taskList.innerHTML = "";

    const total = tasks.length;

    const completed = tasks.filter(
      function (task) {
        return task.completed;
      }
    ).length;

    const percent = total
      ? Math.round((completed / total) * 100)
      : 0;

    if (taskCount) {
      taskCount.textContent =
        total + (total === 1 ? " Task" : " Tasks");
    }

    if (taskProgressFill) {
      taskProgressFill.style.width = percent + "%";
    }

    if (taskProgressText) {
      taskProgressText.textContent =
        percent + "% completed";
    }

    const filteredTasks = tasks.filter(function (task) {

      if (currentTaskFilter === "active") {
        return !task.completed;
      }

      if (currentTaskFilter === "completed") {
        return task.completed;
      }

      return true;

    });


    if (filteredTasks.length === 0) {

      const empty = document.createElement("div");

      empty.className = "empty-task";

      empty.textContent =
        total === 0
          ? "Your workspace is empty. Add your first task!"
          : "No tasks in this filter.";

      taskList.appendChild(empty);

      return;

    }


    filteredTasks.forEach(function (task) {

      const item = document.createElement("div");

      item.className = "task-item";

      if (task.completed) {
        item.classList.add("completed");
      }


      const checkbox = document.createElement("input");

      checkbox.type = "checkbox";
      checkbox.className = "task-check";
      checkbox.checked = task.completed;
      checkbox.setAttribute(
        "aria-label",
        "Mark task as completed"
      );


      const name = document.createElement("span");

      name.className = "task-name";
      name.textContent = task.name;


      const priority = document.createElement("span");

      priority.className =
        "priority priority-" +
        task.priority.toLowerCase();

      priority.textContent = task.priority;


      const deleteButton = document.createElement("button");

      deleteButton.className = "delete-task";
      deleteButton.textContent = "×";
      deleteButton.setAttribute(
        "aria-label",
        "Delete task"
      );


      checkbox.addEventListener("change", function () {

        task.completed = checkbox.checked;

        saveTasks();
        renderTasks();

      });


      deleteButton.addEventListener("click", function () {

        tasks = tasks.filter(function (itemTask) {
          return itemTask.id !== task.id;
        });

        saveTasks();
        renderTasks();

      });


      item.appendChild(checkbox);
      item.appendChild(name);
      item.appendChild(priority);
      item.appendChild(deleteButton);

      taskList.appendChild(item);

    });

  }


  if (taskForm) {

    taskForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const name = taskInput.value.trim();

      if (!name) return;

      const task = {
        id: Date.now(),
        name: name,
        priority: taskPriority.value,
        completed: false
      };

      tasks.unshift(task);

      saveTasks();
      renderTasks();

      taskInput.value = "";
      taskInput.focus();

    });

  }


  taskFilterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

      currentTaskFilter =
        button.dataset.taskFilter;

      taskFilterButtons.forEach(function (btn) {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      renderTasks();

    });

  });


  renderTasks();


  /* ---------------------------------------
     8. AI AGENT LAB
  --------------------------------------- */

  const agentOutput = document.getElementById("agentOutput");

  const agentResponses = {

    research:
      "Research Agent Workflow\n\n" +
      "Step 1: Identify the research question.\n" +
      "Step 2: Organize relevant topics.\n" +
      "Step 3: Structure the available information.\n" +
      "Step 4: Generate a summary and research outline.\n\n" +
      "Status: Conceptual workflow demonstration.",

    data:
      "Data Agent Workflow\n\n" +
      "Step 1: Define the dataset.\n" +
      "Step 2: Inspect columns and data types.\n" +
      "Step 3: Identify patterns and missing information.\n" +
      "Step 4: Produce analytical observations.\n\n" +
      "Status: Conceptual workflow demonstration.",

    study:
      "Study Agent Workflow\n\n" +
      "Step 1: Select a subject.\n" +
      "Step 2: Divide it into learning topics.\n" +
      "Step 3: Organize a learning schedule.\n" +
      "Step 4: Create a revision checklist.\n\n" +
      "Status: Conceptual workflow demonstration.",

    decision:
      "Decision Agent Workflow\n\n" +
      "Step 1: Define the problem.\n" +
      "Step 2: Identify possible choices.\n" +
      "Step 3: Compare decision criteria.\n" +
      "Step 4: Organize the comparison into a decision report.\n\n" +
      "Status: Conceptual workflow demonstration."

  };


  document.querySelectorAll(".agent-run").forEach(function (button) {

    button.addEventListener("click", function () {

      const agentName = button.dataset.agent;

      if (!agentOutput) return;

      agentOutput.innerHTML = "";

      const label = document.createElement("span");

      label.className = "output-label";
      label.textContent = "AGENT OUTPUT";

      const response = document.createElement("p");

      response.textContent =
        agentResponses[agentName] ||
        "Agent workflow is not available.";

      agentOutput.appendChild(label);
      agentOutput.appendChild(response);

      agentOutput.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

    });

  });


  /* ---------------------------------------
     9. CHATBOT
  --------------------------------------- */

  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const chatMessages = document.getElementById("chatMessages");
  const clearChat = document.getElementById("clearChat");

  const chatSuggestions =
    document.querySelectorAll(".chat-suggestion");


  function addMessage(text, type) {

    if (!chatMessages) return;

    const wrapper = document.createElement("div");

    wrapper.className = "chat-message " + type;

    const avatar = document.createElement("div");

    avatar.className = "message-avatar";

    avatar.textContent =
      type === "bot" ? "N" : "K";

    const bubble = document.createElement("div");

    bubble.className = "message-bubble";
    bubble.textContent = text;

    wrapper.appendChild(avatar);
    wrapper.appendChild(bubble);

    chatMessages.appendChild(wrapper);

    chatMessages.scrollTop =
      chatMessages.scrollHeight;

  }


  function getBotResponse(message) {

    const text = message.toLowerCase();


    if (
      text.includes("hello") ||
      text.includes("hi") ||
      text.includes("hey") ||
      text.includes("salam")
    ) {

      return "Hello! Welcome to Nexora AI. You can explore my mathematics journey, AI projects, machine learning, analytics, internship experience and digital artifacts.";

    }


    if (
      text.includes("machine learning") ||
      text.includes("random forest") ||
      text.includes("prediction")
    ) {

      return "Machine Learning is a field of AI that enables models to learn patterns from data. My learning areas include supervised learning, classification, regression, Random Forest, feature engineering, model evaluation and predictive analytics. My Stockout Risk Prediction project explores inventory-related patterns using Random Forest.";

    }


    if (
      text.includes("bank") ||
      text.includes("fyp") ||
      text.includes("final year") ||
      text.includes("financial")
    ) {

      return "My Final Year Project concept is Intelligent Banking Operations and Predictive Analytics System. It explores banking data, customer patterns, operational trends, predictive analysis, service demand and decision-support dashboards. The intended tools include Python, Pandas, NumPy, Scikit-learn and Streamlit. A real deployment would require authorized data and model validation.";

    }


    if (
      text.includes("stock") ||
      text.includes("inventory")
    ) {

      return "Stockout Risk Prediction is a machine learning project focused on identifying inventory-related risk patterns. It uses a Random Forest approach as the planned predictive model, with data analysis, feature preparation and evaluation.";

    }


    if (
      text.includes("cryptography") ||
      text.includes("security") ||
      text.includes("authentication") ||
      text.includes("identity")
    ) {

      return "My cryptography exploration includes public-key concepts, authentication, digital identity, encryption concepts, hashing and the mathematical foundations of secure communication.";

    }


    if (
      text.includes("mathematics") ||
      text.includes("math") ||
      text.includes("optimization") ||
      text.includes("game theory")
    ) {

      return "Mathematics connects with AI through linear algebra, calculus, probability, statistics, optimization, numerical methods and game theory. These areas support analytical reasoning, modeling, prediction and decision-making.";

    }


    if (
      text.includes("agent") ||
      text.includes("automation") ||
      text.includes("workflow")
    ) {

      return "AI agents are systems designed to work toward goals using instructions, planning, tools and feedback. Nexora includes conceptual Research, Data, Study and Decision Agent demonstrations. They are workflow simulations rather than live autonomous AI agents.";

    }


    if (
      text.includes("rag") ||
      text.includes("pdf") ||
      text.includes("document")
    ) {

      return "RAG stands for Retrieval-Augmented Generation. A document assistant can extract text, divide it into chunks, create embeddings, retrieve relevant passages and use those passages to prepare a context-aware answer.";

    }


    if (
      text.includes("project") ||
      text.includes("portfolio")
    ) {

      return "My portfolio explores Intelligent Banking Analytics, Stockout Risk Prediction, RAG PDF Intelligence, Optimization, AI Agent concepts, Strategic Decision Models, AI Study Assistant and Nexora Web Development. Use the Projects and Artifacts sections to explore them.";

    }


    if (
      text.includes("intern") ||
      text.includes("experience")
    ) {

      return "My banking internship experience helped me explore banking operations, financial services, professional communication, documentation and workplace practices. It connects my academic mathematics background with the practical banking environment.";

    }


    if (
      text.includes("skill") ||
      text.includes("technology") ||
      text.includes("tools")
    ) {

      return "My technology exploration includes Python, HTML, CSS, JavaScript, Pandas, NumPy, Scikit-learn, Random Forest, GitHub, Google Colab, Streamlit, machine learning, generative AI, RAG concepts, optimization and analytics.";

    }


    if (
      text.includes("contact") ||
      text.includes("email") ||
      text.includes("linkedin") ||
      text.includes("github")
    ) {

      return "You can connect using the Contact section of this portfolio. It includes my email, phone number, LinkedIn profile and GitHub profile.";

    }


    if (
      text.includes("dashboard") ||
      text.includes("analytics")
    ) {

      return "The Nexora dashboard is a portfolio overview showing project categories, learning domains, focus areas and visual indicators. The displayed values are illustrative and are not live performance measurements.";

    }


    if (
      text.includes("who are you") ||
      text.includes("about kaifa")
    ) {

      return "I am the Nexora portfolio assistant. This portfolio represents Kaifa Shareef's academic journey in BS Mathematics, interests in AI, machine learning, analytics, computational thinking, optimization and digital innovation.";

    }


    return "That's an interesting topic! I can help you explore Mathematics, AI, Machine Learning, Random Forest, Banking Analytics, Cryptography, Optimization, Game Theory, RAG, AI Agents, Projects and Nexora. Try asking about one of these topics.";

  }


  function sendChatMessage(message) {

    const cleanMessage = message.trim();

    if (!cleanMessage) return;

    addMessage(cleanMessage, "user");

    const reply = getBotResponse(cleanMessage);

    addMessage(reply, "bot");

  }


  if (chatForm) {

    chatForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const message = chatInput.value.trim();

      if (!message) return;

      sendChatMessage(message);

      chatInput.value = "";
      chatInput.focus();

    });

  }


  chatSuggestions.forEach(function (button) {

    button.addEventListener("click", function () {

      sendChatMessage(button.textContent);

    });

  });


  if (clearChat) {

    clearChat.addEventListener("click", function () {

      chatMessages.innerHTML = "";

      addMessage(
        "Welcome to Nexora AI! Ask about Mathematics, Machine Learning, projects, banking analytics, AI agents or digital artifacts.",
        "bot"
      );

    });

  }


  /* ---------------------------------------
     10. CONSOLE MESSAGE
  --------------------------------------- */

  console.log(
    "%c NEXORA AI ",
    "background:#7866ff;color:white;padding:8px;border-radius:8px;font-weight:bold"
  );

  console.log(
    "Portfolio system initialized successfully."
  );

});
