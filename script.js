// ETAPA 1
console.log("%cEtapa 1 · El semáforo con setTimeout", "font-weight: bold; color: green; font-size: 15px;");
console.log("");

const colores = ['rojo', 'amarillo', 'verde'];

function cambiarSemaforo(colores, callback) {
  setTimeout(() => {
    console.log(colores[0]); // rojo

    setTimeout(() => {
      console.log(colores[1]); // amarillo

      setTimeout(() => {
        console.log(colores[2]); // verde

        if (typeof callback === 'function') {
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

    if (typeof callback === 'function') {
      callback(nombre);
    }
  }, 1000);
}

function servirPedido(plato, callback) {
  console.log(`Sirviendo ${plato}...`);

  setTimeout(() => {
    console.log(`🍽️ ${plato} servido`);

    if (typeof callback === 'function') {
      callback(plato);
    }
  }, 1000); //original 500
}

function cobrarPedido(plato, callback) {
  console.log(`Cobrando ${plato}...`);

  setTimeout(() => {
    console.log(`💰 ${plato} cobrado`);

    if (typeof callback === 'function') {
      callback(plato);
    }
  }, 1000); //original 500
}

// AQUÍ encadenamos: primero semáforo, luego cocina
cambiarSemaforo(colores, () => {
  console.log('Ciclo completo');
  console.log("");

  console.log("%cEtapa 2 · Cola de pedidos de cocina", "font-weight: bold; color: green; font-size: 15px;");
  console.log("");

  prepararPlato('pizza', (platoPreparado) => {
    servirPedido(platoPreparado, (platoServido) => {
      cobrarPedido(platoServido, (platoCobrado) => {
        console.log(`✅ Flujo completo para ${platoCobrado}`);
      });
    });
  });
});