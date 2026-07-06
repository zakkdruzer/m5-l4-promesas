// seguimiento.js

// ==========================
// Clase SeguimientoPedidos
// ==========================

class SeguimientoPedidos {
  // Campos privados para encapsular el estado interno
  #pedidos;
  #totalConsultas;
  #entregasConfirmadas;
  #consultasAlServidor;
  #consultasExitosas;

  constructor() {
    this.#pedidos = new Map();      // id -> último estado conocido
    this.#totalConsultas = 0;       // cuántas veces se llamó a consultarEstado()
    this.#entregasConfirmadas = 0;  // veces que ya estaba 'entregado' y no fuimos al servidor
    this.#consultasAlServidor = 0;  // veces que sí simulamos ir al servidor
    this.#consultasExitosas = 0;    // consultas al servidor que terminaron bien
  }

  /**
   * Avanza el estado de un pedido según el estado anterior.
   * undefined -> 'preparando' -> 'en camino' -> 'entregado'
   */
  #siguienteEstado(estadoActual) {
    if (!estadoActual) return 'preparando';
    if (estadoActual === 'preparando') return 'en camino';
    if (estadoActual === 'en camino') return 'entregado';
    return 'entregado';
  }

  /**
   * Simula consultar el servidor por el estado de un pedido.
   * - Incrementa #totalConsultas SIEMPRE.
   * - Si ya está 'entregado', resuelve al instante y suma #entregasConfirmadas.
   * - Si no, simula una llamada al servidor con setTimeout:
   *   · latencia aleatoria entre 500 y 1000 ms
   *   · 20% de probabilidad de fallo (rechaza la Promesa)
   *   · si tiene éxito, avanza el estado y suma #consultasExitosas
   */
  consultarEstado(pedidoId) {
    this.#totalConsultas += 1;

    const estadoActual = this.#pedidos.get(pedidoId);

    // Caso: ya estaba entregado → no consultar servidor
    if (estadoActual === 'entregado') {
      this.#entregasConfirmadas += 1;

      return Promise.resolve({
        pedidoId,
        estado: estadoActual,
        desdeCache: true, // marcamos que no hubo llamada al servidor
      });
    }

    // Caso: consultar servidor simulado
    this.#consultasAlServidor += 1;

    const delay = 500 + Math.floor(Math.random() * 501); // 500–1000 ms

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const falloServidor = Math.random() < 0.2; // 20% de fallo

        if (falloServidor) {
          reject(new Error(`Servidor no respondió para ${pedidoId}`));
          return;
        }

        const nuevoEstado = this.#siguienteEstado(estadoActual);
        this.#pedidos.set(pedidoId, nuevoEstado);

        this.#consultasExitosas += 1;

        resolve({
          pedidoId,
          estado: nuevoEstado,
          desdeCache: false,
        });
      }, delay);
    });
  }

  /**
   * Consulta con reintentos usando recursión y Promesas.
   * NO usa bucles ni async/await.
   *
   * Patrón:
   * return this.consultarEstado(...)
   *   .catch(error => {
   *     if (intentosRestantes > 1) {
   *       return this.consultarConReintentos(..., intentosRestantes - 1);
   *     }
   *     throw new Error(...);
   *   });
   */
  consultarConReintentos(pedidoId, intentosRestantes = 3) {
    return this.consultarEstado(pedidoId).catch((error) => {
      if (intentosRestantes > 1) {
        // Llamada recursiva: devolvemos la Promesa de la siguiente llamada
        return this.consultarConReintentos(pedidoId, intentosRestantes - 1);
      }

      // Sin intentos restantes: rechazamos con error final
      throw new Error(
        `Fallo al consultar ${pedidoId} tras ${intentosRestantes} intento(s): ` +
        error.message,
      );
    });
  }

  /**
   * Extra opcional: consulta con timeout usando Promise.race.
   * - Si consultarEstado resuelve antes de ms → se resuelve con el estado.
   * - Si pasa ms milisegundos antes → se rechaza con "Tiempo de espera agotado".
   */
  consultarConTimeout(pedidoId, ms) {
    const promesaEstado = this.consultarEstado(pedidoId);

    // Promesa que solo sirve para rechazar tras ms milisegundos
    const promesaTimeout = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error("Tiempo de espera agotado"));
      }, ms);
    });

    // Carrera entre la consulta real y el timeout
    return Promise.race([promesaEstado, promesaTimeout]);
  }

  /**
   * Elimina cualquier rastro del pedido en el Map.
   * (Por ejemplo, si el cliente cancela y luego quiere rastrear desde cero).
   */
  cancelarSeguimiento(pedidoId) {
    this.#pedidos.delete(pedidoId);
  }

  /**
   * Getter de estadísticas agregadas.
   * Devuelve un objeto plano con:
   * - totalConsultas
   * - entregasConfirmadas
   * - consultasAlServidor
   * - tasaExito (string "XX.X%")
   */
  get estadisticas() {
    const totalServidor = this.#consultasAlServidor;
    const exitos = this.#consultasExitosas;
    const tasa =
      totalServidor === 0 ? 0 : (exitos / totalServidor) * 100;
    const tasaFormateada = `${tasa.toFixed(1)}%`;

    return {
      totalConsultas: this.#totalConsultas,
      entregasConfirmadas: this.#entregasConfirmadas,
      consultasAlServidor: this.#consultasAlServidor,
      tasaExito: tasaFormateada,
    };
  }
}

