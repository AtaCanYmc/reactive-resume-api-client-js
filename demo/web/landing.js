import * as sdk from "./vendor/reactive-resume-api-client.js";
const $ = (id) => document.getElementById(id);
const source = $("source");
const sheet = $("sheet");
const status = $("status");
let previous = null;
let current = /* @__PURE__ */ new Set();
function add(parent, tag, text, className = "") {
  const value = String(text ?? "").trim();
  if (!value) return;
  current.add(value);
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (previous && !previous.has(value)) {
    const mark = document.createElement("mark");
    mark.textContent = value;
    el.append(mark);
  } else {
    el.textContent = value;
  }
  parent.append(el);
}
function addSection(title, items, fields) {
  if (items.length === 0) return;
  add(sheet, "h3", title);
  for (const item of items) {
    const [heading, detail] = fields(item);
    const entry = document.createElement("div");
    entry.className = "entry";
    add(entry, "b", heading);
    add(entry, "p", detail);
    sheet.append(entry);
  }
}
const joined = (separator, ...parts) => parts.filter(Boolean).join(separator);
function setStatus(message, bad = false) {
  status.textContent = message;
  status.classList.toggle("bad", bad);
}
function convert() {
  let json;
  try {
    json = JSON.parse(source.value);
  } catch (error) {
    setStatus(`This is not valid JSON yet. ${error.message}`, true);
    return;
  }
  const { valid, errors } = sdk.validateJsonResume(json);
  if (!valid) {
    setStatus(`validateJsonResume found a problem. ${errors.join(". ")}.`, true);
    return;
  }
  let data;
  try {
    data = sdk.fromJsonResume(json);
  } catch (error) {
    setStatus(`fromJsonResume could not read this. ${error.message}`, true);
    return;
  }
  const { basics, summary, sections } = data;
  current = /* @__PURE__ */ new Set();
  sheet.replaceChildren();
  add(sheet, "h2", basics.name);
  add(sheet, "p", basics.headline, "headline");
  add(sheet, "p", joined(", ", basics.email, basics.phone, basics.location), "contact");
  if (summary.content) {
    add(sheet, "h3", summary.name);
    add(sheet, "p", summary.content);
  }
  const { experience, projects, education, skills } = sections;
  addSection(experience.name, experience.items, (i) => [joined(", ", i.position, i.company), i.summary]);
  addSection(projects.name, projects.items, (i) => [i.name, i.description]);
  addSection(education.name, education.items, (i) => [joined(", ", i.institution), joined(" ", i.studyType, i.area)]);
  addSection(skills.name, skills.items, (i) => [i.name, i.keywords?.join(", ")]);
  previous = current;
  setStatus("Valid. This resume was converted by fromJsonResume, running in your browser.");
}
source.addEventListener("input", convert);
convert();
$("run").addEventListener("click", async () => {
  const lines = [];
  const log = (...values) => lines.push(values.map((v) => typeof v === "string" ? v : JSON.stringify(v)).join(" "));
  const AsyncFunction = (async () => {
  }).constructor;
  try {
    await new AsyncFunction("MockRxResumeClient", "console", $("example").textContent ?? "")(
      sdk.MockRxResumeClient,
      { log }
    );
  } catch (error) {
    lines.push(String(error));
  }
  $("output").textContent = lines.join("\n");
});
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  for (const other of tabs) {
    const selected = other === tab;
    other.setAttribute("aria-selected", String(selected));
    other.tabIndex = selected ? 0 : -1;
    $(other.getAttribute("aria-controls")).hidden = !selected;
  }
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const last = tabs.length - 1;
    const target = event.key === "ArrowDown" || event.key === "ArrowRight" ? index === last ? 0 : index + 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? index === 0 ? last : index - 1 : event.key === "Home" ? 0 : event.key === "End" ? last : -1;
    if (target < 0) return;
    event.preventDefault();
    selectTab(tabs[target]);
    tabs[target].focus();
  });
});
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Copy failed";
    }
    setTimeout(() => button.textContent = "Copy", 1600);
  });
});
