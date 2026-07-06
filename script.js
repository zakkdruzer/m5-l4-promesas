// ETAPA 1
console.log(
  "%cEtapa 1 · El semáforo con setTimeout",
  "font-weight: bold; color: green; font-size: 15px;",
);
console.log("");

const colores = ["rojo", "amarillo", "verde"];

function cambiarSemaforo(colores, callback) {
  setTimeout(() => {
    console.log(colores[0]); // rojo

    setTimeout(() => {
      console.log(colores[1]); // amarillo

      setTimeout(() => {
        console.log(colores[2]); // verde

        if (typeof callback === "function") {
          callback();
        }
      }, 1000);
    }, 1000);
  }, 1000);
}

// ETAPA 2: funciones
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
  }, 1000); //original 500
}

function cobrarPedido(plato, callback) {
  console.log(`Cobrando ${plato}...`);

  setTimeout(() => {
    console.log(`💰 ${plato} cobrado`);

    if (typeof callback === "function") {
      callback(plato);
    }
  }, 1000); //original 500
}

// ETAPA 3: funciones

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

// ETAPA 4: funciones

function obtenerClima(ciudad, callback) {
  setTimeout(() => {
    if (ciudad === "Santiago" || ciudad === "Valparaíso") {
      callback(null, { ciudad, temperatura: 18 });
    } else {
      callback(new Error("Ciudad no encontrada: " + ciudad));
    }
  }, 400);
}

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

// AQUÍ encadenamos: primero semáforo, luego cocina, luego login
cambiarSemaforo(colores, () => {
  console.log("Ciclo completo");
  console.log("");

  console.log(
    "%cEtapa 2 · Cola de pedidos de cocina",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  prepararPlato("pizza", (platoPreparado) => {
    servirPedido(platoPreparado, (platoServido) => {
      cobrarPedido(platoServido, (platoCobrado) => {
        console.log(`✅ Flujo completo para ${platoCobrado}`);
        console.log("");

        console.log(
          "%cEtapa 3 · Login con Promises",
          "font-weight: bold; color: green; font-size: 15px;",
        );
        console.log("");

        // Prueba 1: credenciales válidas
        autenticar("admin", "1234")
          .then((usuario) => {
            // IMPORTANTE: retornar la Promesa de cargarPerfil
            return cargarPerfil(usuario.id);
          })
          .then((perfil) => {
            console.log("👤 Perfil cargado:");
            console.log(perfil);

            // Ejercicio 4
            console.log(
              "%cEtapa 4 · Promisify obtenerClima",
              "font-weight: bold; color: green; font-size: 15px;",
            );
            console.log("");

            // Secuencia: primero Santiago, luego Valparaíso
            obtenerClimaPromesa("Santiago")
              .then((climaSantiago) => {
                console.log("🌤 Clima Santiago:", climaSantiago);

                // IMPORTANTE: retornar la Promesa de la segunda ciudad
                return obtenerClimaPromesa("Valparaíso");
              })
              .then((climaValpo) => {
                console.log("🌤 Clima Valparaíso:", climaValpo);
              })
              .catch((error) => {
                console.log("❌ Error al obtener clima:", error.message);
              });
            
            // Camino error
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
          })
          .catch((error) => {
            console.log("❌ Error en login:", error.message);
          });

        // Prueba 2: credenciales inválidas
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
      });
    });
  });
});
