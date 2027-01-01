import { el } from "./dom.js";

const p = text => el("p", null, text);
const link = (title, url) => el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, title);
const fold = (title, ...body) => el("details", { class: "review-notes" }, el("summary", null, title), ...body);
const repo = "https://github.com/Marcus30712/fashion-retail-academy";

function feedback(version) {
  const input = el("textarea", { id: "report-text", rows: 4, maxlength: 1200, autocomplete: "off",
    placeholder: "Which screen? What did you expect? What happened?" });
  const status = el("p", { role: "status" });
  const copy = el("button", { type: "button", class: "btn ghost wide", onclick: async () => {
    const message = input.value.trim();
    if (!message) {
      status.textContent = "Describe the issue or idea first.";
      input.focus();
      return;
    }
    try {
      await navigator.clipboard.writeText("Fashion Retail Academy " + version + "\n" + message);
      status.textContent = "Copied. Nothing sent. Paste into a new issue if you want to share it.";
    } catch {
      input.focus();
      input.select();
      status.textContent = "Copy the selected text manually. Nothing sent.";
    }
  } }, "Copy report");
  input.oninput = () => { status.textContent = ""; };
  return fold("Report a problem or suggest an idea",
    p("Keep names, contact details and backups out of your report. This draft stays here until you leave Settings."),
    el("label", { for: "report-text" }, "Your feedback"), input,
    p("Copy includes your text and version " + version + "."), copy, status,
    p("GitHub issues are public and require a GitHub account. Review your text before posting."),
    link("Open GitHub Issues", repo + "/issues/new"));
}

export function betaHelp(version) {
  return el("section", { class: "panel beta-help" }, el("h2", null, "Beta help"),
    feedback(version + (window.APP_BUILD ? " · " + window.APP_BUILD : "")),
    fold("Privacy & backups",
      p("Progress, mistakes, XP and preferences stay in this browser. Offline files are cached on this device. The app has no account, analytics or automatic progress sync."),
      p("GitHub Pages logs visitor IP addresses for security. External links open other sites with their own policies."),
      p("Export a backup before switching devices or clearing site data. Clearing site data can erase progress and offline files. Delete exported files separately."),
      link("GitHub privacy statement", "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement")),
    fold("Using the academy & sources",
      p("Start in Learn. Use Advanced for practice and Badges to track achievements. Replay the tour under Learning."),
      p("Cases and prices illustrate training decisions. Check local rules and store policies before acting. Badges are practice milestones, not professional qualifications."),
      p("Check each lesson’s source notes for references. External materials and Lina artwork may have separate rights. Verify permission before reusing them."),
      link("View the reference review", repo + "/blob/main/docs/content-audit-053.md")),
    fold("Try the beta on iPhone",
      p("Use a test profile. This checklist resets when you leave Settings. Report any step that fails."),
      ["In Safari, finish a lesson and check progress after reopening.",
       "Try both edge swipes between tabs.",
       "Add to Home Screen and check Lina’s icon. Open online first.",
       "Wait for offline readiness, then reopen in airplane mode and open a lesson.",
       "Reconnect and test backup import in a separate empty profile."].map(text =>
        el("label", null, el("input", { type: "checkbox" }), text))));
}
