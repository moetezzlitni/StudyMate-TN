(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));
  const store = {
    read(key) { try { return JSON.parse(localStorage.getItem("studymate-" + key)) || []; } catch (_) { return []; } },
    write(key, value) { localStorage.setItem("studymate-" + key, JSON.stringify(value)); }
  };
  let tasks = store.read("tasks");
  let grades = store.read("grades");
  let filter = "all";
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
  }
  function dateLabel(date) {
    if (!date) return "";
    return new Date(date + "T00:00:00").toLocaleDateString(undefined, { day:"numeric", month:"short" });
  }
  function go(view) {
    $$(".view").forEach(v => v.classList.toggle("active", v.id === view));
    $$(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    $("#crumb").textContent = ({ overview:"Overview", planner:"Study planner", grades:"Grade calculator", focus:"Focus timer" })[view];
    window.scrollTo({ top:0, behavior:"smooth" });
  }
  $$(".nav-link").forEach(b => b.addEventListener("click", () => go(b.dataset.view)));
  $$("[data-go]").forEach(b => b.addEventListener("click", () => go(b.dataset.go)));
  $("#today-date").textContent = new Date().toLocaleDateString(undefined, { weekday:"long", day:"numeric", month:"long" });
  $("#task-date").min = new Date().toISOString().slice(0,10);

  function renderTasks() {
    const pending = tasks.filter(t => !t.done).length;
    $("#stat-tasks").textContent = pending;
    $("#stat-done").textContent = tasks.filter(t => t.done).length;
    $("#stat-subjects").textContent = new Set(tasks.map(t => t.subject.trim()).filter(Boolean)).size;
    const progress = tasks.length ? Math.round(tasks.filter(t => t.done).length / tasks.length * 100) : 0;
    $("#progress-label").textContent = progress + "%";
    $("#progress-bar").style.width = progress + "%";
    const makeRow = t => '<div class="task-row ' + (t.done ? "completed" : "") + '">' +
      '<input class="task-check" type="checkbox" data-toggle="' + t.id + '" ' + (t.done ? "checked" : "") + ' aria-label="Mark task complete">' +
      '<div class="task-main"><b>' + escapeHTML(t.title) + '</b><small>' + escapeHTML(t.subject || "Personal") + " · " + dateLabel(t.date) + '</small></div>' +
      '<span class="priority ' + t.priority + '">' + (t.priority === "high" ? "High" : t.priority === "low" ? "Low" : "Normal") + '</span>' +
      '<button class="delete-task" data-delete="' + t.id + '" aria-label="Delete task">×</button></div>';
    const visible = tasks.filter(t => filter === "all" || (filter === "active" ? !t.done : t.done)).sort((a,b) => a.date.localeCompare(b.date));
    $("#all-tasks").innerHTML = visible.length ? visible.map(makeRow).join("") : '<p class="empty">' + (filter === "all" ? "Your planner is clear. Add a task above to get started." : "Nothing to show here yet.") + '</p>';
    $("#task-count").textContent = tasks.length + (tasks.length === 1 ? " task" : " tasks");
    const upcoming = tasks.filter(t => !t.done).sort((a,b) => a.date.localeCompare(b.date)).slice(0,4);
    $("#upcoming-list").innerHTML = upcoming.length ? upcoming.map(makeRow).join("") : '<p class="empty">No tasks yet. Add your first task in the planner.</p>';
    $$("[data-toggle]").forEach(el => el.addEventListener("change", () => {
      const item = tasks.find(t => t.id === el.dataset.toggle);
      if (item) item.done = el.checked;
      store.write("tasks", tasks); renderTasks(); toast(item && item.done ? "Nice work — task completed." : "Task moved back to to do.");
    }));
    $$("[data-delete]").forEach(el => el.addEventListener("click", () => {
      tasks = tasks.filter(t => t.id !== el.dataset.delete);
      store.write("tasks", tasks); renderTasks(); toast("Task deleted.");
    }));
  }
  $("#task-form").addEventListener("submit", e => {
    e.preventDefault();
    const title = $("#task-title").value.trim();
    if (!title) return;
    tasks.push({ id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), title, subject:$("#task-subject").value.trim(), date:$("#task-date").value, priority:$("#task-priority").value, done:false });
    store.write("tasks", tasks); e.target.reset(); $("#task-date").min = new Date().toISOString().slice(0,10);
    renderTasks(); toast("Task added to your planner.");
  });
  $$(".filter").forEach(b => b.addEventListener("click", () => {
    filter = b.dataset.filter;
    $$(".filter").forEach(x => x.classList.toggle("active", x === b));
    renderTasks();
  }));

  function average() {
    const weight = grades.reduce((sum,g) => sum + g.weight, 0);
    return weight ? grades.reduce((sum,g) => sum + g.mark * g.weight, 0) / weight : null;
  }
  function renderGrades() {
    const avg = average();
    $("#average").innerHTML = avg === null ? "—<small>/20</small>" : avg.toFixed(2) + "<small>/20</small>";
    $("#average-note").textContent = avg === null ? "Add marks to calculate your weighted average." : grades.length + " assessment" + (grades.length === 1 ? "" : "s") + " included in this average.";
    $("#grade-list").innerHTML = grades.length ? grades.map(g => '<div class="grade-row"><b>' + escapeHTML(g.name) + '</b><span>' + g.mark.toFixed(2) + "/20 · coef. " + g.weight + '</span><button data-grade-delete="' + g.id + '" aria-label="Delete mark">×</button></div>').join("") : '<p class="empty">No marks added yet.</p>';
    $$("[data-grade-delete]").forEach(b => b.addEventListener("click", () => {
      grades = grades.filter(g => g.id !== b.dataset.gradeDelete);
      store.write("grades", grades); renderGrades();
    }));
    const nextWeight = Math.max(0, Number($("#next-weight").value));
    const result = $("#needed-result");
    if (avg === null || !nextWeight) result.textContent = "Add marks and a valid coefficient first.";
    else {
      const totalWeight = grades.reduce((sum,g) => sum + g.weight, 0);
      const needed = (10 * (totalWeight + nextWeight) - avg * totalWeight) / nextWeight;
      result.textContent = needed <= 0 ? "You have already reached the target average." : needed > 20 ? "You would need " + needed.toFixed(2) + "/20 — above the maximum." : "You need " + needed.toFixed(2) + "/20 on the next assessment.";
    }
  }
  $("#grade-form").addEventListener("submit", e => {
    e.preventDefault();
    const mark = Number($("#grade-mark").value);
    const weight = Number($("#grade-weight").value);
    const name = $("#grade-name").value.trim();
    if (!name || !Number.isFinite(mark) || mark < 0 || mark > 20 || !Number.isFinite(weight) || weight <= 0) return toast("Check the mark and coefficient values.");
    grades.push({ id:(crypto.randomUUID ? crypto.randomUUID() : String(Date.now())), name, mark, weight });
    store.write("grades", grades); e.target.reset(); $("#grade-weight").value = "1"; renderGrades(); toast("Assessment added.");
  });
  $("#next-weight").addEventListener("input", renderGrades);

  let duration = 25 * 60, remaining = duration, interval = null, running = false;
  const ring = $(".timer-ring");
  function drawTimer() {
    const mins = Math.floor(remaining / 60), secs = remaining % 60;
    $("#timer").textContent = String(mins).padStart(2,"0") + ":" + String(secs).padStart(2,"0");
    const progress = duration ? (duration - remaining) / duration : 0;
    ring.style.background = "conic-gradient(#2d8b63 " + (progress * 360) + "deg,#dceee3 0deg)";
  }
  function stopTimer() {
    clearInterval(interval); interval = null; running = false;
    $("#timer-start").textContent = "Start session";
  }
  function setMode(minutes) {
    stopTimer(); duration = minutes * 60; remaining = duration;
    $("#timer-mode").textContent = minutes === 25 ? "FOCUS SESSION" : "BREAK TIME";
    $("#timer-status").textContent = "Ready when you are"; drawTimer();
  }
  $$(".focus-tab").forEach(b => b.addEventListener("click", () => {
    $$(".focus-tab").forEach(x => x.classList.toggle("active", x === b));
    setMode(Number(b.dataset.minutes));
  }));
  $("#timer-start").addEventListener("click", () => {
    if (running) { stopTimer(); $("#timer-status").textContent = "Paused"; return; }
    if (remaining <= 0) remaining = duration;
    running = true; $("#timer-start").textContent = "Pause"; $("#timer-status").textContent = "Stay with it.";
    interval = setInterval(() => {
      remaining--; drawTimer();
      if (remaining <= 0) { stopTimer(); $("#timer-status").textContent = "Session complete — well done!"; toast("Session complete. Take a breath."); }
    }, 1000);
  });
  $("#timer-reset").addEventListener("click", () => {
    stopTimer(); remaining = duration; $("#timer-status").textContent = "Ready when you are"; drawTimer();
  });

  const translations = {
    en: { Overview:"Overview", "Study planner":"Study planner", "Grade calculator":"Grade calculator", "Focus timer":"Focus timer" },
    fr: { Overview:"Vue d’ensemble", "Study planner":"Planning d’étude", "Grade calculator":"Calculateur de moyenne", "Focus timer":"Minuteur" }
  };
  $("#language").addEventListener("change", e => {
    const lang = e.target.value;
    document.documentElement.lang = lang;
    const current = $("#crumb").textContent;
    const english = Object.keys(translations.en).find(k => translations.en[k] === current) || current;
    $("#crumb").textContent = translations[lang][english] || current;
    toast(lang === "fr" ? "Langue de navigation mise à jour." : "Navigation language updated.");
  });
  renderTasks(); renderGrades(); drawTimer();
})();
