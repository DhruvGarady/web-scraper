const scrapeBtn = document.getElementById("scrapeBtn");
const urlInput = document.getElementById("urlInput");
const titleInput = document.getElementById("titleInput");
const remarksInput = document.getElementById("remarksInput");
const result = document.getElementById("result");

scrapeBtn.addEventListener("click", async () => {
  const url = urlInput.value.trim();
  const title = titleInput.value.trim();
  const remarks = remarksInput.value.trim();

  if (!url) {
    result.className = "alert alert-warning";
    result.textContent = "Please enter a valid URL.";
    result.classList.remove("d-none");
    return;
  }

  result.className = "alert alert-info";
  result.textContent = "Processing request...";
  result.classList.remove("d-none");

  try {
    const res = await fetch(req_url + "/scrape", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, title, remarks })
    });

    const data = await res.json();
    if (data.success) {
      result.className = "alert alert-success";
      result.innerHTML = `
        <span class="material-icons">check_circle</span>
        Scraped and stored successfully.<br>
        <strong>Title:</strong> ${title || "N/A"}<br>
        <strong>Remarks:</strong> ${remarks || "N/A"}<br>
        <strong>Text length:</strong> ${data.length}
      `;
    } else {
      result.className = "alert alert-danger";
      result.innerHTML = `
        <span class="material-icons">error</span>
        Error: ${data.error}
      `;
    }
  } catch (err) {
    result.className = "alert alert-danger";
    result.innerHTML = `
      <span class="material-icons">error</span>
      Request failed: ${err.message}
    `;
  }
});
