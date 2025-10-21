document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");
  console.log("TOKEN EN LOCALSTORAGE:", token);

  if (!token) {
    alert("Debe iniciar sesión");
    window.location.href = "login.html";
    return;
  }

  try {
    // 🔹 Traer perfil del cliente
    const resPerfil = await fetch("http://localhost:3000/api/clientes/perfil", {
      headers: { "Authorization": "Bearer " + token }
    });
    const perfil = await resPerfil.json();
    console.log("RESPUESTA PERFIL:", perfil);

    if (resPerfil.ok) {
      const nombreCompleto = perfil.primer_nombre + " " + perfil.primer_apellido;

      // Llenar perfil
      document.getElementById("nombreCliente").textContent = nombreCompleto;
      document.getElementById("nombreHero").textContent = perfil.primer_nombre;
      document.getElementById("identificacionCliente").textContent = perfil.tipo_identificacion + " " + perfil.numero_identificacion;
      document.getElementById("direccionCliente").textContent = perfil.direccion || "No registrada";
      document.getElementById("telefonoCliente").textContent = perfil.telefono || "No registrado";
      document.getElementById("emailCliente").textContent = perfil.email;

      // Estado KYC
      const kyc = document.getElementById("kycCliente");
      if (perfil.kyc_verified) {
        kyc.textContent = "✓ Verificado";
        kyc.classList.add("bg-success");
      } else {
        kyc.textContent = "⏳ Pendiente";
        kyc.classList.add("bg-warning", "text-dark");
      }
    } else {
      console.error("Error al obtener perfil:", perfil);
      alert("No se pudo cargar el perfil del cliente");
    }

    // 🔹 Traer información de cuenta
    const resCuenta = await fetch("http://localhost:3000/api/cuentas/mis-cuentas", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (resCuenta.ok) {
      const cuenta = await resCuenta.json();
      console.log("RESPUESTA CUENTA:", cuenta);

      // Si la respuesta es un array, tomar la primera cuenta
      const cuentaData = Array.isArray(cuenta) ? cuenta[0] : cuenta;

      if (cuentaData) {
        const idCuenta = cuentaData.id_cuenta || cuentaData.id;
        console.log("ID CUENTA GUARDADO:", idCuenta);

        if (idCuenta) {
          document.getElementById("idCuentaOrigen").value = idCuenta;
        } else {
          console.error("No se encontró ID de cuenta en:", cuentaData);
        }

        document.getElementById("numeroCuenta").textContent = cuentaData.numero_cuenta || "N/A";
        document.getElementById("tipoCuenta").textContent = cuentaData.tipo_cuenta || "N/A";
        document.getElementById("fechaApertura").textContent = cuentaData.fecha_apertura
          ? new Date(cuentaData.fecha_apertura).toLocaleDateString("es-CO")
          : "N/A";
        document.getElementById("saldo").textContent = "$" + (cuentaData.saldo || 0).toLocaleString("es-CO");
        document.getElementById("saldoMinimo").textContent = "$" + (cuentaData.saldo_minimo || 0).toLocaleString("es-CO");
        document.getElementById("cuota_manejo").textContent = "$" + (cuentaData.cuota_manejo || 0).toLocaleString("es-CO");

        const estadoEl = document.getElementById("estado");
        const estadoCuentaEl = document.getElementById("estadoCuenta");
        const estadoTexto = cuentaData.estado || "ACTIVA";

        estadoEl.textContent = estadoTexto;
        estadoCuentaEl.textContent = estadoTexto;

        if (estadoTexto === "ACTIVA") {
          estadoEl.classList.add("text-success");
          estadoCuentaEl.classList.remove("bg-warning");
          estadoCuentaEl.classList.add("bg-success");
        } else {
          estadoEl.classList.add("text-warning");
          estadoCuentaEl.classList.remove("bg-success");
          estadoCuentaEl.classList.add("bg-warning");
        }
      }
    } else {
      console.error("Error al obtener cuenta");
      document.getElementById("numeroCuenta").textContent = "No disponible";
    }

    // 🔹 Traer transacciones
    const resTrans = await fetch("http://localhost:3000/api/transacciones/mis-transacciones", {
      headers: { "Authorization": "Bearer " + token }
    });

    if (resTrans.ok) {
      const transacciones = await resTrans.json();
      console.log("TRANSACCIONES:", transacciones);

      const tbody = document.getElementById("tablaTransacciones");
      tbody.innerHTML = "";

      if (!transacciones || transacciones.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="8" class="text-center py-5">
              <i class="bi bi-inbox fs-1 text-muted"></i>
              <p class="text-muted mt-2">No hay transacciones registradas</p>
            </td>
          </tr>
        `;
      } else {
        transacciones.forEach((t, i) => {
          const estadoBadge = t.estado === 'COMPLETED'
            ? 'bg-success'
            : t.estado === 'PENDING'
              ? 'bg-warning text-dark'
              : 'bg-danger';

          tbody.innerHTML += `
            <tr>
              <td class="px-4">${i + 1}</td>
              <td><i class="bi bi-arrow-${t.tipo_transaccion === 'DEPOSITO' ? 'down' : 'up'}-circle me-1"></i>${t.tipo_transaccion}</td>
              <td class="fw-bold">$${(t.monto || 0).toLocaleString("es-CO")}</td>
              <td>${t.moneda || "COP"}</td>
              <td>${t.fecha ? new Date(t.fecha).toLocaleString("es-CO", {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }) : "N/A"}</td>
              <td>${t.medio || "N/A"}</td>
              <td><code>${t.referencia || "N/A"}</code></td>
              <td><span class="badge ${estadoBadge}">${t.estado || "N/A"}</span></td>
            </tr>
          `;
        });
      }
    } else {
      console.error("Error al obtener transacciones");
      document.getElementById("tablaTransacciones").innerHTML = `
        <tr>
          <td colspan="8" class="text-center py-4 text-danger">
            <i class="bi bi-exclamation-triangle me-2"></i>Error al cargar transacciones
          </td>
        </tr>
      `;
    }

  } catch (error) {
    console.error("Error general:", error);
    alert("Error de conexión con el servidor. Verifica que el backend esté corriendo en http://localhost:3000");
  }
});

// =====================================================
// 🔹 BLOQUE DE MANEJO DE FORMULARIO DE TRANSACCIONES
// =====================================================
const formTransaccion = document.getElementById("formTransaccion");
const tipoTransaccionBtns = document.querySelectorAll('input[name="tipoTransaccion"]');
const campoDestino = document.getElementById("campoDestino");
const cuentaDestinoInput = document.getElementById("cuentaDestino");

// 🔹 NUEVO BLOQUE: Campo de servicio
const campoServicio = document.getElementById("campoServicio");
const tipoServicioSelect = document.getElementById("tipoServicio");

// 🔹 Controlar visibilidad de campos según tipo seleccionado
tipoTransaccionBtns.forEach(btn => {
  btn.addEventListener("change", (e) => {
    const tipo = e.target.value;

    // 👉 Transferencia
    if (tipo === "TRANSFERENCIA") {
      campoDestino.classList.remove("d-none");
      cuentaDestinoInput.required = true;
    } else {
      campoDestino.classList.add("d-none");
      cuentaDestinoInput.required = false;
      cuentaDestinoInput.value = "";
    }

    // 👉 Pago de servicio
    if (tipo === "PAGO_SERVICIO") {
      campoServicio.classList.remove("d-none");
      tipoServicioSelect.required = true;
    } else {
      campoServicio.classList.add("d-none");
      tipoServicioSelect.required = false;
      tipoServicioSelect.value = "";
    }
  });
});

// =====================================================
// 🔹 Enviar transacción
// =====================================================
formTransaccion.addEventListener("submit", async (e) => {
  e.preventDefault();

  const token = localStorage.getItem("token");
  const btnEnviar = document.getElementById("btnEnviarTransaccion");
  const tipoSeleccionado = document.querySelector('input[name="tipoTransaccion"]:checked').value;

  btnEnviar.disabled = true;
  btnEnviar.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Procesando...';

  try {
    const transaccionData = {
      id_cuenta_origen: parseInt(document.getElementById("idCuentaOrigen").value), // ✅ CORREGIDO
      tipo_transaccion: tipoSeleccionado,
      monto: parseFloat(document.getElementById("monto").value),
      moneda: "COP",
      medio: document.getElementById("medio").value,
      referencia: document.getElementById("referencia").value,
      id_canal: parseInt(document.getElementById("idCanal").value),
      comision: 0.0,
      estado: "COMPLETED"
    };


    // 👉 Si es transferencia
    if (tipoSeleccionado === "TRANSFERENCIA") {
      transaccionData.id_cuenta_destino = parseInt(document.getElementById("cuentaDestino").value);
    }

    // 👉 Si es pago de servicio
    if (tipoSeleccionado === "PAGO_SERVICIO") {
      transaccionData.tipo_servicio = document.getElementById("tipoServicio").value;
    }

    console.log("Enviando transacción:", transaccionData);

    const response = await fetch("http://localhost:3000/api/transacciones", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
      },
      body: JSON.stringify(transaccionData)
    });

    const resultado = await response.json();
    console.log("Respuesta del servidor:", resultado);

    if (response.ok) {
      alert(`✅ Transacción realizada con éxito!\n\nTipo: ${tipoSeleccionado}\nMonto: ${transaccionData.monto.toLocaleString("es-CO")}\nReferencia: ${transaccionData.referencia}`);
      formTransaccion.reset();
      window.location.reload();
    } else {
      alert(`❌ Error al realizar la transacción:\n${resultado.message || resultado.error || "Error desconocido"}`);
    }

  } catch (error) {
    console.error("Error al enviar transacción:", error);
    alert("❌ Error de conexión. Verifica que el servidor esté funcionando.");
  } finally {
    btnEnviar.disabled = false;
    btnEnviar.innerHTML = '<i class="bi bi-check-circle me-2"></i>Realizar Transacción';
  }
});

// =====================================================
// 🔹 Logout
// =====================================================
document.getElementById("btnLogout").addEventListener("click", () => {
  if (confirm("¿Estás seguro que deseas cerrar sesión?")) {
    localStorage.removeItem("token");
    window.location.href = "login.html";
  }
});
