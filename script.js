document.addEventListener("DOMContentLoaded", () => {
    const searchInput = document.getElementById("menu-search");
    const menuGrid = document.getElementById("menu-sections");
    const shareWhatsappBtn = document.getElementById("share-whatsapp");
  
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
        const menuUrl = window.location.href;
        const message = `Mira el menú de ALTO ROOFTOP: ${menuUrl}`;
        const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      });
    }
  });