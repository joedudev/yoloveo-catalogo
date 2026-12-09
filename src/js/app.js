import { initModal, buildWhatsAppUrl } from "./modal.js";
import { initFilters } from "./filters.js";

/**
 * Escapa caracteres HTML para evitar inyecciones al interpolar strings del JSON.
 * @param {string} value
 * @returns {string}
 */
function escapeHTML(value) {
	return String(value ?? "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

/**
 * Asegura que las rutas de imagen funcionen desde la carpeta public/ de Vite.
 * @param {string} path
 * @returns {string}
 */
function normalizeImagePath(path) {
	const clean = String(path || "")
		.replace(/^\/?public\//, "/")
		.replace(/^\/+/, "");
	return clean ? `/${clean}` : "";
}

/**
 * Normaliza la estructura del JSON para tolerar variaciones de claves.
 * @param {Object|Array} rawData
 */
function normalizeCatalogData(rawData) {
	const contact =
		!Array.isArray(rawData) && rawData?.contacto ? rawData.contacto : {};
	const rawList = Array.isArray(rawData)
		? rawData
		: rawData?.productos || rawData?.aros || rawData?.catalogo || [];

	const items = rawList.map((item, index) => {
		const id = String(item.id ?? item.numero ?? index + 1).padStart(2, "0");
		const price = Number(item.precio) || 525;
		const isSpecial = Boolean(
			item.edicionEspecial ?? item.esEspecial ?? price > 525,
		);

		return {
			id,
			marca: item.marca || "Modelo Óptico",
			modelo: item.modelo || "",
			descripcion: item.descripcion || "",
			precio: price,
			esEspecial: isSpecial,
			etiqueta: item.etiqueta || (isSpecial ? "Edición Especial" : ""),
			imagen: normalizeImagePath(item.imagen),
		};
	});

	return { contact, items };
}

/**
 * Genera el HTML de una tarjeta de aro con estética editorial madera/crema.
 */
function createCardHTML(aro, contactName, contactPhone) {
	const msg = `Hola ${contactName}, me interesa el Aro #${aro.id} (${aro.marca}${aro.modelo ? ` - ${aro.modelo}` : ""}) de Q ${aro.precio} que vi en el catálogo YoloVeo.`;
	const whatsappUrl = buildWhatsAppUrl(contactPhone, msg);

	const cardBorder = aro.esEspecial
		? "border-oak/50 ring-1 ring-oak/20"
		: "border-walnut/10";

	const specialBadge = aro.esEspecial
		? `<span class="rounded-full border border-oak/40 bg-oak/15 px-2.5 py-0.5 text-[11px] font-medium text-walnut">
        ${escapeHTML(aro.etiqueta || "Edición Especial")}
       </span>`
		: "";

	const modelMarkup = aro.modelo
		? `<p class="mt-0.5 text-xs font-medium text-taupe">Mod. ${escapeHTML(aro.modelo)}</p>`
		: "";

	return `
    <article
      data-aro-id="${escapeHTML(aro.id)}"
      role="button"
      tabindex="0"
      aria-label="Ver detalles del Aro #${escapeHTML(aro.id)} ${escapeHTML(aro.marca)}"
      class="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border ${cardBorder} bg-cream/60 shadow-xs transition duration-300 hover:-translate-y-1 hover:border-oak/60 hover:bg-cream hover:shadow-md focus:ring-2 focus:ring-oak/40 focus:outline-none"
    >
      <!-- Contenedor de fotografía -->
      <<div class="relative flex aspect-[4/3] items-center justify-center overflow-hidden border-b border-walnut/10 bg-linen/60 p-3.5">
        <span class="absolute top-3 left-3 rounded-full bg-linen/95 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-walnut border border-walnut/10">
          #${escapeHTML(aro.id)}
        </span>
        ${
					aro.esEspecial
						? `<span class="absolute top-3 right-3 rounded-full bg-oak px-2.5 py-1 text-[10px] font-semibold tracking-wide text-linen uppercase shadow-xs">
                ${escapeHTML(aro.etiqueta || "Especial")}
               </span>`
						: ""
				}
        <img
          src="${escapeHTML(aro.imagen)}"
          alt="Aro #${escapeHTML(aro.id)} ${escapeHTML(aro.marca)}"
          loading="lazy"
          decoding="async"
          class="h-full w-full rounded-xl bg-white object-contain p-2 shadow-xs transition duration-500 group-hover:scale-105"
        />
        <span class="pointer-events-none absolute right-3 bottom-2.5 rounded-full bg-walnut/85 px-2.5 py-1 text-[11px] font-medium text-linen opacity-0 transition duration-200 group-hover:opacity-100">
          Ampliar foto
        </span>
      </div>

      <!-- Cuerpo informativo -->
      <div class="flex flex-1 flex-col justify-between p-5">
        <div>
          <div class="flex items-start justify-between gap-2">
            <h2 class="font-serif text-xl font-semibold tracking-tight text-walnut">
              ${escapeHTML(aro.marca)}
            </h2>
            ${specialBadge}
          </div>
          ${modelMarkup}
          <p class="mt-2.5 line-clamp-2 text-xs leading-relaxed text-taupe sm:text-sm">
            ${escapeHTML(aro.descripcion)}
          </p>
        </div>

        <!-- Precio y CTA directo -->
        <div class="mt-5 flex items-center justify-between gap-3 border-t border-walnut/10 pt-4">
          <div>
            <span class="block text-[10px] tracking-wider text-taupe uppercase">Precio</span>
            <span class="font-serif text-xl font-semibold text-walnut">Q ${escapeHTML(aro.precio)}</span>
          </div>

          <a
            href="${escapeHTML(whatsappUrl)}"
            target="_blank"
            rel="noopener noreferrer"
            data-card-whatsapp="true"
            class="inline-flex items-center justify-center rounded-full bg-walnut px-4 py-2 text-xs font-medium text-linen transition hover:bg-oak"
          >
            Consultar
          </a>
        </div>
      </div>
    </article>
  `;
}

async function initCatalogApp() {
	const grid = document.getElementById("catalog-grid");
	const emptyState = document.getElementById("empty-state");
	const resultsCount = document.getElementById("results-count");

	if (!grid) return;

	try {
		const response = await fetch("/data/catalogo.json");
		if (!response.ok) {
			throw new Error(`HTTP ${response.status} al cargar catalogo.json`);
		}

		const rawData = await response.json();
		const { contact, items } = normalizeCatalogData(rawData);

		const { openModal, contactName, contactPhone } = initModal(contact);
		const itemsById = new Map(items.map((item) => [item.id, item]));

		function renderCards(filteredItems) {
			if (filteredItems.length === 0) {
				grid.innerHTML = "";
				grid.classList.add("hidden");
				emptyState?.classList.remove("hidden");
				return;
			}

			emptyState?.classList.add("hidden");
			grid.classList.remove("hidden");
			grid.innerHTML = filteredItems
				.map((aro) => createCardHTML(aro, contactName, contactPhone))
				.join("");
		}

		// Delegación de eventos para abrir el modal al hacer clic o presionar Enter
		grid.addEventListener("click", (event) => {
			if (event.target.closest("[data-card-whatsapp]")) return;
			const card = event.target.closest("[data-aro-id]");
			if (!card) return;

			const aro = itemsById.get(card.dataset.aroId);
			if (aro) openModal(aro);
		});

		grid.addEventListener("keydown", (event) => {
			if (event.key !== "Enter" && event.key !== " ") return;
			if (event.target.closest("[data-card-whatsapp]")) return;

			const card = event.target.closest("[data-aro-id]");
			if (!card) return;

			event.preventDefault();
			const aro = itemsById.get(card.dataset.aroId);
			if (aro) openModal(aro);
		});

		initFilters(items, renderCards);
	} catch (error) {
		console.error("Error inicializando el catálogo YoloVeo:", error);
		if (resultsCount) {
			resultsCount.textContent = "No se pudo cargar el catálogo";
		}
		grid.innerHTML = `
      <div class="col-span-full rounded-2xl border border-oak/30 bg-cream/80 p-8 text-center">
        <p class="font-serif text-xl font-semibold text-walnut">No pudimos cargar los aros en este momento</p>
        <p class="mt-2 text-sm text-taupe">Por favor recarga la página o intenta nuevamente en unos segundos.</p>
      </div>
    `;
	}
}

document.addEventListener("DOMContentLoaded", initCatalogApp);
