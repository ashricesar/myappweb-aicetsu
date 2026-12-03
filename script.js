// aicetsu — small interactions for the landing page
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    });
  });
}

// Update the visible app counter automatically when app cards are added.
const appCards = document.querySelectorAll(".app-card");
const count = String(appCards.length).padStart(2, "0");
const appCount = document.querySelector("#app-count");
const collectionCount = document.querySelector("#collection-count");
if (appCount) appCount.textContent = count;
if (collectionCount) collectionCount.textContent = count;

// Demo links are intentionally placeholders until each mini-app has its own URL.
// Replace href="#" in the relevant app card with the actual app page.
