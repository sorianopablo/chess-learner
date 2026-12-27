// Nivel de quien juega: el que dice al principio y, con suficientes partidas, el que sale de sus resultados. Sin interfaz: se prueba con node.
export const MINIMO = 10;   // con 10 partidas el margen ronda ±100 puntos; con menos, manda demasiado la suerte
export const VENTANA = 30;  // solo las últimas, para que el nivel siga a quien mejora
const DUDA = 300;           // cuánto puede equivocarse alguien al decir su nivel

export const NIVELES = [
  { desde: 600, tipico: 800, nombre: 'Principiante' }, { desde: 1000, tipico: 1200, nombre: 'Intermedio' },
  { desde: 1400, tipico: 1600, nombre: 'Avanzado' }, { desde: 1800, tipico: 2000, nombre: 'Experto' },
];
export const nivelDe = elo => NIVELES.findLast(n => elo >= n.desde) ?? NIVELES[0];
export const limita = elo => Math.max(600, Math.min(2200, elo));
export const redondea = elo => limita(Math.round(elo / 50) * 50); // los niveles de Maia van de 50 en 50

// Cuentan las acabadas contra Maia, sin jugadas deshechas y sin rendirse nada más empezar.
export const cuenta = p => p.resultado !== '*' && !p.tipo && !p.deshechas && !(p.motivo === 'Te has rendido' && p.sans.length < 10);

// El Elo que mejor explica los resultados contra rivales de Elo conocido, partiendo del que dijo la persona.
export function estima(partidas, dicho) {
  const validas = partidas.filter(cuenta).sort((a, b) => b.id - a.id).slice(0, VENTANA), n = validas.length;
  if (n < MINIMO) return { elo: dicho, n, calculado: false };
  const tira = x => validas.reduce((s, p) => {
    const puntos = p.resultado === '1/2-1/2' ? .5 : +((p.resultado === '1-0') === (p.color === 'w'));
    return s + puntos - 1 / (1 + 10 ** ((p.elo - x) / 400));
  }, 0) * Math.LN10 / 400 - (x - dicho) / DUDA ** 2;
  let a = 0, b = 3500; while (b - a > .5) { const m = (a + b) / 2; if (tira(m) > 0) a = m; else b = m; }
  return { elo: limita(Math.round(a / 10) * 10), n, calculado: true };
}
