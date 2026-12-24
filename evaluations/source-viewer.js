document.querySelectorAll("[data-source-url]").forEach(async (codeElement) => {
  try {
    const sourceUrl = new URL(codeElement.dataset.sourceUrl, document.baseURI);
    const response = await fetch(sourceUrl);
    if (!response.ok) {
      throw new Error(`Could not load ${sourceUrl.pathname} (HTTP ${response.status}).`);
    }

    codeElement.textContent = await response.text();
  } catch (error) {
    codeElement.textContent = error instanceof Error
      ? error.message
      : "Unable to load the source file.";
  }
});
