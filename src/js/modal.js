/**
 * Construye la URL de WhatsApp con mensaje prellenado.
 * @param {string} phone - Número con código de país (ej. "50212345678")
 * @param {string} message - Texto del mensaje
 * @returns {string}
 */
export function buildWhatsAppUrl(phone, message) {
	const cleanPhone = String(phone || "").replace(/\D/g, "");
	const encodedText = encodeURIComponent(message);
	return cleanPhone
		? `https://wa.me/${cleanPhone}?text=${encodedText}`
		: `https://wa.me/?text=${encodedText}`;
}

/**
 * Inicializa el modal de producto ampliado y el enlace general del footer.
 * @param {{ whatsapp?: string, nombre?: string }} contact
 */
export function initModal(contact = {}) {
	const modal = document.getElementById("product-modal");
	const modalCard = document.getElementById("modal-card");
	const closeBtn = document.getElementById("close-modal");

	const modalImage = document.getElementById("modal-image");
	const modalId = document.getElementById("modal-id");
	const modalBadge = document.getElementById("modal-badge");
	const modalBrand = document.getElementById("modal-brand");
	const modalModel = document.getElementById("modal-model");
	const modalDescription = document.getElementById("modal-description");
	const modalPrice = document.getElementById("modal-price");
	const modalWhatsappBtn = document.getElementById("modal-whatsapp-btn");
	const footerWhatsappLink = document.getElementById("footer-whatsapp-link");

	const contactName = contact.nombre || "Raul Y.";
	const contactPhone = contact.whatsapp || contact.telefono || "";

	// Configurar enlace general del pie de página
	if (footerWhatsappLink) {
		const generalMsg = `Hola ${contactName}, vengo del catálogo YoloVeo y me gustaría recibir información sobre los aros disponibles.`;
		footerWhatsappLink.href = buildWhatsAppUrl(contactPhone, generalMsg);
	}

	function closeModal() {
		if (!modal) return;
		modal.classList.add("hidden");
		modal.classList.remove("flex");
		document.body.classList.remove("overflow-hidden");
	}

	function openModal(aro) {
		if (!modal || !aro) return;

		modalImage.src = aro.imagen;
		modalImage.alt = `Aro #${aro.id} - ${aro.marca}${aro.modelo ? ` ${aro.modelo}` : ""}`;
		modalId.textContent = `Aro #${aro.id}`;
		modalBrand.textContent = aro.marca;

		if (aro.modelo) {
			modalModel.textContent = `Modelo: ${aro.modelo}`;
			modalModel.classList.remove("hidden");
		} else {
			modalModel.textContent = "";
			modalModel.classList.add("hidden");
		}

		modalDescription.textContent = aro.descripcion || "";
		modalPrice.textContent = `Q ${aro.precio}`;

		if (aro.esEspecial) {
			modalBadge.textContent = aro.etiqueta || "Edición Especial";
			modalBadge.classList.remove("hidden");
		} else {
			modalBadge.classList.add("hidden");
		}

		const itemMsg = `Hola ${contactName}, me interesa el Aro #${aro.id} (${aro.marca}${aro.modelo ? ` - ${aro.modelo}` : ""}) de Q ${aro.precio} que vi en el catálogo YoloVeo.`;
		modalWhatsappBtn.href = buildWhatsAppUrl(contactPhone, itemMsg);

		modal.classList.remove("hidden");
		modal.classList.add("flex");
		document.body.classList.add("overflow-hidden");
		closeBtn?.focus();
	}

	// Cerrar con botón X, clic fuera de la tarjeta o tecla Escape
	closeBtn?.addEventListener("click", closeModal);

	modal?.addEventListener("click", (event) => {
		if (modalCard && !modalCard.contains(event.target)) {
			closeModal();
		}
	});

	document.addEventListener("keydown", (event) => {
		if (
			event.key === "Escape" &&
			modal &&
			!modal.classList.contains("hidden")
		) {
			closeModal();
		}
	});

	return { openModal, closeModal, contactName, contactPhone };
}
