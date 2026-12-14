// Twenty medals: the long achievements of a run, kept across battles in this save.
// Each is checked at the points in the code named by `when` (see campaign/medals.js for
// the check), and its progress shows in the Medals screen.

export const MEDALS = [
  { id: 'm01', name: 'First Turn', text: 'Win your first battle.' },
  { id: 'm02', name: 'Full Company', text: 'Win a battle with all four units standing.' },
  { id: 'm03', name: 'Clean Canal', text: 'Clear a map without any unit falling.' },
  { id: 'm04', name: 'Bridge Dancer', text: 'End a unit turn on a bridge that has rotated this round.' },
  { id: 'm05', name: 'Boss Breaker', text: 'Defeat your first gate boss.' },
  { id: 'm06', name: 'Nine Gates', text: 'Defeat the Great Clock at the ninth gate.' },
  { id: 'm07', name: 'Priced Right', text: 'Kill a foe with a skill that costs 20 AP or more.' },
  { id: 'm08', name: 'Combo Weaver', text: 'Apply three different statuses to one foe.' },
  { id: 'm09', name: 'Saving the Tokens', text: 'Finish a battle with 30 clock tokens left.' },
  { id: 'm10', name: 'Rune Collector', text: 'Hold 10 runes at once.' },
  { id: 'm11', name: 'Relic Hoard', text: 'Hold 10 relics at once.' },
  { id: 'm12', name: 'Perfect Shove', text: 'Push a foe into water or a sump.' },
  { id: 'm13', name: 'Overkill', text: 'Deal 40 or more damage with one hit.' },
  { id: 'm14', name: 'Reader of Telegraphed Intent', text: 'Step out of a telegraphed area on the turn it lands.' },
  { id: 'm15', name: 'Economist', text: 'Win a battle without spending more than 20 clock tokens.' },
  { id: 'm16', name: 'All Twelve', text: 'Win a battle with twelve or more turns elapsed.' },
  { id: 'm17', name: 'Edict Bearer', text: 'Win a map that carries two edicts.' },
  { id: 'm18', name: 'Canal Walker', text: 'Clear eight maps.' },
  { id: 'm19', name: 'Third Gate', text: 'Clear a map in another quarter: defeat a third boss.' },
  { id: 'm20', name: 'Clockwork Heart', text: 'Clear all 24 maps of the canal.' },
];