// =======================================
// Función de prueba del proyecto final
// =======================================

function correrSeguimientoPedidos() {
  console.log(
    "%cProyecto Final · Sistema de Seguimiento de Pedidos",
    "font-weight: bold; color: green; font-size: 15px;",
  );
  console.log("");

  const sp = new SeguimientoPedidos();
  const ids = ['PED-101', 'PED-102', 'PED-103', 'PED-104', 'PED-105'];

  // 1) Encadenar 4 consultas a PED-101 para ver la evolución del estado
  sp.consultarConReintentos(ids[0])
    .then((r1) => {
      console.log('PED-101 · consulta 1:', r1);
      return sp.consultarConReintentos(ids[0]);
    })
    .then((r2) => {
      console.log('PED-101 · consulta 2:', r2);
      return sp.consultarConReintentos(ids[0]);
    })
    .then((r3) => {
      console.log('PED-101 · consulta 3:', r3);
      return sp.consultarConReintentos(ids[0]);
    })
    .then((r4) => {
      console.log('PED-101 · consulta 4:', r4);
      console.log('');
    })
    .catch((e) => {
      console.log('❌ Error en cadena PED-101:', e.message);
      console.log('');
    })
    .then(() => {
      // 2) Promise.all con PED-102, 103, 104 (consultas en paralelo)
      const inicio = Date.now();

      return Promise.all([
        sp.consultarConReintentos(ids[1]),
        sp.consultarConReintentos(ids[2]),
        sp.consultarConReintentos(ids[3]),
      ])
        .then((resultados) => {
          const fin = Date.now();
          console.log('Promise.all PED-102/103/104 resultados:', resultados);
          console.log(`Tiempo total: ${fin - inicio} ms`);
          console.log('');
        })
        .catch((e) => {
          console.log('❌ Error en Promise.all PED-102/103/104:', e.message);
          console.log('');
        });
    })
    .then(() => {
      // 3) Promise.allSettled con PED-102, 103, 105
      return Promise.allSettled([
        sp.consultarConReintentos(ids[1]),
        sp.consultarConReintentos(ids[2]),
        sp.consultarConReintentos(ids[4]),
      ]).then((resultados) => {
        console.log('Promise.allSettled PED-102/103/105:');
        console.log(resultados);
        console.log('');
      });
    })
    .then(() => {
      // 4) Cancelar PED-101 y volver a consultar (debe volver a "preparando")
      sp.cancelarSeguimiento(ids[0]);
      console.log('🔁 Cancelado seguimiento de PED-101, se reinicia estado.');

      return sp.consultarConReintentos(ids[0]).then((nuevo) => {
        console.log('PED-101 tras cancelar y consultar otra vez:', nuevo);
        console.log('');
      });
    })
    .then(() => {
      // 5) Extra opcional: probar consultarConTimeout con un tiempo bajo
      return sp.consultarConTimeout(ids[4], 300)
        .then((res) => {
          console.log('PED-105 con timeout 300ms (sorprendentemente llegó a tiempo):', res);
        })
        .catch((e) => {
          console.log('❌ Timeout PED-105 (esperado con 300ms):', e.message);
        });
    })
    .then(() => {
      // 6) Imprimir estadísticas finales
      console.log('📈 Estadísticas finales:');
      console.table(sp.estadisticas);
      console.log('');
    })
    .catch((e) => {
      console.log('❌ Error general en pruebas de seguimiento:', e.message);
    });
}