document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("menu-search");
  const menuGrid = document.getElementById("menu-sections");
  const shareWhatsappBtn = document.getElementById("share-whatsapp");
  const copyButtons = Array.from(document.querySelectorAll(".copy-btn"));

  /* --- 1. Buscador del menú --- */
  if (searchInput && menuGrid) {
    const categories = Array.from(menuGrid.querySelectorAll(".menu-category"));

    let emptyState = document.getElementById("search-empty-state");
    if (!emptyState) {
      emptyState = document.createElement("p");
      emptyState.id = "search-empty-state";
      emptyState.className = "empty-state";
      emptyState.hidden = true;
      menuGrid.insertAdjacentElement("afterend", emptyState);
    }

    const normalizeText = (text) =>
      text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

    const filterMenu = () => {
      const rawQuery = searchInput.value;
      const query = normalizeText(rawQuery);
      let visibleCategories = 0;

      categories.forEach((category) => {
        const categoryTitle = normalizeText(
          category.querySelector(".category-title")?.textContent || ""
        );
        const categoryNote = normalizeText(
          category.querySelector(".category-note")?.textContent || ""
        );
        const items = Array.from(category.querySelectorAll(".menu-item"));

        if (!query) {
          category.hidden = false;
          items.forEach((item) => {
            item.hidden = false;
          });
          visibleCategories += 1;
          return;
        }

        const categoryMatches =
          categoryTitle.includes(query) || categoryNote.includes(query);

        let matchingItemsCount = 0;

        items.forEach((item) => {
          const itemText = normalizeText(item.textContent || "");
          const isMatch = categoryMatches || itemText.includes(query);
          item.hidden = !isMatch;
          if (isMatch) {
            matchingItemsCount += 1;
          }
        });

        const showCategory = categoryMatches || matchingItemsCount > 0;
        category.hidden = !showCategory;

        if (showCategory) {
          visibleCategories += 1;
        }
      });

      if (query && visibleCategories === 0) {
        emptyState.textContent = `No encontramos resultados para "${rawQuery.trim()}".`;
        emptyState.hidden = false;
      } else {
        emptyState.textContent = "";
        emptyState.hidden = true;
      }
    };

    searchInput.addEventListener("input", filterMenu);
    searchInput.addEventListener("search", filterMenu);
  }

  /* --- 2. Compartir por WhatsApp --- */
  if (shareWhatsappBtn) {
    shareWhatsappBtn.addEventListener("click", () => {
      const pageUrl = window.location.href;
      const isPaymentPage = window.location.pathname.includes("metodos-pago");
      const message = isPaymentPage
        ? `Métodos de pago de ALTO ROOFTOP: ${pageUrl}`
        : `Mira el menú de ALTO ROOFTOP: ${pageUrl}`;
      const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  /* --- 3. Copiar datos de pago --- */
  const copyToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const tempInput = document.createElement("textarea");
    tempInput.value = text;
    tempInput.setAttribute("readonly", "");
    tempInput.style.position = "fixed";
    tempInput.style.opacity = "0";
    document.body.appendChild(tempInput);
    tempInput.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(tempInput);
    return copied;
  };

  copyButtons.forEach((button) => {
    const defaultLabel = button.textContent.trim() || "Copiar";
    let resetTimer = null;

    button.addEventListener("click", async () => {
      const valueToCopy = button.getAttribute("data-copy");
      if (!valueToCopy) return;

      try {
        const ok = await copyToClipboard(valueToCopy);
        if (!ok) return;

        button.textContent = "Copiado";
        button.classList.add("is-copied");

        if (resetTimer) {
          clearTimeout(resetTimer);
        }
        resetTimer = setTimeout(() => {
          button.textContent = defaultLabel;
          button.classList.remove("is-copied");
        }, 1800);
      } catch (err) {
        console.error("No se pudo copiar al portapapeles:", err);
      }
    });
  });
});