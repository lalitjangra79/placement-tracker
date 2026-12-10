// Chrome serializes this function before executing it in the active tab.
export function captureJob() {
  const maxLength = 16_000;
  const clean = (text) => text.replace(/\u00a0/g, " ").replace(/\n\s*\n\s*\n/g, "\n\n").trim();
  const selection = clean(window.getSelection()?.toString() ?? "");
  const titleFromPage = document.querySelector("main h1, article h1, h1")?.textContent?.trim() || document.title.split(" | ")[0];

  function jobPosting(data) {
    if (Array.isArray(data)) {
      for (const item of data) {
        const result = jobPosting(item);
        if (result) return result;
      }
      return null;
    }
    if (!data || typeof data !== "object") return null;
    if ([data["@type"]].flat().some((type) => typeof type === "string" && /(?:^|\/)JobPosting$/.test(type))) return data;
    return Array.isArray(data["@graph"]) ? jobPosting(data["@graph"]) : null;
  }

  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const posting = jobPosting(JSON.parse(script.textContent));
      if (!posting) continue;
      const title = typeof posting.title === "string" ? posting.title : titleFromPage;
      if (selection.length > 3) return { title, description: selection.slice(0, maxLength) };
      if (typeof posting.description !== "string") continue;
      const documentCopy = new DOMParser().parseFromString(
        posting.description.replace(/<(?:\/p|\/li|\/div|\/h[1-6]|br\s*\/?)>/gi, "$&\n"),
        "text/html",
      );
      documentCopy.querySelectorAll("script, style, template").forEach((node) => node.remove());
      const description = clean(documentCopy.body.textContent ?? "");
      if (description.length > 25) return { title, description: description.slice(0, maxLength) };
    } catch {
      // Incomplete structured data can still have a readable description in the page.
    }
  }

  if (selection.length > 3) return { title: titleFromPage, description: selection.slice(0, maxLength) };
  const selectors = [
    "[data-testid='job-description']", "[data-testid='jobDescription']", "#jobDescriptionText",
    ".job-description", ".jobs-description-content__text", ".show-more-less-html__markup",
    "[class*='job-description']", "[class*='JobDescription']", "main article", "article", "main", "[role='main']",
  ];
  for (const selector of selectors) {
    for (const node of document.querySelectorAll(selector)) {
      const description = clean(node.innerText ?? "");
      if (description.length > 50 && (/job.?description/i.test(selector) || /\b(?:qualifications|responsibilities|requirements|experience|who you are)\b/i.test(description))) {
        return { title: titleFromPage, description: description.slice(0, maxLength) };
      }
    }
  }
  return null;
}
