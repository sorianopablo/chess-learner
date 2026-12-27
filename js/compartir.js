// Partidas entre dos personas: cómo las ve cada una y cómo viajan enteras dentro de un enlace, sin servidor. Sin interfaz: se prueba con node.
import { Chess } from '../vendor/chess.js';
const otro = c => (c === 'w' ? 'b' : 'w');

// El motivo se guarda desde el lado del dueño del móvil; aquí se da la vuelta para el de enfrente.
export const motivoPara = (p, color) => color === p.color ? p.motivo : p.motivo === 'Te has rendido' ? 'Tu rival se ha rendido' : p.motivo === 'Tu rival se ha rendido' ? 'Te has rendido' : p.motivo;

const aTexto = o => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deTexto = t => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));

// Lo que recibe la otra persona, ya desde su lado.
export const codifica = p => aTexto({ i: p.id, c: otro(p.color), y: p.rival, r: p.yo || 'Rival', s: p.sans.join(' '), f: p.resultado, m: motivoPara(p, otro(p.color)) });

// Devuelve la partida del enlace o null. Viene de fuera: se comprueba todo, incluidas las jugadas.
export function descifra(enlace) {
  try {
    const o = deTexto(String(enlace).trim().match(/#p=([\w-]+)$/)[1]), g = new Chess();
    if (!Number.isSafeInteger(o.i) || o.i <= 0 || !['w', 'b'].includes(o.c) || !['1-0', '0-1', '1/2-1/2'].includes(o.f) || !o.s || o.s.length > 6000) return null;
    const corto = (x, n) => String(x ?? '').slice(0, n);
    o.s.split(' ').forEach(s => g.move(s));
    return { id: o.i, v: 1, tipo: 'mesa', rival: corto(o.r, 20) || 'Rival', yo: corto(o.y, 20), color: o.c, sans: g.history(), resultado: o.f, motivo: corto(o.m, 60) };
  } catch { return null; }
}
