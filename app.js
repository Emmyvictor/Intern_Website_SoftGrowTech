/* ── STATE ── */
var currentUser = null;
var submissions = [];
var deleteId = null;
var activeFilter = "all";

var SEED = [
  {
    id: 1,
    title: "Web Music Player",
    type: "Frontend Development",
    desc: "Built a fully functional music player with playlist display, playback controls, volume slider, progress bar, and recently played history. All functionality implemented with vanilla JavaScript and the HTML5 Audio API.",
    url: "https://github.com/victor/music-player",
    tech: "HTML5, CSS3, JavaScript, Web Audio API",
    priority: "High",
    date: "2025-03-10",
    status: "approved",
  },
  {
    id: 2,
    title: "IronVault Gym Website",
    type: "Frontend Development",
    desc: "Single-page gym website featuring a hero section, facilities showcase, membership plan cards, trainer profiles, testimonials, and a responsive footer. Designed with a dark editorial aesthetic.",
    url: "https://github.com/victor/gym-website",
    tech: "HTML5, CSS3, JavaScript",
    priority: "High",
    date: "2025-03-14",
    status: "approved",
  },
  {
    id: 3,
    title: "VISTA Image Slider",
    type: "Frontend Development",
    desc: "Cinematic full-screen image carousel with auto-advance, Ken Burns zoom effect, progress bar, thumbnail strip, dot indicators, keyboard navigation, and touch swipe support for mobile devices.",
    url: "https://github.com/victor/image-slider",
    tech: "HTML5, CSS3, JavaScript",
    priority: "Normal",
    date: "2025-03-18",
    status: "review",
  },
  {
    id: 4,
    title: "Password Generator App",
    type: "Frontend Development",
    desc: "Random password generator with configurable length, symbol/number/uppercase letter options, strength indicator, and one-click clipboard copy functionality.",
    url: "",
    tech: "HTML5, CSS3, JavaScript",
    priority: "Normal",
    date: "2025-03-20",
    status: "pending",
  },
];

/* ── HELPERS ── */
function qs(id) {
  return document.getElementById(id);
}

function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusBadge(s) {
  var cfg = {
    pending: { cls: "badge-pending", label: "Pending" },
    review: { cls: "badge-review", label: "In Review" },
    approved: { cls: "badge-approved", label: "Approved" },
    rejected: { cls: "badge-rejected", label: "Rejected" },
  };
  var c = cfg[s] || cfg.pending;
  return (
    '<span class="badge ' +
    c.cls +
    '"><span class="badge-dot"></span>' +
    c.label +
    "</span>"
  );
}

function svgIcon(name) {
  var icons = {
    upload:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>',
  };
  return icons[name] || "";
}

/* ── AUTH ── */
function switchTab(tab) {
  document.querySelectorAll(".auth-tab").forEach(function (t, i) {
    t.classList.toggle(
      "active",
      (tab === "login" && i === 0) || (tab === "register" && i === 1),
    );
  });
  qs("loginForm").classList.toggle("hidden", tab !== "login");
  qs("registerForm").classList.toggle("hidden", tab !== "register");
}

function handleLogin() {
  var email = qs("loginEmail").value.trim();
  var pass = qs("loginPassword").value.trim();
  if (!email || !pass) {
    showToast("Please fill in all required fields.", "error");
    return;
  }
  loginUser({
    name: "Victor Obi",
    email: email,
    dept: "Frontend Development",
    initials: "VO",
  });
}

function handleRegister() {
  var first = qs("regFirst").value.trim();
  var last = qs("regLast").value.trim();
  var email = qs("regEmail").value.trim();
  var dept = qs("regDept").value;
  var pass = qs("regPassword").value.trim();
  if (!first || !last || !email || !dept || !pass) {
    showToast("Please fill in all required fields.", "error");
    return;
  }
  loginUser({
    name: first + " " + last,
    email: email,
    dept: dept,
    initials: (first[0] + last[0]).toUpperCase(),
  });
}

