import type { RuleEntry } from './types'

export const RULES: RuleEntry[] = [
  {
    id: 'en-passant',
    title: 'Captura al paso (en passant)',
    summary:
      'Captura especial de peones con una ventana de un solo turno.',
    paragraphs: [
      {
        text: 'Si un peón rival avanza dos casillas en su primer movimiento y queda justo al lado de tu peón en la 5.ª fila (4.ª para las negras), puedes capturarlo como si solo hubiera avanzado una casilla.',
      },
      {
        label: 'Condición FEN',
        text: 'La casilla de captura al paso (p. ej. e3 o d6) se guarda en el estado del motor y caduca en el siguiente semimovimiento (ply).',
      },
    ],
    engineNote: {
      label: 'Representación en bitboard',
      code: 'ep_targets = (pawns >> 8) & empty_squares',
      text: 'Si la captura no se hace de inmediato, el indicador vuelve a 0.',
    },
    keywords: ['en passant', 'al paso', 'peón', 'pawn', 'fen', 'bitboard'],
  },
  {
    id: 'enroque',
    title: 'Enroque corto (O-O) y enroque largo (O-O-O)',
    summary:
      'Movimiento simultáneo y coordinado del rey con una de sus torres.',
    paragraphs: [
      {
        text: 'El rey se desplaza dos casillas hacia la torre en su primera fila (de e1 a g1 o c1) y la torre pasa al otro lado del rey, a la casilla contigua (f1 o d1).',
      },
    ],
    bullets: [
      'Ni el rey ni la torre implicada pueden haberse movido antes en la partida.',
      'Todas las casillas entre ellos deben estar desocupadas.',
      'El rey no puede estar en jaque, ni cruzar una casilla atacada, ni quedar en jaque tras el movimiento.',
    ],
    engineNote: {
      label: 'Derechos de enroque',
      code: 'KQkq',
      text: 'En FEN se registran con 4 bits. Se pierden para siempre si el rey se mueve o si la torre de esa esquina se mueve o es capturada.',
    },
    keywords: ['enroque', 'castling', 'o-o', 'o-o-o', 'rey', 'torre', 'king', 'rook'],
  },
  {
    id: 'jaque',
    title: 'Jaque, jaque mate y rey ahogado',
    summary:
      'Final de la partida: victoria por mate o tablas por ahogado.',
    paragraphs: [
      {
        label: 'Jaque',
        text: 'El rey está bajo ataque directo de al menos una pieza rival. Hay que salir del jaque capturando la pieza atacante, interponiendo una pieza o moviendo el rey a una casilla segura.',
      },
      {
        label: 'Jaque mate',
        text: 'El rey está en jaque y ninguna jugada legal puede neutralizar la amenaza. Evaluación del motor: Score = ±MATE_VALUE − ply.',
      },
      {
        label: 'Rey ahogado',
        text: 'El jugador al que le toca mover no tiene jugadas legales, pero su rey no está en jaque. El resultado oficial es tablas inmediatas (½ – ½).',
      },
    ],
    engineNote: {
      label: 'Evaluación terminal en minimax',
      code: 'legal_moves == 0 → in_check ? −100 000 : 0.0',
      text: 'Sin jugadas legales: si hay jaque es mate; si no, tablas por ahogado.',
    },
    keywords: ['jaque', 'mate', 'checkmate', 'ahogado', 'stalemate', 'tablas', 'minimax'],
  },
  {
    id: 'tablas',
    title: 'Regla de las 50 jugadas y triple repetición',
    summary:
      'Tablas por estancamiento de la posición o imposibilidad de ganar.',
    paragraphs: [
      {
        label: 'Triple repetición',
        text: 'Si la misma posición (mismo turno, mismos derechos de enroque y mismas capturas al paso disponibles) aparece por tercera vez, cualquiera de los dos puede reclamar tablas.',
      },
      {
        label: 'Regla de las 50 jugadas',
        text: 'Si pasan 50 jugadas completas seguidas (100 plies) sin mover un peón ni capturar, la partida es tablas reglamentarias.',
      },
      {
        label: 'Material insuficiente',
        text: 'Rey contra rey; rey y alfil contra rey; rey y caballo contra rey; rey y alfil contra rey y alfil del mismo color.',
      },
    ],
    engineNote: {
      label: 'Detección por hash',
      code: 'if hash_count[key] >= 3 → draw',
      text: 'Los motores calculan una clave Zobrist de 64 bits por posición y cuentan las repeticiones en una tabla de historial.',
    },
    keywords: ['50 jugadas', 'repetición', 'tablas', 'zobrist', 'hash', 'material insuficiente'],
  },
]
