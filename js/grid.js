document.addEventListener("DOMContentLoaded", () => {

    const sheetURL = G_SHEET_URL;
    const container = document.getElementById("palette-grid");

    if (!container) return;

    // ========================================
    // DEVICE DETECTION
    // ========================================

    const desktop = window.matchMedia(
        "(min-width: 768px) and (hover: hover) and (pointer: fine)"
    );


    // ========================================
    // CREATE PORTRAIT PREVIEW
    // ========================================

    const preview = document.createElement("img");

    preview.id = "portrait-preview";
    preview.alt = "";
    preview.style.display = "none";

    document.body.appendChild(preview);


    // ========================================
    // CREATE MOBILE BACKDROP
    // ========================================

    const backdrop = document.createElement("div");

    backdrop.style.cssText = `
        display: none;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.65);
        z-index: 9998;
    `;

    document.body.appendChild(backdrop);


    // ========================================
    // HIDE PORTRAIT
    // ========================================

    function hidePreview() {

        preview.style.display = "none";
        backdrop.style.display = "none";

        // Reset mobile-specific styling

        preview.style.removeProperty("transform");
        preview.style.removeProperty("width");
        preview.style.removeProperty("height");
        preview.style.removeProperty("max-width");
        preview.style.removeProperty("max-height");
        preview.style.removeProperty("object-fit");
        preview.style.removeProperty("z-index");
        preview.style.removeProperty("pointer-events");

    }


    // ========================================
    // MOBILE PORTRAIT PREVIEW
    // ========================================

    function showMobile(palette) {

        if (!palette.dataset.portrait) return;

        preview.src = palette.dataset.portrait;

        backdrop.style.display = "block";

        Object.assign(preview.style, {

            display: "block",
            position: "fixed",

            left: "50%",
            top: "50%",

            transform: "translate(-50%, -50%)",

            width: "auto",
            height: "auto",

            maxWidth: "90vw",
            maxHeight: "85vh",

            objectFit: "contain",

            zIndex: "9999",

            pointerEvents: "none"

        });

    }


    // ========================================
    // CLOSE PREVIEW EVENTS
    // ========================================

    // Tap anywhere on mobile

    backdrop.addEventListener("click", hidePreview);


    // Reset when device orientation or mode changes

    desktop.addEventListener("change", hidePreview);


    // Close using Escape

    document.addEventListener("keydown", e => {

        if (e.key === "Escape") {

            hidePreview();

        }

    });


    // Hide broken portraits

    preview.addEventListener("error", hidePreview);


    // ========================================
    // LOAD GOOGLE SHEET
    // ========================================

    Papa.parse(sheetURL, {

        download: true,
        header: true,
        skipEmptyLines: true,

        transformHeader: header =>
            header.trim().toLowerCase(),

        complete: function(results) {

            const data = results.data;

            container.innerHTML = data

                .filter(row =>
                    row.year &&
                    row.palette_web?.trim() &&
                    row.artist
                )

                .map(row => `

                    <div class="flex flex-col font-mono text-neutral-400">

                        <p class="paint_year text-xxxs font-mono text-neutral-400">
                            ${row.year}
                        </p>

                        <p class="paint_year text-xxxs">
                            ${row.artist}
                        </p>

                        <img
                            class="paint_palette mt-2"
                            src="${row.palette_web.trim()}"
                            data-portrait="${row.img_web?.trim() || ''}"
                            alt="${row.year} colour palette"
                            loading="lazy"
                        >

                    </div>

                `).join("");


            // ========================================
            // PALETTE INTERACTIONS
            // ========================================

            container.querySelectorAll(".paint_palette")
                .forEach(palette => {


                    // ====================================
                    // DESKTOP — HOVER
                    // ====================================

                    palette.addEventListener("pointerenter", e => {

                        if (
                            !desktop.matches ||
                            e.pointerType !== "mouse" ||
                            !palette.dataset.portrait
                        ) return;

                        preview.src = palette.dataset.portrait;

                        preview.style.display = "block";

                        movePreview(e);

                    });


                    // ====================================
                    // DESKTOP — FOLLOW CURSOR
                    // ====================================

                    palette.addEventListener("pointermove", e => {

                        if (
                            desktop.matches &&
                            e.pointerType === "mouse" &&
                            backdrop.style.display === "none"
                        ) {

                            movePreview(e);

                        }

                    });


                    // ====================================
                    // DESKTOP — MOUSE LEAVE
                    // ====================================

                    palette.addEventListener("pointerleave", e => {

                        if (
                            desktop.matches &&
                            e.pointerType === "mouse"
                        ) {

                            hidePreview();

                        }

                    });


                    // ====================================
                    // MOBILE — TAP
                    // ====================================

                    palette.addEventListener("click", e => {

                        if (
                            desktop.matches &&
                            e.pointerType !== "touch" &&
                            e.pointerType !== "pen"
                        ) return;

                        showMobile(palette);

                    });

                });

        },

        error: function(error) {

            console.error(
                "Error loading Google Sheet:",
                error
            );

        }

    });


    // ========================================
    // DESKTOP — PORTRAIT FOLLOWS CURSOR
    // ========================================

    function movePreview(e) {

        const offset = 20;

        const width = preview.offsetWidth;
        const height = preview.offsetHeight;

        let x = e.clientX + offset;
        let y = e.clientY + offset;


        // Prevent right-edge overflow

        if (x + width > window.innerWidth - offset) {

            x = e.clientX - width - offset;

        }


        // Prevent bottom-edge overflow

        if (y + height > window.innerHeight - offset) {

            y = e.clientY - height - offset;

        }

        preview.style.left = `${Math.max(0, x)}px`;
        preview.style.top = `${Math.max(0, y)}px`;

    }


    // ========================================
    // BROWSER VISIBILITY
    // ========================================

    document.documentElement.addEventListener("mouseleave", () => {

        if (
            desktop.matches &&
            backdrop.style.display === "none"
        ) {

            hidePreview();

        }

    });


    window.addEventListener("blur", () => {

        hidePreview();

    });

});
