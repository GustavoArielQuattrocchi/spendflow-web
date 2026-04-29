/**
 * Micro-copy de SpendFlow.
 * Tono: cercano, divertido y motivador. Nada de "Error 500" ni jerga seca.
 */

export const Copy = {
  app: {
    name: 'SpendFlow',
    tagline: 'Tus finanzas, sin drama 💸',
  },
  home: {
    greetingMorning: '¡Buen día! ¿Cómo anda la billetera?',
    greetingAfternoon: '¡Hola! Hora de revisar la plata',
    greetingEvening: '¿Cómo terminó el día financiero?',
    pickMode: 'Elegí qué querés organizar hoy',
  },
  cards: {
    personal: {
      title: 'Mi Reto Personal',
      subtitle: 'Ponete una meta y cuidá cada peso',
      cta: 'Empezar mi reto',
    },
    shared: {
      title: 'Gastos Compartidos',
      subtitle: '¿Quién paga qué? Lo resolvemos juntos',
      cta: 'Dividir cuentas',
    },
  },
  errors: {
    invalidAmount: '¡Uy! Ese gasto no estaba en los planes',
    emptyReason: 'Contame, ¿en qué se fue la plata?',
    noBudget: 'Primero definí tu meta — sin objetivo no hay reto',
    storage: '¡Algo se nos escapó! No pude guardar los datos',
  },
  success: {
    saved: '¡Listo! Anotado en tu historial',
    onTrack: '¡Vas joya! Seguís en carrera',
  },
  warnings: {
    almostBroke: '¡Cuidado! Queda poco para llegar a fin de mes',
    overBudget: '¡Te pasaste! Pero tranqui, mañana es otro día',
  },
  personal: {
    setupTitle: 'Definí tu reto',
    setupSubtitle: '¿Cuánta plata querés cuidar este período?',
    setupCta: 'Empezar el reto',
    budgetLabel: 'Mi meta',
    spentLabel: 'Gastado',
    remainingLabel: 'Me queda',
    progressOk: 'Vas en carrera 🏁',
    progressLow: 'Cuidado, queda poquito 🚨',
    progressOver: 'Te pasaste de la meta 😬',
    addExpenseTitle: 'Anotar un gasto',
    amountPlaceholder: '¿Cuánto? (ej: 1500)',
    reasonPlaceholder: '¿En qué? (ej: café)',
    addCta: 'Anotar',
    historyTitle: 'Tus últimos gastos',
    emptyHistory: 'Todavía no anotaste nada. ¡Sumá tu primer gasto!',
    confirmReset: '¿Empezar un reto nuevo?',
    confirmResetBody: 'Vas a borrar tu meta y todos los gastos. No hay vuelta atrás.',
    cancel: 'Mejor no',
    reset: 'Sí, empezar de cero',
    expenseDeleted: 'Gasto borrado del historial',
  },
  shared: {
    setupTitle: '¿Quiénes están en esta?',
    setupSubtitle: 'Cargá los nombres de los dos para empezar a dividir.',
    setupCta: 'Empezar a dividir',
    userAPlaceholder: 'Persona 1 (ej: Yo)',
    userBPlaceholder: 'Persona 2 (ej: Mati)',
    invalidNames: '¡Faltan nombres! Necesitamos los dos para hacer la magia',
    addExpenseTitle: 'Cargar gasto compartido',
    payerLabel: '¿Quién lo pagó?',
    settlementTitle: 'Estado de la cuenta',
    settled: '¡Están a mano! 🤝',
    settledSub: 'No hay deudas pendientes entre ustedes.',
    debtTemplate: '{debtor} le debe {amount} a {creditor}',
    debtSub: 'Para quedar a mano dividiendo en partes iguales.',
    totalSpent: 'Total entre los dos',
    fairShare: 'A cada uno le toca',
    historyTitle: 'Historial compartido',
    emptyHistory: 'Cuando carguen un gasto, aparece acá. ¡Empezá vos!',
    confirmReset: '¿Borrar todo el historial?',
    confirmResetBody: 'Vas a perder los gastos cargados y los nombres. ¿Seguro?',
    paidBy: 'Pagó {name}',
  },
};

export function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return Copy.home.greetingMorning;
  if (h < 19) return Copy.home.greetingAfternoon;
  return Copy.home.greetingEvening;
}
