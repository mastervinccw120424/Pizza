/* ===== GAME CONFIGURATION — change game rules here ===== */
window.PPQ = window.PPQ || {};
PPQ.CONFIG = {
  passingScore: 70,              // % needed to pass a level and unlock the next one
  attemptsPerItem: 3,            // tries per question
  attemptScores: [1, 0.7, 0.5],  // credit for solving on try 1, 2, 3
  starScores: [85, 100],         // % needed for 2 stars and 3 stars (1 star = pass)
  coinsPerStar: 10,
  coinsPerPass: 20,
  coinsPerSpeedAnswer: 2,        // Level 3 optional timed round
  timedSeconds: 45,
  saveKey: 'pizzaPieQuest.save.v1',

  /* Research pretest/posttest. Kept separate from game progress. */
  researchMode: false,

  /* The mascot is assets/images/chef.webp. For a different picture per mood, set e.g.
     chefImages: { cheer: 'assets/images/chef-cheer.webp', oops: '...', think: '...', wave: '...' } */
  chefImages: {},

  avatars: ['Chef Kuya', 'Chef Ate', 'Chef Lolo', 'Fox', 'Panda', 'Tiger', 'Unicorn', 'Robot'],

  /* Colors learners can choose from in the Graph Builder */
  palette: [
    { id: 'yellow', name: 'Cheese Yellow', hex: '#FFC83D' },
    { id: 'red', name: 'Tomato Red', hex: '#F05B45' },
    { id: 'blue', name: 'Sky Blue', hex: '#73C8F2' },
    { id: 'green', name: 'Leaf Green', hex: '#68B96B' },
    { id: 'orange', name: 'Warm Orange', hex: '#FF9D42' },
    { id: 'purple', name: 'Grape Purple', hex: '#B79BE8' }
  ],

  levels: [
    { id: 1, name: 'Pizza Calculator', desc: 'Find percentages and angles.', badge: 'Pizza Calculator Badge', icon: 'calc',
      competency: 'Calculate angle measures and percentages' },
    { id: 2, name: 'Pizza Graph Builder', desc: 'Build your own pie graph.', badge: 'Graph Builder Badge', icon: 'pie',
      competency: 'Construct pie graphs' },
    { id: 3, name: 'Slice Detective', desc: 'Read a pie graph for clues.', badge: 'Slice Detective Badge', icon: 'lens',
      competency: 'Interpret pie graphs' },
    { id: 4, name: 'Digital Data Detective', desc: 'Study digital tables and graphs.', badge: 'Digital Data Detective Badge', icon: 'tablet',
      competency: 'Interpret digital data in tables and graphs' },
    { id: 5, name: 'Pizza Investigator', desc: 'Make conclusions with evidence.', badge: 'Pizza Investigator Badge', icon: 'bulb',
      competency: 'Draw conclusions and make inferences' },
    { id: 6, name: 'Ultimate Pizza Quest', desc: 'Solve the festival problems!', badge: 'Ultimate Pizza Master Badge', icon: 'crown',
      competency: 'Solve problems using pie-graph data' }
  ]
};
