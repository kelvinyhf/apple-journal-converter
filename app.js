const input = document.getElementById("input");
const parser = new DOMParser();

async function parse(entry) {
  const str = await entry.text();
  return parser.parseFromString(str, "text/html");
}

input.addEventListener("change", async (e) => {
  const entries = Array.from(e.target.files);
  for (const entry of entries) {
    const parsedBody = (await parse(entry)).body;
    const entryTitle = parsedBody.querySelector(".title").textContent;
    
    // Remove img and unwrap div
    parsedBody.querySelectorAll("img").forEach((el) => el.remove());
    parsedBody.querySelectorAll("div").forEach((el) => {
      el.replaceWith(...el.childNodes);
    });
    
    // Clear all attributes (class, id, style, etc.) and empty tags
    parsedBody.querySelectorAll("*").forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        el.removeAttribute(attr.name);
      }
      if (el.textContent.trim() === "") {
        el.remove();
      }
    });
    
    console.log(parsedBody);
  }
});
