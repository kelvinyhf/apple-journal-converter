const input = document.getElementById("input");
const parser = new DOMParser();

async function parse(entry) {
  const str = await entry.text();
  return parser.parseFromString(str, "text/html");
}

input.addEventListener("change", async (e) => {
  const entries = Array.from(e.target.files);
  for (const entry of entries) {
    const parsedHtml = await parse(entry);
    let parsedStyle = parsedHtml.querySelector("style[type='text/css']").textContent;
    const parsedBody = parsedHtml.body;
    const entryDate = entry.name.slice(0, entry.name.indexOf("_"));
    const entryTitle = parsedBody.querySelector(".title").textContent;
    
    // Remove unnecessary CSS and replace str list-style-type
    const strListStyleType = /(list-style-type\s*:\s*)(['"])[^'"]*\2/gi;
    parsedStyle = parsedStyle.slice(0, parsedStyle.indexOf("@"));
    parsedStyle = parsedStyle.replaceAll(strListStyleType, "$1square");
    
    // Remove date, title, img, and unwrap div
    parsedBody.querySelectorAll(".pageHeader, .title, img").forEach((el) => el.remove());
    parsedBody.querySelectorAll("div").forEach((el) => {
      el.replaceWith(...el.childNodes);
    });
    
    // Preserve <a> elements
    
    
    // Clear all attributes (except classes) and empty tags
    parsedBody.querySelectorAll("*").forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        if (attr.name !== "class") {
          el.removeAttribute(attr.name);
        } else {
          
          // Keep only classes needed
          const goodCSS = /^(?:p|s|ol|ul|li)\d+$/i;
          for (const cls of [...el.classList]) {
            if (!goodCSS.test(cls)) {
              el.classList.remove(cls);
            }
          }
          
        }
      }
      if (el.textContent.trim() === "") {
        el.remove();
      }
    });
    
    const output = 
`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="format-detection" content="telephone=no">
  <meta name="generator" content="Apple Journal Converter">
  <title>${entryTitle}</title>
  <style>
    ${parsedStyle.trim()}
  </style>
</head>
<body>
  <h1>${entryTitle}</h1>
  ${parsedBody.innerHTML.trim()}
  <p>${entryDate}</p>
</body>
</html>`;
    
    console.log(output);
  }
});
