const fetchGifts = async () => {
  const response = await fetch("/gifts");
  if (!response.ok) {
    throw new Error(`Failed to fetch gifts: ${response.status}`);
  }

  return response.json();
};

const renderGifts = async () => {
  try {
    const data = await fetchGifts();
    const mainContent = document.getElementById("main-content");
    if (!mainContent) {
      return;
    }

    mainContent.replaceChildren();

    if (!data?.length) {
      const noGiftsMsg = document.createElement("h2");
      noGiftsMsg.textContent = "No Gifts Available 😞";
      mainContent.appendChild(noGiftsMsg);
      return;
    }

    data.forEach((gift) => {
      const giftCard = document.createElement("div");
      giftCard.classList.add("card");

      const topContainer = document.createElement("div");
      topContainer.classList.add("top-container");
      topContainer.style.backgroundImage = `url(${gift.image})`;

      const bottomContainer = document.createElement("div");
      bottomContainer.classList.add("bottom-container");

      const giftHeader = document.createElement("h3");
      giftHeader.textContent = gift.name;

      const audience = document.createElement("p");
      audience.textContent = "Great For: " + gift.audience;

      const link = document.createElement("a");
      link.textContent = "Read More >";
      link.href = `/gifts/${gift.id}`;

      bottomContainer.append(giftHeader, audience, link);
      giftCard.append(topContainer, bottomContainer);
      mainContent.appendChild(giftCard);
    });
  } catch (error) {
    console.error("Failed to render gifts", error);
  }
};

const renderGift = async () => {
  try {
    const pathParts = window.location.pathname
      .replace(/^\/+|\/+$/g, "")
      .split("/");
    const requestedId = Number(pathParts.at(-1));

    if (!requestedId) {
      window.location.href = "/404.html";
      return;
    }

    const data = await fetchGifts();
    const gift = data.find((item) => item.id === requestedId);

    if (!gift) {
      window.location.href = "/404.html";
      return;
    }

    const image = document.getElementById("image");
    if (image instanceof HTMLImageElement) {
      image.src = gift.image;
      image.alt = gift.name;
    }

    const name = document.getElementById("name");
    if (name) {
      name.textContent = gift.name;
    }

    const submittedBy = document.getElementById("submittedBy");
    if (submittedBy) {
      submittedBy.textContent = `Submitted by: ${gift.submittedBy}`;
    }

    const submittedOn = document.getElementById("submittedOn");
    if (submittedOn) {
      const submittedDate = new Date(gift.submittedOn);
      submittedOn.textContent = `Submitted on: ${submittedDate.toLocaleDateString()}`;
    }

    const pricePoint = document.getElementById("pricePoint");
    if (pricePoint) {
      pricePoint.textContent = `Price: ${gift.pricePoint}`;
    }

    const audience = document.getElementById("audience");
    if (audience) {
      audience.textContent = `Great For: ${gift.audience}`;
    }

    const description = document.getElementById("description");
    if (description) {
      description.textContent = gift.description;
    }

    document.title = `UnEarthed - ${gift.name}`;
  } catch (error) {
    console.error("Failed to render gift", error);
    window.location.href = "/404.html";
  }
};

const requestedPath = window.location.pathname.replace(/^\/+|\/+$/g, "");

if (!requestedPath || requestedPath === "index.html") {
  renderGifts();
} else if (requestedPath.startsWith("gifts")) {
  renderGift();
} else if (requestedPath === "404.html") {
  // Already on the 404 page; nothing to render here.
} else {
  window.location.href = "/404.html";
}
