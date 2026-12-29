/** Regras e ritmo do jogo. Ajuste aqui para balancear sem mexer na lógica. */
export const GAME = {
  title: 'Bora, Busão!',
  lives: 3,
  docks: 4,
  /** Assentos por tamanho do ônibus (em células). */
  capacityByLength: { 2: 4, 3: 6 },
  coins: { win: 50, perLife: 10 },
}

export const MOTION = {
  busMaxSpeed: 13,
  busAcceleration: 20,
  busBraking: 22,
  boardingInterval: 0.13,
  passengerWalkSpeed: 8.5,
  passengerQueueSpeed: 3.6,
}
