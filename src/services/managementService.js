// Cricket Management Game Service
// Handles team management, AI logic, finances, and season structure

class ManagementService {
  constructor() {
    this.season = {
      year: 2028,
      phase: 'auction', // auction, league, playoffs, completed
      currentRound: 1,
      totalRounds: 21, // Each team plays every other team twice (21*2 = 42 matches per team)
      totalMatches: 462, // 22 teams * 21 opponents * 2 = 924 total matches, but each match involves 2 teams so 924/2 = 462
      auctionBudget: 1600000000, // 160 crores base budget
      retentionBudget: 60000000, // 60 crores for retentions
      maxPlayersPerTeam: 14,
      maxOverseasPlayers: 8,
      minPlayersPerTeam: 11
    };

    this.playerCategories = {
      marquee: { basePrice: 20000000, slots: 2 }, // 20 crores
      icon: { basePrice: 15000000, slots: 4 }, // 15 crores  
      premium: { basePrice: 10000000, slots: 8 }, // 10 crores
      established: { basePrice: 5000000, slots: 15 }, // 5 crores
      emerging: { basePrice: 2000000, slots: 20 }, // 2 crores
      uncapped: { basePrice: 500000, slots: 50 } // 50 lakhs
    };

    this.aiPersonalities = {
      aggressive: { bidIncrement: 1.3, riskTolerance: 0.8, targetStars: 0.7 },
      balanced: { bidIncrement: 1.15, riskTolerance: 0.6, targetStars: 0.5 },
      conservative: { bidIncrement: 1.1, riskTolerance: 0.4, targetStars: 0.3 },
      youth_focused: { bidIncrement: 1.2, riskTolerance: 0.7, targetStars: 0.2 },
      experience_focused: { bidIncrement: 1.25, riskTolerance: 0.5, targetStars: 0.8 }
    };

    this.teamAIProfiles = this.initializeTeamAI();
    this.teamSquads = this.initializeTeamSquads();
    this.teamFinances = this.initializeTeamFinances();
    this.seasonFixtures = [];
    this.pointsTable = this.initializePointsTable();
  }