function demoLogin() {
  loginUser({
    name: "Victor Obi",
    email: "victor@softgrowtech.com",
    dept: "Frontend Development",
    initials: "VO",
  });
}

function loginUser(user) {
  currentUser = user;
  submissions = SEED.map(function (s) {
    return Object.assign({}, s);
  });

  qs("greetName").textContent = user.name.split(" ")[0];
  qs("sidebarName").textContent = user.name;
  qs("sidebarRole").textContent = "Intern · " + user.dept.split(" ")[0];
  qs("sidebarAvatar").textContent = user.initials;
  qs("profileAvatar").textContent = user.initials;
  qs("profileName").textContent = user.name;
  qs("profileEmail").textContent = user.email;
  qs("profileDept").textContent = user.dept;
  qs("pfName").textContent = user.name;
  qs("pfDept").textContent = user.dept;
  qs("pfEmail").textContent = user.email;
  qs("settingName").value = user.name;
  qs("settingEmail").value = user.email;

  qs("authPage").style.display = "none";
  qs("appPage").style.display = "block";
  updateStats();
  renderRecent();
  renderCards();
  showToast(
    "Signed in successfully. Welcome back, " + user.name.split(" ")[0] + ".",
    "success",
  );
}

function handleLogout() {
  currentUser = null;
  submissions = [];
  qs("appPage").style.display = "none";
  qs("authPage").style.display = "grid";
  showToast("You have been signed out.", "info");
}

/* ── NAVIGATION ── */
function showPage(page, btn) {
  document.querySelectorAll('[id^="page-"]').forEach(function (p) {
    p.classList.add("hidden");
  });

  document.querySelectorAll(".nav-item").forEach(function (n) {
    n.classList.remove("active");
  });

  qs("page-" + page).classList.remove("hidden");
  if (btn) btn.classList.add("active");

  if (page === "dashboard") {
    updateStats();
    renderRecent();
  }

  if (page === "submissions") {
    renderCards();
  }

  if (page === "profile") {
    var tot = submissions.length;

    var app = submissions.filter(function (s) {
      return s.status === "approved";
    }).length;

    var pend = submissions.filter(function (s) {
      return s.status === "pending" || s.status === "review";
    }).length;

    // Cards below hero
    qs("pfTotal").textContent = tot;
    qs("pfApproved").textContent = app;
    qs("pfPending").textContent = pend;

    // 🔥 NEW: Hero stats strip
    qs("heroTotal").textContent = tot;
    qs("heroApproved").textContent = app;
    qs("heroPending").textContent = pend;
  }
}

/* ── STATS ── */
function updateStats() {
  var total = submissions.length;
  var approved = submissions.filter(function (s) {
    return s.status === "approved";
  }).length;
  var pending = submissions.filter(function (s) {
    return s.status === "pending" || s.status === "review";
  }).length;
  var score = total ? Math.round((approved / total) * 100) : 0;
  qs("statTotal").textContent = total;
  qs("statApproved").textContent = approved;
  qs("statPending").textContent = pending;
  qs("statScore").textContent = score + "%";
  qs("subBadge").textContent = total;
  qs("progLabel").textContent = approved + " / 10";
  qs("progFill").style.width = Math.min(approved * 10, 100) + "%";
}

/* ── RECENT TABLE ── */
function renderRecent() {
  var tbody = qs("recentTbody");
  var recent = submissions.slice(-5).reverse();
  if (!recent.length) {
    tbody.innerHTML =
      '<tr><td colspan="4"><div class="empty-state"><div class="empty-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg></div><div class="empty-title">No submissions yet</div><div class="empty-sub">Submit your first task to see it here.</div></div></td></tr>';
    return;
  }
  tbody.innerHTML = recent
    .map(function (s) {
      return (
        "<tr>" +
        '<td><div class="td-primary">' +
        s.title +
        '</div><div class="td-sub">' +
        (s.tech || "—") +
        "</div></td>" +
        '<td><span class="badge badge-neutral">' +
        s.type +
        "</span></td>" +
        '<td style="color:var(--sub);font-size:12px;">' +
        fmtDate(s.date) +
        "</td>" +
        "<td>" +
        statusBadge(s.status) +
        "</td>" +
        "</tr>"
      );
    })
    .join("");
}

