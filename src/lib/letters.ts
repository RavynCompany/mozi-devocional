import type { Letter, ProfileId } from '../types'

/** 💌 Cartas pra mim que já podem ser abertas (e ainda não foram) */
export const unlockedFor = (letters: Letter[], me: ProfileId, togetherDays: number) =>
  letters.filter((l) => l.to_profile === me && !l.opened_at && togetherDays >= l.unlock_days)

/** Opções de quando a carta abre (sempre mais pra frente do que já estão) */
export const UNLOCK_OPTIONS = [3, 7, 14, 21, 30, 40, 50, 100, 150, 200, 365]
