document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("menu-search");
  const clearSearchBtn = document.getElementById("clear-search");
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const searchStatus = document.getElementById("search-status");
  const menuGrid = document.getElementById("menu-sections");
  const shareWhatsappBtn = document.getElementById("share-whatsapp");
  const copyButtons = Array.from(document.querySelectorAll(".copy-btn"));

  /* --- 1. Buscador del menú con filtros rápidos y resaltado --- */
  if (searchInput && menuGrid) {
    const categories = Array.from(menuGrid.querySelectorAll(".menu-category"));

    const highlightTargets = menuGrid.querySelectorAll(
      ".category-title, .menu-item:not(.item-list--priced .menu-item), .item-name, .category-price, .item-price, .category-note"
    );

    highlightTargets.forEach((el) => {
      if (!el.dataset.originalHtml) {
        el.dataset.originalHtml = el.innerHTML;
      }
    });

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

    const escapeRegExp = (str) =>
      str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const highlightElement = (el, normalizedQuery) => {
      el.innerHTML = el.dataset.originalHtml;
      if (!normalizedQuery) return;

      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      let node;
      while ((node = walker.nextNode())) {
        if (node.nodeValue && node.nodeValue.trim()) {
          textNodes.push(node);
        }
      }

      const pattern = new RegExp(escapeRegExp(normalizedQuery), "gi");

      textNodes.forEach((textNode) => {
        const originalText = textNode.nodeValue;
        const normalizedNodeText = normalizeText(originalText);
        if (!normalizedNodeText.includes(normalizedQuery)) return;

        // Resaltado directo cuando coincide sin acentos; si difiere por acento, mantiene texto limpio
        if (!pattern.test(originalText)) return;
        pattern.lastIndex = 0;

        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match;

        while ((match = pattern.exec(originalText)) !== null) {
          if (match.index > lastIndex) {
            fragment.appendChild(
              document.createTextNode(originalText.slice(lastIndex, match.index))
            );
          }
          const mark = document.createElement("mark");
          mark.className = "search-match";
          mark.textContent = match[0];
          fragment.appendChild(mark);
          lastIndex = pattern.lastIndex;
        }

        if (lastIndex < originalText.length) {
          fragment.appendChild(
            document.createTextNode(originalText.slice(lastIndex))
          );
        }

        textNode.parentNode.replaceChild(fragment, textNode);
      });
    };

    const syncChips = (normalizedQuery) => {
      filterChips.forEach((chip) => {
        const chipFilter = normalizeText(chip.dataset.filter || "");
        const isActive =
          (!normalizedQuery && !chipFilter) ||
          (Boolean(normalizedQuery) && chipFilter === normalizedQuery);
        chip.classList.toggle("is-active", isActive);
      });
    };

    const filterMenu = () => {
      const rawQuery = searchInput.value;
      const query = normalizeText(rawQuery);
      let visibleCategories = 0;
      let visibleItems = 0;

      if (clearSearchBtn) {
        clearSearchBtn.hidden = rawQuery.length === 0;
      }

      syncChips(query);

      categories.forEach((category) => {
        const categoryTitleEl = category.querySelector(".category-title");
        const categoryNoteEl = category.querySelector(".category-note");
        const categoryTitle = normalizeText(categoryTitleEl?.textContent || "");
        const categoryNote = normalizeText(categoryNoteEl?.textContent || "");
        const categoryPrice = normalizeText(
          category.querySelector(".category-price")?.textContent || ""
        );
        const items = Array.from(category.querySelectorAll(".menu-item"));

        category.querySelectorAll(".category-title, .menu-item, .category-note").forEach((el) => {
          if (el.dataset.originalHtml) {
            el.innerHTML = el.dataset.originalHtml;
          }
        });

        if (!query) {
          category.hidden = false;
          items.forEach((item) => {
            item.hidden = false;
            visibleItems += 1;
          });
          visibleCategories += 1;
          return;
        }

        const categoryMatches =
          categoryTitle.includes(query) ||
          categoryNote.includes(query) ||
          categoryPrice.includes(query);

        let matchingItemsCount = 0;

        items.forEach((item) => {
          const itemText = normalizeText(item.textContent || "");
          const isMatch = categoryMatches || itemText.includes(query);
          item.hidden = !isMatch;
          if (isMatch) {
            matchingItemsCount += 1;
            visibleItems += 1;
            item
              .querySelectorAll(".item-name, .item-price")
              .forEach((sub) => highlightElement(sub, query));
            if (!item.querySelector(".item-name")) {
              highlightElement(item, query);
            }
          }
        });

        const showCategory = categoryMatches || matchingItemsCount > 0;
        category.hidden = !showCategory;

        if (showCategory) {
          visibleCategories += 1;
          if (categoryTitleEl && categoryTitle.includes(query)) {
            highlightElement(categoryTitleEl, query);
          }
          if (categoryNoteEl && categoryNote.includes(query)) {
            highlightElement(categoryNoteEl, query);
          }
        }
      });

      if (searchStatus) {
        if (!query) {
          searchStatus.textContent = "";
          searchStatus.hidden = true;
        } else if (visibleCategories === 0) {
          searchStatus.textContent = `0 resultados para "${rawQuery.trim()}"`;
          searchStatus.hidden = false;
        } else {
          searchStatus.textContent = `${visibleItems} ${
            visibleItems === 1 ? "opción" : "opciones"
          } en ${visibleCategories} ${
            visibleCategories === 1 ? "categoría" : "categorías"
          }`;
          searchStatus.hidden = false;
        }
      }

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

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener("click", () => {
        searchInput.value = "";
        filterMenu();
        searchInput.focus();
      });
    }

    filterChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        searchInput.value = chip.dataset.filter || "";
        filterMenu();
      });
    });

    filterMenu();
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