  initializeTeamAI() {
    
    return {
      1: { // CSK
        personality: 'experience_focused',
        strategy: 'balanced',
        preferredNationality: 'indian',
        budgetAllocation: { batsmen: 0.4, bowlers: 0.35, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['MS Dhoni', 'Ravindra Jadeja', 'Ruturaj Gaikwad'],
        bidAggression: 0.7
      },
      2: { // DC
        personality: 'youth_focused',
        strategy: 'batting_heavy',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.45, bowlers: 0.3, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['Rishabh Pant', 'Jake Fraser Mcgurk', 'Anrich Nortje'],
        bidAggression: 0.8
      },
      3: { // GT
        personality: 'balanced',
        strategy: 'all_rounder_focus',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.35, bowlers: 0.3, allRounders: 0.3, wicketKeepers: 0.05 },
        targetPlayers: ['Shubman Gill', 'Rashid Khan', 'David Miller'],
        bidAggression: 0.6
      },
      4: { // KKR
        personality: 'aggressive',
        strategy: 'spin_focus',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.4, bowlers: 0.35, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['Sunil Narine', 'Andre Russell', 'Nitish Kumar Reddy'],
        bidAggression: 0.9
      },
      5: { // LSG
        personality: 'conservative',
        strategy: 'balanced',
        preferredNationality: 'indian',
        budgetAllocation: { batsmen: 0.4, bowlers: 0.35, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['KL Rahul', 'Nicholas Pooran', 'Kagiso Rabada'],
        bidAggression: 0.5
      },
      6: { // MI
        personality: 'balanced',
        strategy: 'pace_focus',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.35, bowlers: 0.4, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['Rohit Sharma', 'Jasprit Bumrah', 'Hardik Pandya'],
        bidAggression: 0.7
      },
      7: { // AW
        personality: 'aggressive',
        strategy: 'batting_heavy',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.5, bowlers: 0.25, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['Virat Kohli', 'AB de Villiers', 'Jasprit Bumrah'],
        bidAggression: 0.85
      },
      8: { // RCB
        personality: 'youth_focused',
        strategy: 'balanced',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.4, bowlers: 0.35, allRounders: 0.2, wicketKeepers: 0.05 },
        targetPlayers: ['Sanju Samson', 'Mohammad Rizwan', 'Gerald Coatzee'],
        bidAggression: 0.75
      },
      9: { // RR
        personality: 'balanced',
        strategy: 'all_rounder_focus',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.35, bowlers: 0.3, allRounders: 0.3, wicketKeepers: 0.05 },
        targetPlayers: ['Jos Butler', 'Yashasvi Jaiswal', 'Trent Boult'],
        bidAggression: 0.65
      },
      10: { // SRH
        personality: 'aggressive',
        strategy: 'pace_focus',
        preferredNationality: 'mixed',
        budgetAllocation: { batsmen: 0.4, bowlers: 0.4, allRounders: 0.15, wicketKeepers: 0.05 },
        targetPlayers: ['Kane Williamson', 'Mitchell Starc', 'Heinrich Klaasen'],
        bidAggression: 0.8
      },
      // Additional teams with unique AI profiles
      11: { personality: 'conservative', strategy: 'bowling_heavy', bidAggression: 0.6 },
      12: { personality: 'youth_focused', strategy: 'balanced', bidAggression: 0.7 },
      13: { personality: 'aggressive', strategy: 'batting_heavy', bidAggression: 0.85 },
      14: { personality: 'balanced', strategy: 'spin_focus', bidAggression: 0.65 },
      15: { personality: 'experience_focused', strategy: 'all_rounder_focus', bidAggression: 0.55 },
      16: { personality: 'aggressive', strategy: 'pace_focus', bidAggression: 0.8 },
      17: { personality: 'conservative', strategy: 'balanced', bidAggression: 0.5 },
      18: { personality: 'youth_focused', strategy: 'batting_heavy', bidAggression: 0.75 },
      19: { personality: 'balanced', strategy: 'bowling_heavy', bidAggression: 0.6 },
      20: { personality: 'aggressive', strategy: 'all_rounder_focus', bidAggression: 0.9 },
      21: { personality: 'conservative', strategy: 'spin_focus', bidAggression: 0.45 },
      22: { personality: 'youth_focused', strategy: 'pace_focus', bidAggression: 0.7 }
    };
  }

  initializeTeamSquads() {
    const squads = {};
    for (let i = 1; i <= 22; i++) {
      squads[i] = {
        players: [],
        captain: null,
        viceCaptain: null,
        playingXI: [],
        benchPlayers: [],
        retainedPlayers: [],
        releasedPlayers: []
      };
    }
    return squads;
  }

  initializeTeamFinances() {
    const finances = {};
    for (let i = 1; i <= 22; i++) {
      finances[i] = {
        totalBudget: this.season.auctionBudget,
        remainingBudget: this.season.auctionBudget,
        spentAmount: 0,
        retentionSpent: 0,
        playerSalaries: {},
        revenue: {
          sponsorship: Math.floor(Math.random() * 50000000) + 100000000, // 10-15 crores
          ticketSales: 0,
          merchandise: 0,
          prizeWinnings: 0
        },
        expenses: {
          playerSalaries: 0,
          supportStaff: 15000000, // 1.5 crores
          facilities: 10000000, // 1 crore
          travel: 5000000 // 50 lakhs
        }
      };
    }
    return finances;
  }

  initializePointsTable() {
    const table = {};
    for (let i = 1; i <= 22; i++) {
      table[i] = {
        teamId: i,
        matches: 0,
        wins: 0,
        losses: 0,
        noResult: 0,
        points: 0,
        netRunRate: 0.0,
        runsScored: 0,
        ballsFaced: 0,
        runsConceded: 0,
        ballsBowled: 0,
        recentForm: [], // Last 5 matches: W, L, NR
        position: i
      };
    }
    return table;
  }

  // AI Decision Making for Auctions
  shouldAIBid(teamId, player, currentBid) {
    const teamAI = this.teamAIProfiles[teamId];
    const teamFinance = this.teamFinances[teamId];
    const personality = this.aiPersonalities[teamAI.personality];

    // Check budget constraints
    if (currentBid >= teamFinance.remainingBudget * 0.8) return false;

    // Check if player fits team strategy
    const playerFitsStrategy = this.evaluatePlayerFit(teamId, player);
    if (!playerFitsStrategy) return false;

    // Calculate bid probability based on AI personality
    const playerValue = this.calculatePlayerValue(player);
    const bidRatio = currentBid / playerValue;
    
    let bidProbability = personality.riskTolerance;
    
    // Adjust based on player quality
    if (player.bat >= 85 || player.bowl >= 85) {
      bidProbability += personality.targetStars;
    }

    // Adjust based on team needs
    const teamNeeds = this.assessTeamNeeds(teamId);
    if (this.playerFillsNeed(player, teamNeeds)) {
      bidProbability += 0.2;
    }

    // Reduce probability if bid is too high
    if (bidRatio > 1.5) bidProbability -= 0.3;
    if (bidRatio > 2.0) bidProbability -= 0.5;

    return Math.random() < bidProbability;
  }

  calculateAIBid(teamId, player, currentBid) {
    const teamAI = this.teamAIProfiles[teamId];
    const personality = this.aiPersonalities[teamAI.personality];
    
    const increment = currentBid * (personality.bidIncrement - 1);
    const randomFactor = 1 + (Math.random() - 0.5) * 0.1; // ±5% randomness
    
    return Math.floor((currentBid + increment) * randomFactor);
  }

  evaluatePlayerFit(teamId, player) {
    const teamAI = this.teamAIProfiles[teamId];
    const squad = this.teamSquads[teamId];

    // Check overseas limit
    if (player.overseas && this.getOverseasCount(teamId) >= this.season.maxOverseasPlayers) {
      return false;
    }

    // Check position requirements
    const positionCounts = this.getPositionCounts(teamId);
    const playerType = this.getPlayerType(player);

    // Strategy-based evaluation
    switch (teamAI.strategy) {
      case 'batting_heavy':
        return playerType === 'batsman' || (playerType === 'allrounder' && player.bat >= 75);
      case 'bowling_heavy':
        return playerType === 'bowler' || (playerType === 'allrounder' && player.bowl >= 75);
      case 'all_rounder_focus':
        return playerType === 'allrounder' || (player.bat >= 70 && player.bowl >= 70);
      case 'pace_focus':
        return playerType === 'bowler' && player.bowl >= 80;
      case 'spin_focus':
        return playerType === 'bowler' && player.bowl >= 75;
      default:
        return true;
    }
  }

  getPlayerType(player) {
    switch (player.type) {
      case 0: return 'batsman';
      case 1: return 'bowler';
      case 2: return 'allrounder';
      case 3: return 'wicketkeeper';
      default: return 'unknown';
    }
  }

  calculatePlayerValue(player) {
    let baseValue = 2000000; // 2 crores base
    
    // Batting value
    if (player.bat >= 90) baseValue += 15000000;
    else if (player.bat >= 85) baseValue += 10000000;
    else if (player.bat >= 80) baseValue += 7000000;
    else if (player.bat >= 75) baseValue += 5000000;
    
    // Bowling value
    if (player.bowl >= 90) baseValue += 15000000;
    else if (player.bowl >= 85) baseValue += 10000000;
    else if (player.bowl >= 80) baseValue += 7000000;
    else if (player.bowl >= 75) baseValue += 5000000;

    // All-rounder bonus
    if (player.bat >= 75 && player.bowl >= 75) baseValue += 5000000;

    // Overseas premium
    if (player.overseas) baseValue *= 1.2;

    return baseValue;
  }

  assessTeamNeeds(teamId) {
    const squad = this.teamSquads[teamId];
    const positionCounts = this.getPositionCounts(teamId);
    
    return {
      batsmen: Math.max(0, 6 - positionCounts.batsmen),
      bowlers: Math.max(0, 6 - positionCounts.bowlers),
      allrounders: Math.max(0, 4 - positionCounts.allrounders),
      wicketkeepers: Math.max(0, 2 - positionCounts.wicketkeepers),
      overseas: Math.max(0, this.season.maxOverseasPlayers - this.getOverseasCount(teamId))
    };
  }

  getPositionCounts(teamId) {
    const squad = this.teamSquads[teamId];
    const counts = { batsmen: 0, bowlers: 0, allrounders: 0, wicketkeepers: 0 };
    
    squad.players.forEach(player => {
      const type = this.getPlayerType(player);
      if (counts[type + 's']) counts[type + 's']++;
      else if (type === 'batsman') counts.batsmen++;
      else if (type === 'bowler') counts.bowlers++;
      else if (type === 'allrounder') counts.allrounders++;
      else if (type === 'wicketkeeper') counts.wicketkeepers++;
    });
    
    return counts;
  }

  getOverseasCount(teamId) {
    return this.teamSquads[teamId].players.filter(p => p.overseas).length;
  }

  playerFillsNeed(player, needs) {
    const playerType = this.getPlayerType(player);
    
    switch (playerType) {
      case 'batsman': return needs.batsmen > 0;
      case 'bowler': return needs.bowlers > 0;
      case 'allrounder': return needs.allrounders > 0;
      case 'wicketkeeper': return needs.wicketkeepers > 0;
      default: return false;
    }
  }

  // Team Selection AI
  selectPlayingXI(teamId, oppositionTeamId = null) {
    const squad = this.teamSquads[teamId];
    const teamAI = this.teamAIProfiles[teamId];
    
    let playingXI = [];
    
    // Select wicketkeeper (1)
    const wicketkeepers = squad.players.filter(p => p.type === 3).sort((a, b) => b.bat - a.bat);
    if (wicketkeepers.length > 0) playingXI.push(wicketkeepers[0]);
    
    // Select batsmen (5-6)
    const batsmen = squad.players.filter(p => p.type === 0).sort((a, b) => b.bat - a.bat);
    playingXI.push(...batsmen.slice(0, Math.min(5, batsmen.length)));
    
    // Select all-rounders (2-3)
    const allrounders = squad.players.filter(p => p.type === 2).sort((a, b) => (b.bat + b.bowl) - (a.bat + a.bowl));
    playingXI.push(...allrounders.slice(0, Math.min(3, allrounders.length)));
    
    // Select bowlers (4-5)
    const bowlers = squad.players.filter(p => p.type === 1).sort((a, b) => b.bowl - a.bowl);
    const bowlersNeeded = 11 - playingXI.length;
    playingXI.push(...bowlers.slice(0, Math.min(bowlersNeeded, bowlers.length)));
    
    // Fill remaining spots with best available players
    while (playingXI.length < 11) {
      const remaining = squad.players.filter(p => !playingXI.includes(p));
      if (remaining.length === 0) break;
      
      const best = remaining.sort((a, b) => (b.bat + b.bowl) - (a.bat + a.bowl))[0];
      playingXI.push(best);
    }
    
    // Ensure overseas limit
    const overseasInXI = playingXI.filter(p => p.overseas);
    if (overseasInXI.length > 4) {
      // Replace excess overseas players with local players
      const localPlayers = squad.players.filter(p => !p.overseas && !playingXI.includes(p));
      for (let i = overseasInXI.length - 1; i >= 4; i--) {
        const replaceIndex = playingXI.indexOf(overseasInXI[i]);
        if (localPlayers.length > 0) {
          playingXI[replaceIndex] = localPlayers.shift();
        }
      }
    }
    
    return playingXI.slice(0, 11);
  }

  // Bowling change AI
  selectNextBowler(teamId, currentOver, bowlerStats, matchSituation) {
    const playingXI = this.teamSquads[teamId].playingXI;
    const bowlers = playingXI.filter(p => p.type === 1 || p.type === 2);
    const teamAI = this.teamAIProfiles[teamId];
    
    // Filter available bowlers (max 4 overs per bowler)
    const availableBowlers = bowlers.filter(bowler => {
      const oversBowled = bowlerStats[bowler.id]?.overs || 0;
      return oversBowled < 4;
    });
    
    if (availableBowlers.length === 0) return null;
    
    // AI decision based on match situation
    let selectedBowler;
    
    if (matchSituation.phase === 'powerplay') {
      // Prefer pace bowlers in powerplay
      selectedBowler = availableBowlers
        .filter(b => b.bowl >= 80)
        .sort((a, b) => b.bowl - a.bowl)[0] || availableBowlers[0];
    } else if (matchSituation.phase === 'middle') {
      // Prefer spinners in middle overs
      selectedBowler = availableBowlers
        .filter(b => b.type === 2 || (b.type === 1 && b.bowl >= 75))
        .sort((a, b) => b.bowl - a.bowl)[0] || availableBowlers[0];
    } else if (matchSituation.phase === 'death') {
      // Prefer best death bowlers
      selectedBowler = availableBowlers
        .sort((a, b) => b.bowl - a.bowl)[0];
    }
    
    return selectedBowler || availableBowlers[0];
  }

  // Batting order AI
  setBattingOrder(teamId, matchSituation = {}) {
    const playingXI = this.teamSquads[teamId].playingXI;
    const teamAI = this.teamAIProfiles[teamId];
    
    // Separate players by type
    const wicketkeepers = playingXI.filter(p => p.type === 3);
    const batsmen = playingXI.filter(p => p.type === 0);
    const allrounders = playingXI.filter(p => p.type === 2);
    const bowlers = playingXI.filter(p => p.type === 1);
    
    let battingOrder = [];
    
    // Openers (top 2 batsmen)
    const topBatsmen = [...batsmen, ...wicketkeepers].sort((a, b) => b.bat - a.bat);
    battingOrder.push(...topBatsmen.slice(0, 2));
    
    // Middle order (remaining batsmen + best all-rounders)
    const middleOrder = [...topBatsmen.slice(2), ...allrounders].sort((a, b) => b.bat - a.bat);
    battingOrder.push(...middleOrder.slice(0, 4));
    
    // Lower order (remaining all-rounders + best batting bowlers)
    const lowerOrder = [...allrounders.slice(2), ...bowlers].sort((a, b) => b.bat - a.bat);
    battingOrder.push(...lowerOrder);
    
    // Fill any remaining spots
    const remaining = playingXI.filter(p => !battingOrder.includes(p));
    battingOrder.push(...remaining);
    
    return battingOrder.slice(0, 11);
  }

  // Save game state to localStorage
  saveGameState() {
    const gameState = {
      season: this.season,
      teamAIProfiles: this.teamAIProfiles,
      teamSquads: this.teamSquads,
      teamFinances: this.teamFinances,
      pointsTable: this.pointsTable,
      seasonFixtures: this.seasonFixtures
    };
    localStorage.setItem('cricketManagementGame', JSON.stringify(gameState));
  }

  // Load game state from localStorage
  loadGameState() {
    const saved = localStorage.getItem('cricketManagementGame');
    if (saved) {
      const gameState = JSON.parse(saved);
      this.season = gameState.season;
      this.teamAIProfiles = gameState.teamAIProfiles;
      this.teamSquads = gameState.teamSquads;
      this.teamFinances = gameState.teamFinances;
      this.pointsTable = gameState.pointsTable;
      this.seasonFixtures = gameState.seasonFixtures || [];
      return true;
    }
    return false;
  }

  // Generate season fixtures - each team plays every other team twice (home and away)
  generateSeasonFixtures() {
    const fixtures = [];
    const teams = Array.from({length: 22}, (_, i) => i + 1);
    let matchId = 1;
    
    // First round: each team plays every other team once (home/away random)
    for (let i = 0; i < teams.length; i++) {
      for (let j = i + 1; j < teams.length; j++) {
        const homeTeam = teams[i];
        const awayTeam = teams[j];
        
        fixtures.push({
          matchId: `M${matchId.toString().padStart(3, '0')}`,
          round: Math.ceil(matchId / 11), // 11 matches per round (22 teams = 11 pairs)
          homeTeam: homeTeam,
          awayTeam: awayTeam,
          venue: `Stadium ${homeTeam}`,
          date: new Date(2028, 2, Math.ceil(matchId / 11) * 2), // March 2028, 2 days per round
          status: 'scheduled',
          result: null
        });
        matchId++;
      }
    }
    
    // Second round: reverse home/away for each fixture
    const firstRoundCount = fixtures.length;
    for (let i = 0; i < firstRoundCount; i++) {
      const originalMatch = fixtures[i];
      fixtures.push({
        matchId: `M${matchId.toString().padStart(3, '0')}`,
        round: Math.ceil(matchId / 11),
        homeTeam: originalMatch.awayTeam, // Swap home and away
        awayTeam: originalMatch.homeTeam,
        venue: `Stadium ${originalMatch.awayTeam}`,
        date: new Date(2028, 2, Math.ceil(matchId / 11) * 2),
        status: 'scheduled',
        result: null
      });
      matchId++;
    }
    
    this.seasonFixtures = fixtures;
    return fixtures;
  }
}

export default ManagementService;
