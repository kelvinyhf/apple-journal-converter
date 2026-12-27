const input = document.getElementById("input");
const status = document.getElementById("status");
const parser = new DOMParser();

async function parse(entry) {
  const str = await entry.text();
  return parser.parseFromString(str, "text/html");
}

input.addEventListener("change", async (e) => {
  try {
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
      
      // Preserve links
      const links = new Set();
      const linkElements = parsedBody.querySelectorAll("a[href]");
      linkElements.forEach((el) => {
        links.add(el.href);
      });
      
      const linksHtml = Array.from(links, (link) => {
        return `<p><a href="${link}">${link}</a></p>`;
      }).join("");
      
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
      
      // Output the .html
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
  ${linksHtml ? `<p>Links: </p>\n${linksHtml}` : ""}
</body>
</html>`;
      console.log(output);
      
    }
    
    // Display converted message
    status.textContent = "Converted successfully!";
    
  } catch (err) {
    
    // Display failed message
    status.textContent = "Something went wrong! Please try again.";
    console.error(err);
    
  }
});
