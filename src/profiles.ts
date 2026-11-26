import type { Profile, ProfileId } from './types'

export const PROFILES: Record<ProfileId, Profile> = {
  anna: { id: 'anna', name: 'Anna', nickname: 'Gatinha', color: '#b79ae6' },
  vini: { id: 'vini', name: 'Vini', nickname: 'Ratinho', color: '#8fb8e8' },
}

export const other = (id: ProfileId): ProfileId => (id === 'anna' ? 'vini' : 'anna')

/** "a Gatinha" / "o Ratinho" */
export const withArticle = (id: ProfileId) => (id === 'anna' ? 'a Gatinha' : 'o Ratinho')
