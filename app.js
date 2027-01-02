const input = document.getElementById("input");
const status = document.getElementById("status");
const parser = new DOMParser();

async function parse(entry) {
  const str = await entry.text();
  return parser.parseFromString(str, "text/html");
}

input.addEventListener("change", async (e) => {
  try {
    const output = new JSZip();
    const entries = Array.from(e.target.files);
    const entryDates = [];
    
    for (const entry of entries) {
      const parsedHtml = await parse(entry);
      let parsedStyle = parsedHtml.querySelector("style[type='text/css']").textContent;
      const parsedBody = parsedHtml.body;
      
      const entryTitle = parsedBody.querySelector(".title").textContent;
      const separatorIndex = entry.name.indexOf("_") === -1 ? entry.name.indexOf(".") : entry.name.indexOf("_");
      let entryDate = entry.name.slice(0, separatorIndex);
      let dateDupCount = 1;
      
      // Remove unnecessary CSS and replace str in list-style-type to square
      const strListStyleType = /(list-style-type\s*:\s*)(['"])[^'"]*\2/gi;
      parsedStyle = parsedStyle.slice(0, parsedStyle.indexOf("@"));
      parsedStyle = parsedStyle.replaceAll(strListStyleType, "$1square");
      
      // Set default bold from 700 to 600
      const weightBold = /(font-weight\s*:\s*)bold\b/gi;
      parsedStyle = parsedStyle.replaceAll(weightBold, "$1600");
      
      // Remove date, title, img, video and its duration text + count images and videos
      let imgCount = new Set();
      let vidCount = new Set();
      parsedBody.querySelectorAll(".pageHeader, .title, img, video, .durationText").forEach((el) => {
        if (el.tagName === "IMG" && el.parentElement.tagName !== "A") imgCount.add(el.src);
        if (el.tagName === "VIDEO") vidCount.add(el.querySelector("source").src);
        el.remove();
      });
      
      const imgText = imgCount.size > 0 ? `${imgCount.size} image${imgCount.size > 1 ? "s" : ""}` : null;
      const vidText = vidCount.size > 0 ? `${vidCount.size} video${vidCount.size > 1 ? "s" : ""}` : null;
      
      // Unwrap all div
      parsedBody.querySelectorAll("div").forEach((el) => {
        el.replaceWith(...el.childNodes);
      });
      
      // Replace p and span with <br> directly to <br> (to preserve <br>)
      parsedBody.querySelectorAll("p, span").forEach((el) => {
        if (el.innerHTML.includes("<br>")) {
          el.replaceWith(document.createElement("br"));
        }
      });
      
      // Preserve links
      const links = new Set();
      const linkElements = parsedBody.querySelectorAll("a[href]");
      linkElements.forEach((el) => {
        links.add(el.href);
      });
      
      const linksHtml = Array.from(links, (link) => {
        return `<li class="link"><a href="${link}" target="_blank" rel="noopener noreferrer">${link}</a></li>`;
      }).join("");
      
      // Clear all attributes (except classes)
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
      });
      
      // Remove all empty tags (except <br>)
      const elements = Array.from(parsedBody.querySelectorAll("*")).reverse();
      for (const el of elements) {
        if (el.tagName !== "BR" && el.textContent.trim() === "" && !el.querySelector("br")) {
          el.remove();
        }
      }
      
      // Output the .html
      const htmlOutput = 
`<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <meta name="format-detection" content="telephone=no">
  <meta name="generator" content="Apple Journal Converter">
  <title>${entryTitle || "Untitled"}</title>
  <style>
    
    @layer apple-style {
      ${parsedStyle.trim()}
    }
    
    html {
      -webkit-text-size-adjust: 100%;
      text-size-adjust: 100%;
    }
    
    * {
      margin: 0;
      padding: 0;
    }
    
    body {
      padding: 1rem 2rem;
    }
    
    h1, p, span, ul, ol, li, blockquote {
      font-size: 1rem;
      font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;
    }
    
    h1 {
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    
    p, span {
      margin: 0.5rem 0;
    }
    
    ul, ol, li {
      margin: 0.5rem 0 0.5rem 0.5rem;
      list-style-position: inside;
    }
    
    blockquote {
      padding-left: 0.5rem;
      border-left: 3px solid #ccc;
      color: #888;
    }
    
    a {
      -webkit-tap-highlight-color: transparent;
    }
    
    p.date {
      text-align: right;
      font-size: 0.8rem;
      margin-top: 2rem;
      color: #aaa;
    }
    
    ul.links {
      list-style-type: none;
      text-align: right;
    }
    
    li.link {
      font-size: 0.75rem;
    }
    
    li.link a:link, li.link a:visited {
      color: #bbb;
      text-decoration: none;
    }
    
    li.link a:hover, li.link a:focus-visible, li.link a:active {
      color: #888;
      text-decoration: underline;
    }
    
    p.attachment {
      text-align: right;
      font-size: 0.75rem;
      color: #bbb;
    }
    
  </style>
</head>
<body>
  ${entryTitle ? `<h1>${entryTitle}</h1>` : ""}
  ${parsedBody.innerHTML.trim()}
  <p class="date">${entryDate}</p>
  ${imgCount.size || vidCount.size ? `<p class="attachment">${[imgText, vidText].filter((v) => v !== null).join(", ")} attached</p>` : ""}
  ${linksHtml ? `<ul class="links">${linksHtml}</ul>` : ""}
</body>
</html>`;
      
      // Dedup date for file name
      while (entryDates.includes(entryDate)) {
        dateDupCount++;
        entryDate = `${entryDate} ${dateDupCount}`;
      }
      
      output.file(`${entryDate}.html`, htmlOutput);
      entryDates.push(entryDate);
     
      
    }
    
    // Display converted message and output the .zip
    status.textContent = "Converted successfully!";
    output.generateAsync({ type: "blob" }).then((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      
      a.href = url;
      a.download = "Journals.zip";
      document.body.appendChild(a);
      
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    
  } catch (err) {
    
    // Display failed message
    status.textContent = "Something went wrong! Please try again.";
    console.error(err);
    
  }
});
