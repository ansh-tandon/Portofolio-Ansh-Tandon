// Unlock the egg and start the hidden track (called from a key press or a submit, so audio may start).
import { unlockEgg } from './useEgg.js'
import { usePlayer, allTrackIds } from './usePlayer.js'

export function openEgg () {
  unlockEgg()
  const { state, isCurrent, playTrack } = usePlayer()
  if (!(state.playing && isCurrent('sudo-hire'))) playTrack('sudo-hire', ['sudo-hire', ...allTrackIds], 'Hidden track')
}
