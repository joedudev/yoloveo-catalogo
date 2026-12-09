/**
 * Normaliza texto eliminando tildes y convirtiendo a minúsculas para búsqueda tolerante.
 * @param {string} text
 * @returns {string}
 */
function normalizeText(text) {
	return String(text || "")
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();
}

/**
 * Inicializa el buscador en tiempo real y los botones de filtro por categoría.
 * @param {Array<Object>} items - Lista normalizada de aros
 * @param {(filteredItems: Array<Object>) => void} onFilterChange - Callback de renderizado
 */
export function initFilters(items, onFilterChange) {
	const searchInput = document.getElementById("search-input");
	const clearSearchBtn = document.getElementById("clear-search");
	const filterButtons = document.querySelectorAll(".filter-btn");
	const resetFiltersBtn = document.getElementById("reset-filters-btn");
	const resultsCount = document.getElementById("results-count");

	let activeCategory = "all";
	let searchQuery = "";

	const ACTIVE_CLASSES = ["active", "border-walnut", "bg-walnut", "text-linen"];
	const INACTIVE_CLASSES = [
		"border-walnut/20",
		"bg-cream/60",
		"text-walnut",
		"hover:border-oak",
		"hover:text-oak",
	];

	function updateButtonStyles() {
		filterButtons.forEach((btn) => {
			const isSelected = btn.dataset.filter === activeCategory;
			btn.setAttribute("aria-pressed", String(isSelected));

			if (isSelected) {
				btn.classList.remove(...INACTIVE_CLASSES);
				btn.classList.add(...ACTIVE_CLASSES);
			} else {
				btn.classList.remove(...ACTIVE_CLASSES);
				btn.classList.add(...INACTIVE_CLASSES);
			}
		});
	}

	function applyFilters() {
		const query = normalizeText(searchQuery).replace(/^#/, "");

		const filtered = items.filter((aro) => {
			const matchesCategory =
				activeCategory === "all" ||
				(activeCategory === "especial" && aro.esEspecial) ||
				(activeCategory === "regular" && !aro.esEspecial);

			if (!matchesCategory) return false;
			if (!query) return true;

			const searchable = normalizeText(
				`${aro.id} ${aro.marca} ${aro.modelo} ${aro.descripcion} ${aro.etiqueta}`,
			);
			return searchable.includes(query);
		});

		if (clearSearchBtn) {
			clearSearchBtn.classList.toggle("hidden", searchQuery.length === 0);
		}

		if (resultsCount) {
			resultsCount.textContent =
				filtered.length === items.length
					? `${items.length} modelos disponibles`
					: `Mostrando ${filtered.length} de ${items.length}`;
		}

		onFilterChange(filtered);
	}

	searchInput?.addEventListener("input", (event) => {
		searchQuery = event.target.value;
		applyFilters();
	});

	clearSearchBtn?.addEventListener("click", () => {
		searchQuery = "";
		if (searchInput) {
			searchInput.value = "";
			searchInput.focus();
		}
		applyFilters();
	});

	filterButtons.forEach((btn) => {
		btn.addEventListener("click", () => {
			activeCategory = btn.dataset.filter || "all";
			updateButtonStyles();
			applyFilters();
		});
	});

	resetFiltersBtn?.addEventListener("click", () => {
		activeCategory = "all";
		searchQuery = "";
		if (searchInput) searchInput.value = "";
		updateButtonStyles();
		applyFilters();
	});

	// Render inicial con todos los productos
	updateButtonStyles();
	applyFilters();
}
