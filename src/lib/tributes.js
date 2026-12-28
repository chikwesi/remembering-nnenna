export const sampleTributes = [
  {
    id: 'sample-1',
    name: 'Adaeze',
    relationship: 'Niece',
    message:
      'Aunty Nnenna had a way of making you feel seen. I will always carry her warmth, her laughter, and the way she called my name.',
    candle_id: 'sample-light-1',
    created_at: '2026-11-22',
  },
  {
    id: 'sample-2',
    name: 'Chinedu',
    relationship: 'Family friend',
    message:
      'May the beautiful memories of her kindness be a blessing to everyone who had the joy of knowing her. Rest well, ma.',
    candle_id: 'sample-light-2',
    created_at: '2026-11-18',
  },
  {
    id: 'sample-3',
    name: 'The Alichi family',
    relationship: 'With love',
    message:
      'She gave generously, listened deeply, and loved without keeping count. Her light is still with us, in every room we enter together.',
    candle_id: 'sample-light-3',
    created_at: '2026-11-12',
  },
];

export function tributeId(tribute) {
  return String(tribute.id || `${tribute.name}-${tribute.created_at}`);
}