/* ── SUBMIT ── */
function submitTask() {
  var title = qs("taskTitle").value.trim();
  var type = qs("taskType").value;
  var desc = qs("taskDesc").value.trim();
  var url = qs("taskUrl").value.trim();
  var tech = qs("taskTech").value.trim();
  var priority = qs("taskPriority").value;
  if (!title) {
    showToast("Please enter a task title.", "error");
    qs("taskTitle").focus();
    return;
  }
  if (!type) {
    showToast("Please select a task type.", "error");
    return;
  }
  if (!desc) {
    showToast("Please add a description.", "error");
    qs("taskDesc").focus();
    return;
  }
  var sub = {
    id: Date.now(),
    title: title,
    type: type,
    desc: desc,
    url: url,
    tech: tech,
    priority: priority,
    date: new Date().toISOString().split("T")[0],
    status: "pending",
  };
  submissions.push(sub);
  addActivity(
    "blue",
    "upload",
    "Task <strong>" + title + "</strong> submitted for review.",
  );
  updateStats();
  clearForm();
  showToast("Task submitted successfully.", "success");
  setTimeout(function () {
    var i = submissions.findIndex(function (x) {
      return x.id === sub.id;
    });
    if (i !== -1) {
      submissions[i].status = "review";
      addActivity(
        "amber",
        "clock",
        "Task <strong>" + title + "</strong> is now under review.",
      );
      updateStats();
      showToast("Your submission is now under review.", "info");
    }
  }, 4000);
}

function clearForm() {
  ["taskTitle", "taskDesc", "taskUrl", "taskTech"].forEach(function (id) {
    qs(id).value = "";
  });
  qs("taskType").value = "";
  qs("taskPriority").value = "Normal";
}

/* ── CARDS ── */
function renderCards(filter, search) {
  filter = filter || activeFilter;
  var grid = qs("subCardsGrid");
  var list = submissions.filter(function (s) {
    return (
      (filter === "all" || s.status === filter) &&
      (!search ||
        s.title.toLowerCase().includes(search.toLowerCase()) ||
        s.type.toLowerCase().includes(search.toLowerCase()))
    );
  });
  if (!list.length) {
    grid.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon-wrap"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div><div class="empty-title">No submissions found</div><div class="empty-sub">Try a different filter or submit a new task.</div></div>';
    return;
  }
  grid.innerHTML = list
    .map(function (s) {
      var chips = s.tech
        ? s.tech
            .split(",")
            .map(function (t) {
              return '<span class="tag-chip">' + t.trim() + "</span>";
            })
            .join("")
        : "";
      return (
        '<div class="sub-card">' +
        '<div class="sub-card-head">' +
        '<div><div class="sub-card-title">' +
        s.title +
        '</div><div class="sub-card-meta">' +
        s.type +
        " &nbsp;·&nbsp; " +
        fmtDate(s.date) +
        "</div></div>" +
        statusBadge(s.status) +
        "</div>" +
        '<div class="sub-card-desc">' +
        s.desc.substring(0, 130) +
        (s.desc.length > 130 ? "…" : "") +
        "</div>" +
        (chips ? '<div class="sub-card-tags">' + chips + "</div>" : "") +
        '<div class="sub-card-foot">' +
        '<div style="display:flex;gap:7px;">' +
        '<button class="btn btn-ghost btn-xs" onclick="viewSub(' +
        s.id +
        ')">View Details</button>' +
        (s.url
          ? '<a href="' +
            s.url +
            '" target="_blank" class="btn btn-outline btn-xs">Project Link</a>'
          : "") +
        "</div>" +
        '<button class="btn btn-xs" style="background:none;color:var(--danger);border:1px solid var(--border);" onclick="openDeleteModal(' +
        s.id +
        ')">Delete</button>' +
        "</div>" +
        "</div>"
      );
    })
    .join("");
}

