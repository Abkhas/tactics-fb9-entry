// Twenty-eight runes: one per carrier, earned at each map's clear (map 1 gives rune 1,
// map 24 gives rune 24; the four canal-run maps of the final quarter give runes 25 to 28).
// A rune is slotted to one unit of the company and changes how that unit plays.
// kind: stat (a flat change), keyword (adds a tag to the unit's skills), rule (a battle rule).

export const RUNES = [
  { id: 'r01', name: 'Rune of the First Lock', kind: 'stat', stat: 'atk', amount: 2, text: '+2 ATK.' },
  { id: 'r02', name: 'Rune of Wet Stone', kind: 'stat', stat: 'armor', amount: 2, text: '+2 armor.' },
  { id: 'r03', name: 'Rune of the Long Tow', kind: 'stat', stat: 'mv', amount: 1, text: '+1 move.' },
  { id: 'r04', name: 'Rune of Early Bells', kind: 'stat', stat: 'spd', amount: 1, text: '+1 speed.' },
  { id: 'r05', name: 'Rune of Thick Glass', kind: 'stat', stat: 'hp', amount: 10, text: '+10 max HP.' },
  { id: 'r06', name: 'Rune of the Deep Cut', kind: 'stat', stat: 'atk', amount: 3, text: '+3 ATK.' },
  { id: 'r07', name: 'Rune of the Brass Spur', kind: 'stat', stat: 'spd', amount: 2, text: '+2 speed.' },
  { id: 'r08', name: 'Rune of Holding Water', kind: 'stat', stat: 'hp', amount: 14, text: '+14 max HP.' },
  { id: 'r09', name: 'Rune of the Short Rope', kind: 'stat', stat: 'mv', amount: 1, text: '+1 move.' },
  { id: 'r10', name: 'Rune of the Keen Edge', kind: 'stat', stat: 'atk', amount: 3, text: '+3 ATK.' },
  { id: 'r11', name: 'Rune of the Second Skin', kind: 'stat', stat: 'armor', amount: 3, text: '+3 armor.' },
  { id: 'r12', name: 'Rune of the Quick Wick', kind: 'stat', stat: 'spd', amount: 1, text: '+1 speed.' },
  { id: 'r13', name: 'Rune of Spreading Flame', kind: 'keyword', keyword: 'burn', text: 'Its damage skills also burn for 1 turn.' },
  { id: 'r14', name: 'Rune of the Grasping Mud', kind: 'keyword', keyword: 'slow', text: 'Its damage skills also slow for 1 turn.' },
  { id: 'r15', name: 'Rune of the Cracked Plate', kind: 'keyword', keyword: 'sunder', text: 'Its damage skills also sunder for 1 turn.' },
  { id: 'r16', name: 'Rune of the Open Eye', kind: 'keyword', keyword: 'mark', text: 'Its damage skills also mark for 1 turn.' },
  { id: 'r17', name: 'Rune of the Heavy Hour', kind: 'keyword', keyword: 'stun', text: 'Its damage skills also stun for 1 turn (once per target).' },
  { id: 'r18', name: 'Rune of the Long Arm', kind: 'stat', stat: 'rng', amount: 1, text: '+1 range.' },
  { id: 'r19', name: 'Rune of the Silver Bell', kind: 'rule', rule: 'bell', text: 'The company gains +2 clock tokens at the start of each battle.' },
  { id: 'r20', name: 'Rune of the Tight Spring', kind: 'rule', rule: 'spring', text: 'Every unit gains +1 max AP.' },
  { id: 'r21', name: 'Rune of the Shallow Grave', kind: 'rule', rule: 'grave', text: 'A fallen unit returns once at half HP when the last foe falls.' },
  { id: 'r22', name: 'Rune of the Tenth Tooth', kind: 'stat', stat: 'atk', amount: 4, text: '+4 ATK.' },
  { id: 'r23', name: 'Rune of the Patient Gear', kind: 'stat', stat: 'armor', amount: 4, text: '+4 armor.' },
  { id: 'r24', name: 'Rune of the Ninth Gate', kind: 'rule', rule: 'gate', text: 'On a map with a boss, the company starts with +4 clock tokens.' },
  { id: 'r25', name: 'Rune of the Rising Tide', kind: 'rule', rule: 'tide', text: 'Every 4th turn, all foes take 6 damage.' },
  { id: 'r26', name: 'Rune of the Kept Ledger', kind: 'rule', rule: 'ledger', text: 'Each foe you kill returns 2 clock tokens.' },
  { id: 'r27', name: 'Rune of the Long Watch', kind: 'rule', rule: 'watch', text: 'Telegraphed attacks deal 25% less damage to you.' },
  { id: 'r28', name: 'Rune of the Unwound Hour', kind: 'rule', rule: 'hour', text: 'Your skills cost 1 AP less (never below 1).' },
];

export const RUNE_BY_ID = Object.fromEntries(RUNES.map((r) => [r.id, r]));
