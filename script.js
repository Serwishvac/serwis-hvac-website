const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    toggle.textContent = open ? "×" : "☰";
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "☰";
  }));
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Formularz kontaktowy: przygotowuje wiadomość w domyślnym programie pocztowym.
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    const email = document.getElementById("contact-email").value.trim();
    const subject = document.getElementById("contact-subject").value.trim();
    const message = document.getElementById("contact-message").value.trim();
    const body = `${message}\n\n---\nAdres zwrotny: ${email}`;
    const mailto = `mailto:serwishvac.app@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const status = document.getElementById("form-status");
    status.textContent = "Otwieram program pocztowy. Sprawdź przygotowaną wiadomość i wyślij ją z tego programu.";
    window.location.href = mailto;
  });
}

const GITHUB_REPO = "Serwishvac/serwis-hvac-website";

async function loadScreenshots() {
  const gallery = document.getElementById("screenshotGallery");

  try {
    // Pobranie informacji o repozytorium
    const repoResponse = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}`
    );

    if (!repoResponse.ok) {
      throw new Error("Nie można odczytać repozytorium GitHub");
    }

    const repo = await repoResponse.json();
    const branch = repo.default_branch;

    // Pobranie zawartości katalogu images
    const response = await fetch(
      `https://api.github.com/repos/${GITHUB_REPO}/contents/images?ref=${branch}`
    );

    if (!response.ok) {
      throw new Error("Nie można odczytać katalogu images");
    }

    const files = await response.json();

    // Dozwolone formaty grafik
    const extensions = /\.(png|jpe?g|webp|gif)$/i;

    const images = files
      .filter(file =>
        file.type === "file" &&
        extensions.test(file.name)
      )
      .sort((a, b) =>
        a.name.localeCompare(b.name, undefined, {
          numeric: true,
          sensitivity: "base"
        })
      );

    gallery.innerHTML = "";

    if (images.length === 0) {
      gallery.innerHTML =
        '<p class="gallery-loading">Brak zrzutów ekranu.</p>';
      return;
    }

    images.forEach(file => {
      const figure = document.createElement("figure");
      figure.className = "gallery-item";

      const img = document.createElement("img");
      img.src = file.download_url;
      img.alt = "Serwis HVAC – " + file.name;
      img.loading = "lazy";
      img.decoding = "async";

      figure.appendChild(img);
      gallery.appendChild(figure);
    });

  } catch (error) {
    console.error("Błąd galerii:", error);

    gallery.innerHTML =
      '<p class="gallery-loading">' +
      'Nie udało się załadować zrzutów ekranu.' +
      '</p>';
  }
}

// Przewijanie galerii
function scrollGallery(direction) {
  const gallery = document.getElementById("screenshotGallery");
  const item = gallery.querySelector(".gallery-item");

  if (!item) return;

  const gap = parseFloat(
    getComputedStyle(gallery).columnGap
  ) || 0;

  const distance = item.offsetWidth + gap;

  gallery.scrollBy({
    left: direction * distance,
    behavior: "smooth"
  });
}

// Uruchomienie galerii
document.addEventListener("DOMContentLoaded", loadScreenshots);
