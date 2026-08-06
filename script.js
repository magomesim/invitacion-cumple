// ======================================
// ELEMENTOS
// ======================================

const home = document.getElementById("home");
const invitation = document.getElementById("invitation");
const overlay = document.getElementById("overlay");

const seal = document.getElementById("seal");
const envelope = document.getElementById("envelope");

const closeBtn = document.getElementById("close");

const music = document.getElementById("music");

const confirmBtn = document.getElementById("confirm");
const status = document.getElementById("status");

const nameInput = document.getElementById("name");

const clienteSupabase = window.supabase.createClient(
    "https://ruiedbubueopshjfnhyv.supabase.co",
    "sb_publishable_tK3IDAEPOt7hKv-zaxWSkg_1Kwyd-GV"
);
console.log("Supabase conectado", clienteSupabase);
console.log("Versión Supabase:", window.supabase);
console.log("Functions:", clienteSupabase.functions);

// ======================================
// ABRIR INVITACIÓN
// ======================================

seal.addEventListener("click", () => {

    // Música
    music.play().catch(() => {});

    // Oscurecer fondo
    overlay.classList.add("active");

    // Animación del sobre
    envelope.style.transform = "scale(0.92)";
    envelope.style.opacity = "0";

    // Ocultar portada
    setTimeout(() => {

        home.classList.add("hide");

    }, 250);

    // Mostrar invitación
    setTimeout(() => {

        invitation.classList.add("show");

    }, 500);

});

// ======================================
// CERRAR
// ======================================

closeBtn.addEventListener("click", () => {

    invitation.classList.remove("show");

    overlay.classList.remove("active");

    music.pause();
    music.currentTime = 0;

    setTimeout(() => {

        home.classList.remove("hide");

        envelope.style.opacity = "1";
        envelope.style.transform = "scale(1)";

    }, 350);

});

// ======================================
// CONFIRMAR ASISTENCIA
// ======================================

confirmBtn.addEventListener("click", async () => {

    const nombre = nameInput.value.trim();

    const asistencia = document.querySelector(
        'input[name="attendance"]:checked'
    );

    status.style.color = "#b22222";

    if (nombre === "") {

        status.textContent = "Introduce tu nombre.";
        return;

    }

    if (!asistencia) {

        status.textContent = "Selecciona si asistirás.";
        return;

    }

    confirmBtn.disabled = true;
    confirmBtn.style.opacity = ".7";

    const { error } = await clienteSupabase
        .from("invitados")
        .upsert(
            {
                nombre: nombre,
                asistencia: asistencia.value
            },
            {
                onConflict: "nombre"
            }
        );

    if (error) {

        console.error(error);
        alert(JSON.stringify(error, null, 2));

        status.style.color = "#b22222";
        status.textContent = "Ha ocurrido un error al guardar tu respuesta.";

        confirmBtn.disabled = false;
        confirmBtn.style.opacity = "1";

        return;

    }

    try {

        const { error: telegramError } =
            await clienteSupabase.functions.invoke("telegram-notify", {
                body: {
                    nombre: nombre,
                    asistencia: asistencia.value
                }
            });

        if (telegramError) {
            console.warn("Telegram:", telegramError);
        }

    } catch (e) {

        console.warn("No se pudo contactar con Telegram:", e);

    }
    status.style.color = "#4f6d45";

    status.innerHTML = `
        Muchas gracias, <strong>${nombre}</strong>.<br>
        Tu respuesta ha sido registrada.
    `;

});

// ======================================
// ENTER PARA ENVIAR
// ======================================

nameInput.addEventListener("keydown", (e) => {

    if (e.key === "Enter") {

        confirmBtn.click();

    }

});

// ======================================
// REINICIAR AL CERRAR
// ======================================

closeBtn.addEventListener("click", () => {

    status.textContent = "";

    confirmBtn.disabled = false;
    confirmBtn.style.opacity = "1";

    nameInput.value = "";

    const checked = document.querySelector(
        'input[name="attendance"]:checked'
    );

    if (checked) {

        checked.checked = false;

    }

});