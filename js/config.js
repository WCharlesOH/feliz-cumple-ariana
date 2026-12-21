// =====================================================
//  CONFIGURACIÓN — edita aquí sin tocar el resto del código
// =====================================================
window.CUMPLE = {
  nombre: "Ariana",

  // Texto del botón de la portada
  textoBoton: "Toca aquí",

  // Texto estilo TikTok que se escribe arriba en la parte tranquila (antes del "drop")
  intros: [
    "POV: hoy cumple años el amor de mi vida 💖",
    "cuando ella sonríe y todo se ilumina ✨",
    "yo viendo lo hermosa que es mi esposa 🥹",
    "nadie: · yo: celebrándote todo el día 🎉",
  ],

  // Frases grandes que aparecen en la parte de fiesta (en bucle)
  frases: [
    "Te amo",
    "Feliz cumpleaños",
    "Te quiero",
    "Eres mi persona favorita",
    "Feliz cumpleaños",
    "Te amo muchísimo",
    "Gracias por existir",
    "La más hermosa",
  ],

  // Apodos que aparecen junto a cada frase
  apodos: [
    "mi amor",
    "mi vida",
    "mi esposa",
    "futura madre de mis hijos",
  ],

  // Fotos (rutas relativas). Agrega o quita las que quieras.
  fotos: [
    "fotos/foto-01.jpg",
    "fotos/foto-02.jpg",
    "fotos/foto-03.jpg",
    "fotos/foto-04.jpg",
    "fotos/foto-05.jpg",
    "fotos/foto-06.jpg",
    "fotos/foto-07.jpg",
    "fotos/foto-08.jpg",
    "fotos/foto-09.jpg",
    "fotos/foto-10.jpg",
    "fotos/foto-11.jpg",
  ],

  // Canción de fondo: "Superestrella" de Aitana.
  // El archivo ya viene recortado para empezar en el minuto 1:25 del original
  // (así funciona igual en Safari/iPhone, que suele ignorar los saltos de tiempo).
  cancion: "audio/superestrella-1m25.mp3",
  inicioCancion: 0, // segundos dentro del archivo (0 = desde el inicio del recorte)

  // Gatito bailando: 53 PNG transparentes recortados del edit (gatos/gato-01.png …)
  gatosCarpeta: "gatos/gato-",
  gatosCuadros: 53,
  gatosBeatsPorVuelta: 4, // una vuelta completa del baile = 4 golpes (cuadra con 136 bpm)

  // Ritmo del edit: Superestrella va a 136 golpes por minuto
  bpm: 136,

  // Duración de cada parte, en golpes (beats)
  beatsCalma: 8,   // parte tranquila con paneo lento (~3.5 s a 136 bpm)
  beatsFiesta: 32, // parte de fiesta con cortes, fuego, zooms y gatos (~14 s)
};
