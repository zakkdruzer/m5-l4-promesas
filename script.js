const colores = ['rojo', 'amarillo', 'verde'];

function cambiarSemaforo(colores, callback) {
  setTimeout(() => {
    console.log(colores[0]); // rojo

    setTimeout(() => {
      console.log(colores[1]); // amarillo

      setTimeout(() => {
        console.log(colores[2]); // verde

        // cuando termina el ciclo, avisamos con el callback
        if (typeof callback === 'function') {
          callback();
        }
      }, 1000);

    }, 1000);

  }, 1000);
}

// prueba
cambiarSemaforo(colores, () => {
  console.log('Ciclo completo');
});