const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");
const navigationLinks = [...document.querySelectorAll(".primary-navigation a")];
const observedSections = navigationLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function closeNavigation() {
  navigation.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  navigation.classList.toggle("is-open", !isOpen);
});

navigationLinks.forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeNavigation();
    menuToggle.focus();
  }
});

const learningTabList = document.querySelector("[data-learning-tablist]");

if (learningTabList) {
  const learningTabs = [...learningTabList.querySelectorAll("[data-learning-tab]")];
  const learningPanels = [...document.querySelectorAll(".learning-panel")];

  function activateLearningTab(tab, moveFocus) {
    const activePanelId = tab.getAttribute("aria-controls");

    learningTabs.forEach((learningTab) => {
      const isActive = learningTab === tab;
      learningTab.setAttribute("aria-selected", String(isActive));
      learningTab.tabIndex = isActive ? 0 : -1;
    });

    learningPanels.forEach((panel) => {
      panel.hidden = panel.id !== activePanelId;
    });

    if (moveFocus) tab.focus();
  }

  learningTabList.addEventListener("click", (event) => {
    const tab = event.target instanceof Element
      ? event.target.closest("[data-learning-tab]")
      : null;

    if (tab && learningTabList.contains(tab)) {
      activateLearningTab(tab, false);
    }
  });

  learningTabList.addEventListener("keydown", (event) => {
    const currentTab = event.target instanceof Element
      ? event.target.closest("[data-learning-tab]")
      : null;

    if (!currentTab) return;

    const currentIndex = learningTabs.indexOf(currentTab);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % learningTabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + learningTabs.length) % learningTabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = learningTabs.length - 1;
    else return;

    event.preventDefault();
    activateLearningTab(learningTabs[nextIndex], true);
  });
}

const performanceForm = document.querySelector("#performance-form");

if (performanceForm instanceof HTMLFormElement) {
  const performanceFeedback = document.querySelector("#performance-feedback");
  const performanceReports = document.querySelector("#performance-reports");
  const gradeForAverage = (average) => {
    if (average >= 90) return "A";
    if (average >= 80) return "B";
    if (average >= 70) return "C";
    if (average >= 60) return "D";
    return "F";
  };

  performanceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    performanceFeedback.textContent = "";

    try {
      const studentName = document.querySelector("#student-name").value.trim();
      const studentId = document.querySelector("#student-id").value.trim();
      const semester = Number(document.querySelector("#student-semester").value);
      const marks = [
        { subject: "Mathematics", score: Number(document.querySelector("#mark-mathematics").value) },
        { subject: "Programming", score: Number(document.querySelector("#mark-programming").value) },
        { subject: "Web Technologies", score: Number(document.querySelector("#mark-web").value) },
      ];

      if (!studentName) throw new Error("Enter the student's name.");
      if (!studentId) throw new Error("Enter a student ID.");
      if (!Number.isInteger(semester) || semester < 1) {
        throw new Error("Semester must be a positive whole number.");
      }

      const normalizedId = studentId.toLowerCase();
      const duplicateId = [...performanceReports.querySelectorAll("[data-student-id]")]
        .some((report) => report.dataset.studentId === normalizedId);
      if (duplicateId) throw new Error("A report with this student ID already exists.");

      const invalidMark = marks.find(({ score }) => (
        !Number.isInteger(score) || score < 0 || score > 100
      ));
      if (invalidMark) {
        throw new Error("Each mark must be a whole number from 0 to 100.");
      }

      const total = marks.reduce((sum, mark) => sum + mark.score, 0);
      const average = total / marks.length;
      const report = document.createElement("article");
      report.className = "performance-report";
      report.dataset.studentId = normalizedId;

      const title = document.createElement("h5");
      title.textContent = `${studentName} (${studentId})`;
      report.appendChild(title);

      const subjectList = document.createElement("ul");
      marks.forEach(({ subject, score }) => {
        const subjectItem = document.createElement("li");
        subjectItem.textContent = `${subject}: ${score}`;
        subjectList.appendChild(subjectItem);
      });
      report.appendChild(subjectList);

      const summary = document.createElement("p");
      summary.textContent = `Semester ${semester} · Total ${total}/300 · Average ${average.toFixed(2)}% · Grade ${gradeForAverage(average)}`;
      report.appendChild(summary);

      const emptyState = performanceReports.querySelector(".demo-empty");
      if (emptyState) emptyState.remove();
      performanceReports.prepend(report);
      performanceFeedback.textContent = `Performance report generated for ${studentName}.`;
      performanceForm.reset();
    } catch (error) {
      performanceFeedback.textContent = error instanceof Error
        ? error.message
        : "Unable to generate the performance report.";
    }
  });
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navigationLinks.forEach((link) => {
          if (link.getAttribute("href") === `#${entry.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-25% 0px -65% 0px" }
  );

  observedSections.forEach((section) => sectionObserver.observe(section));
}
