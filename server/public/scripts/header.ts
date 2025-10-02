const header = document.querySelector("header");
if (!header) {
  throw new Error("Expected a <header> element");
}

const headerContainer = document.createElement("div");
headerContainer.className = "header-container";

const headerLeft = document.createElement("div");
headerLeft.className = "header-left";

const headerRight = document.createElement("div");
headerRight.className = "header-right";

const logo = document.createElement("img");
logo.src = "../logo.png";
logo.alt = "Logo";

const title = document.createElement("h1");
title.textContent = "UnEarthed";

headerLeft.append(logo, title);

const headerButton = document.createElement("button");
headerButton.textContent = "Home";
headerButton.type = "button";
headerButton.addEventListener("click", () => {
  window.location.href = "/";
});

header.append(headerContainer);
headerRight.append(headerButton);

headerContainer.append(headerLeft, headerRight);