function filterSubs(f, btn) {
  activeFilter = f;
  document.querySelectorAll(".filter-btn").forEach(function (b) {
    b.classList.remove("active");
  });
  btn.classList.add("active");
  renderCards(f, qs("searchInput").value);
}

function searchSubs(v) {
  renderCards(activeFilter, v);
}

/* ── VIEW MODAL ── */
function viewSub(id) {
  var s = submissions.find(function (x) {
    return x.id === id;
  });
  if (!s) return;
  var chips = s.tech
    ? s.tech
        .split(",")
        .map(function (t) {
          return (
            '<span class="tag-chip" style="font-size:11px;padding:3px 10px;">' +
            t.trim() +
            "</span>"
          );
        })
        .join("")
    : "";
  qs("viewModalBody").innerHTML =
    '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:16px;">' +
    '<div style="font-size:18px;font-weight:800;letter-spacing:-0.01em;color:var(--text);">' +
    s.title +
    "</div>" +
    statusBadge(s.status) +
    "</div>" +
    '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px;">' +
    '<span class="badge badge-neutral">' +
    s.type +
    "</span>" +
    '<span class="badge badge-neutral">' +
    s.priority +
    " Priority</span>" +
    '<span style="font-size:12px;color:var(--sub);display:flex;align-items:center;">Submitted ' +
    fmtDate(s.date) +
    "</span>" +
    "</div>" +
    '<div style="font-size:13px;line-height:1.75;color:var(--sub);margin-bottom:16px;padding:14px;background:var(--bg);border-radius:var(--radius-sm);border:1px solid var(--border);">' +
    s.desc +
    "</div>" +
    (chips
      ? '<div style="margin-bottom:16px;"><div class="info-field-label" style="margin-bottom:8px;">Technologies Used</div><div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        chips +
        "</div></div>"
      : "") +
    (s.url
      ? '<div><div class="info-field-label" style="margin-bottom:6px;">Project Link</div><a href="' +
        s.url +
        '" target="_blank" style="color:var(--primary);font-size:13px;font-weight:600;text-decoration:none;">' +
        s.url +
        " &#8599;</a></div>"
      : "");
  qs("viewModal").classList.remove("hidden");
}

/* ── DELETE ── */
function openDeleteModal(id) {
  deleteId = id;
  qs("deleteModal").classList.remove("hidden");
}
function closeModal(id) {
  qs(id).classList.add("hidden");
}
function confirmDelete() {
  submissions = submissions.filter(function (s) {
    return s.id !== deleteId;
  });
  closeModal("deleteModal");
  updateStats();
  renderCards();
  showToast("Submission deleted.", "error");
}

/* ── ACTIVITY ── */
function addActivity(color, icon, text) {
  var feed = qs("activityFeed");
  var time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  var iconSvgs = {
    upload:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  };
  var el = document.createElement("div");
  el.className = "activity-item";
  el.innerHTML =
    '<div class="activity-icon ' +
    color +
    '">' +
    (iconSvgs[icon] || iconSvgs.upload) +
    '</div><div><div class="activity-text">' +
    text +
    '</div><div class="activity-time">' +
    time +
    "</div></div>";
  feed.insertBefore(el, feed.firstChild);
  if (feed.children.length > 8) feed.removeChild(feed.lastChild);
}

/* ── TOAST ── */
function showToast(msg, type) {
  var t = qs("toast");
  t.textContent = msg;
  t.className = type || "info";
  t.classList.add("show");
  clearTimeout(t._t);
  t._t = setTimeout(function () {
    t.classList.remove("show");
  }, 3500);
}

/* ── CLOSE MODALS ON OVERLAY CLICK ── */
["deleteModal", "viewModal"].forEach(function (id) {
  qs(id).addEventListener("click", function (e) {
    if (e.target === this) closeModal(id);
  });
});
