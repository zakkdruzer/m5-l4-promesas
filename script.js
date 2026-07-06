// =====================================================
// ETAPA 1 · El semáforo con setTimeout (callbacks anidados)
// =====================================================

const colores = ["rojo", "amarillo", "verde"];

// Función asíncrona basada en callbacks
function cambiarSemaforo(colores, callback) {
  setTimeout(() => {
    console.log(colores[0]); // rojo

    setTimeout(() => {
      console.log(colores[1]); // amarillo

      setTimeout(() => {
        console.log(colores[2]); // verde

        // Avisar que terminó el ciclo completo
        if (typeof callback === "function") {
          callback();
        }
      }, 1000);
    }, 1000);
  }, 1000);
}

// Runner de la Etapa 1
function correrEtapa1(siguienteEtapa) {
  console.log(
    "%cEtapa 1 · El semáforo con setTimeout",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  cambiarSemaforo(colores, () => {
    console.log("Ciclo completo");
    console.log("");

    // Cuando termina el semáforo, llamamos a la siguiente etapa
    if (typeof siguienteEtapa === "function") {
      siguienteEtapa();
    }
  });
}

// =====================================================
// ETAPA 2 · Cola de pedidos de cocina (callback hell)
// =====================================================

function prepararPlato(nombre, callback) {
  console.log(`Preparando ${nombre}...`);

  setTimeout(() => {
    console.log(`✅ ${nombre} listo`);

    if (typeof callback === "function") {
      callback(nombre);
    }
  }, 1000);
}

function servirPedido(plato, callback) {
  console.log(`Sirviendo ${plato}...`);

  setTimeout(() => {
    console.log(`🍽️ ${plato} servido`);

    if (typeof callback === "function") {
      callback(plato);
    }
  }, 1000); // consigna: 500ms, aquí puedes ajustar si quieres
}

function cobrarPedido(plato, callback) {
  console.log(`Cobrando ${plato}...`);

  setTimeout(() => {
    console.log(`💰 ${plato} cobrado`);

    if (typeof callback === "function") {
      callback(plato);
    }
  }, 1000); // consigna: 500ms, aquí puedes ajustar si quieres
}

// Runner de la Etapa 2
function correrEtapa2(siguienteEtapa) {
  console.log(
    "%cEtapa 2 · Cola de pedidos de cocina",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  // Aquí se ve claramente el "callback hell"
  prepararPlato("pizza", (platoPreparado) => {
    servirPedido(platoPreparado, (platoServido) => {
      cobrarPedido(platoServido, (platoCobrado) => {
        console.log(`✅ Flujo completo para ${platoCobrado}`);
        console.log("");

        if (typeof siguienteEtapa === "function") {
          siguienteEtapa();
        }
      });
    });
  });
}

// =====================================================
// ETAPA 3 · Login con Promises (.then() y .catch())
// =====================================================

function autenticar(usuario, contrasena) {
  return new Promise((resolve, reject) => {
    console.log("🔐 Verificando credenciales...");

    setTimeout(() => {
      const usuarioValido = usuario === "admin";
      const contrasenaValida = contrasena === "1234";

      if (usuarioValido && contrasenaValida) {
        console.log("✅ Credenciales correctas");

        resolve({
          id: 1,
          username: "admin",
          rol: "ADMIN",
        });
      } else {
        reject(
          new Error("Credenciales inválidas: usuario o contraseña incorrectos"),
        );
      }
    }, 500);
  });
}

function cargarPerfil(userId) {
  return new Promise((resolve) => {
    console.log("📂 Cargando perfil...");

    setTimeout(() => {
      const perfil = {
        id: userId,
        nombre: "Admin Principal",
        email: "admin@example.com",
        rol: "ADMIN",
      };

      resolve(perfil);
    }, 400);
  });
}

// Runner de la Etapa 3
function correrEtapa3(siguienteEtapa) {
  console.log(
    "%cEtapa 3 · Login con Promises",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  // Prueba 1: credenciales válidas
  autenticar("admin", "1234")
    .then((usuario) => {
      // Retornar la Promesa de cargarPerfil para encadenarla
      return cargarPerfil(usuario.id);
    })
    .then((perfil) => {
      console.log("👤 Perfil cargado:");
      console.log(perfil);
      console.log("");

      // Cuando termina exitosamente la prueba válida, lanzamos Etapa 4
      if (typeof siguienteEtapa === "function") {
        siguienteEtapa();
      }
    })
    .catch((error) => {
      console.log("❌ Error en login:", error.message);
      console.log("");

      // Incluso si hubo error, podrías decidir seguir o no con Etapa 4
      if (typeof siguienteEtapa === "function") {
        siguienteEtapa();
      }
    });

  // Prueba 2: credenciales inválidas (flujo de error)
  autenticar("admin", "wrongpass")
    .then((usuario) => {
      return cargarPerfil(usuario.id);
    })
    .then((perfil) => {
      console.log(
        "👤 Perfil cargado (no debería llegar aquí con error):",
      );
      console.log(perfil);
    })
    .catch((error) => {
      console.log("❌ Error en login (esperado):", error.message);
    });
}

// =====================================================
// ETAPA 4 · Promisify obtenerClima (de callback a Promesa)
// =====================================================

function obtenerClima(ciudad, callback) {
  setTimeout(() => {
    if (ciudad === "Santiago" || ciudad === "Valparaíso") {
      callback(null, { ciudad, temperatura: 18 });
    } else {
      callback(new Error("Ciudad no encontrada: " + ciudad));
    }
  }, 400);
}

// Versión "promisificada" de obtenerClima
function obtenerClimaPromesa(ciudad) {
  return new Promise((resolve, reject) => {
    obtenerClima(ciudad, (error, dato) => {
      if (error) {
        reject(error);
      } else {
        resolve(dato);
      }
    });
  });
}

// Runner de la Etapa 4
function correrEtapa4() {
  console.log(
    "%cEtapa 4 · Promisify obtenerClima",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  // Secuencia: primero Santiago, luego Valparaíso
  obtenerClimaPromesa("Santiago")
    .then((climaSantiago) => {
      console.log("🌤 Clima Santiago:", climaSantiago);

      // Retornar la Promesa de la segunda ciudad
      return obtenerClimaPromesa("Valparaíso");
    })
    .then((climaValpo) => {
      console.log("🌤 Clima Valparaíso:", climaValpo);
    })
    .catch((error) => {
      console.log("❌ Error al obtener clima:", error.message);
    });

  // Camino de error independiente
  obtenerClimaPromesa("TierraMedia")
    .then((clima) => {
      console.log("Esto no debería ejecutarse si hay error:", clima);
    })
    .catch((error) => {
      console.log(
        "❌ Error esperado (ciudad inválida):",
        error.message,
      );
    });
}

// =====================================================
// ORQUESTACIÓN GENERAL: ejecutar etapa 1 → 2 → 3 → 4
// =====================================================

// Inicia toda la cascada
correrEtapa1(() => {
  correrEtapa2(() => {
    correrEtapa3(() => {
      correrEtapa4();
    });
  });
});