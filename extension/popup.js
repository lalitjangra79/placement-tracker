import { captureJob } from "./capture.js";

const defaultSite = "https://placement-trackers.vercel.app";
const form = document.querySelector("#capture-form");
const github = document.querySelector("#github");
const website = document.querySelector("#website");
const message = document.querySelector("#message");
const submit = form.querySelector("button[type='submit']");
const manual = document.querySelector("#manual");

const saved = await chrome.storage.local.get(["github", "site"]).catch(() => ({}));
github.value = saved.github ?? "";
website.value = saved.site ?? defaultSite;

function matcherUrl() {
  let address;
  try { address = new URL(website.value.trim() || defaultSite); } catch { throw new Error("Enter a valid web app address."); }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(address.hostname);
  if ((address.protocol !== "https:" && !(local && address.protocol === "http:")) || address.username || address.password) {
    throw new Error("Use an HTTPS address or an HTTP localhost address.");
  }
  return new URL("/match", address.origin);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = github.value.trim();
  if (!/^(?:https?:\/\/(?:www\.)?github\.com\/|@)?(?!-)(?![a-z0-9-]*--)[a-z0-9-]{1,39}(?<!-)\/?$/i.test(username)) {
    message.textContent = "Enter a valid GitHub username or profile URL.";
    return;
  }
  submit.disabled = true;
  message.textContent = "Reading the current tab…";
  try {
    const destination = matcherUrl();
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id || !/^https?:/.test(tab.url ?? "")) throw new Error("Open a job listing in a regular browser tab first.");
    const [capture] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: captureJob });
    if (!capture?.result) throw new Error("No job description found. Select the relevant text or paste it in the web matcher.");
    const { title, description } = capture.result;
    destination.hash = new URLSearchParams({ job: description, role: title.slice(0, 120), github: username }).toString();
    await chrome.storage.local.set({ github: username, site: destination.origin });
    await chrome.tabs.create({ url: destination.href });
    window.close();
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : "The tab could not be read. Paste the job text in the web matcher instead.";
    submit.disabled = false;
  }
});

manual.addEventListener("click", async () => {
  try {
    const destination = matcherUrl();
    await chrome.storage.local.set({ site: destination.origin, github: github.value.trim() });
    await chrome.tabs.create({ url: destination.href });
    window.close();
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : "The matcher could not be opened.";
  }
});
