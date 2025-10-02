// CSV Service for managing player statistics
class CSVService {
  constructor() {
    this.RUNS_KEY = 'player_runs_stats';
    this.WICKETS_KEY = 'player_wickets_stats';
  }

  // Initialize CSV data structure
  initializeData() {
    if (!localStorage.getItem(this.RUNS_KEY)) {
      localStorage.setItem(this.RUNS_KEY, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.WICKETS_KEY)) {
      localStorage.setItem(this.WICKETS_KEY, JSON.stringify([]));
    }
  }

  // Save runs scored by a player when they get out
  savePlayerRuns(playerId, playerName, teamId, runsScored, ballsFaced, matchId = null) {
    this.initializeData();
    
    const runsData = JSON.parse(localStorage.getItem(this.RUNS_KEY));
    
    const newEntry = {
      id: Date.now() + Math.random(), // Unique ID
      playerId,
      playerName,
      teamId,
      runsScored,
      ballsFaced,
      strikeRate: ballsFaced > 0 ? ((runsScored / ballsFaced) * 100).toFixed(2) : 0,
      matchId: matchId || Date.now(),
      timestamp: new Date().toISOString()
    };
    
    runsData.push(newEntry);
    localStorage.setItem(this.RUNS_KEY, JSON.stringify(runsData));
    
    return newEntry;
  }

  // Save wicket taken by a bowler
  savePlayerWicket(bowlerId, bowlerName, teamId, batsmanId, batsmanName, matchId = null) {
    this.initializeData();
    
    const wicketsData = JSON.parse(localStorage.getItem(this.WICKETS_KEY));
    
    const newEntry = {
      id: Date.now() + Math.random(), // Unique ID
      bowlerId,
      bowlerName,
      teamId,
      batsmanId,
      batsmanName,
      matchId: matchId || Date.now(),
      timestamp: new Date().toISOString()
    };
    
    wicketsData.push(newEntry);
    localStorage.setItem(this.WICKETS_KEY, JSON.stringify(wicketsData));
    
    return newEntry;
  }

  // Get top run scorers (Orange Cap)
  getTopRunScorers(limit = 10) {
    this.initializeData();
    
    const runsData = JSON.parse(localStorage.getItem(this.RUNS_KEY));
    
    // Group by player and calculate total stats
    const playerStats = {};
    
    runsData.forEach(entry => {
      if (!playerStats[entry.playerId]) {
        playerStats[entry.playerId] = {
          playerId: entry.playerId,
          playerName: entry.playerName,
          teamId: entry.teamId,
          totalRuns: 0,
          totalBalls: 0,
          innings: 0,
          highestScore: 0
        };
      }
      
      const player = playerStats[entry.playerId];
      player.totalRuns += entry.runsScored;
      player.totalBalls += entry.ballsFaced;
      player.innings += 1;
      player.highestScore = Math.max(player.highestScore, entry.runsScored);
    });
    
    // Convert to array and calculate averages
    const playersArray = Object.values(playerStats).map(player => ({
      ...player,
      average: player.innings > 0 ? (player.totalRuns / player.innings).toFixed(2) : 0,
      strikeRate: player.totalBalls > 0 ? ((player.totalRuns / player.totalBalls) * 100).toFixed(2) : 0
    }));
    
    // Sort by total runs (descending) and return top performers
    return playersArray
      .sort((a, b) => b.totalRuns - a.totalRuns)
      .slice(0, limit);
  }

  // Get top wicket takers (Purple Cap)
  getTopWicketTakers(limit = 10) {
    this.initializeData();
    
    const wicketsData = JSON.parse(localStorage.getItem(this.WICKETS_KEY));
    
    // Group by bowler and calculate total wickets
    const bowlerStats = {};
    
    wicketsData.forEach(entry => {
      if (!bowlerStats[entry.bowlerId]) {
        bowlerStats[entry.bowlerId] = {
          bowlerId: entry.bowlerId,
          bowlerName: entry.bowlerName,
          teamId: entry.teamId,
          totalWickets: 0,
          matches: new Set()
        };
      }
      
      bowlerStats[entry.bowlerId].totalWickets += 1;
      bowlerStats[entry.bowlerId].matches.add(entry.matchId);
    });
    
    // Convert to array and add match count
    const bowlersArray = Object.values(bowlerStats).map(bowler => ({
      ...bowler,
      matchesPlayed: bowler.matches.size,
      wicketsPerMatch: bowler.matches.size > 0 ? (bowler.totalWickets / bowler.matches.size).toFixed(2) : 0
    }));
    
    // Remove the Set object before returning
    bowlersArray.forEach(bowler => delete bowler.matches);
    
    // Sort by total wickets (descending) and return top performers
    return bowlersArray
      .sort((a, b) => b.totalWickets - a.totalWickets)
      .slice(0, limit);
  }

  // Get all runs data
  getAllRunsData() {
    this.initializeData();
    return JSON.parse(localStorage.getItem(this.RUNS_KEY));
  }

  // Get all wickets data
  getAllWicketsData() {
    this.initializeData();
    return JSON.parse(localStorage.getItem(this.WICKETS_KEY));
  }

  // Clear all data (for testing/reset purposes)
  clearAllData() {
    localStorage.removeItem(this.RUNS_KEY);
    localStorage.removeItem(this.WICKETS_KEY);
  }

  // Reset only runs statistics
  resetRunsStats() {
    localStorage.removeItem(this.RUNS_KEY);
    this.initializeData();
  }

  // Reset only wickets statistics  
  resetWicketsStats() {
    localStorage.removeItem(this.WICKETS_KEY);
    this.initializeData();
  }

  // Reset all statistics with confirmation
  resetAllStats() {
    this.clearAllData();
    this.initializeData();
  }

  // Export data as CSV string
  exportRunsToCSV() {
    const data = this.getAllRunsData();
    if (data.length === 0) return '';
    
    const headers = ['Player ID', 'Player Name', 'Team ID', 'Runs Scored', 'Balls Faced', 'Strike Rate', 'Match ID', 'Timestamp'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        row.playerId,
        `"${row.playerName}"`,
        row.teamId,
        row.runsScored,
        row.ballsFaced,
        row.strikeRate,
        row.matchId,
        `"${row.timestamp}"`
      ].join(','))
    ].join('\n');
    
    return csvContent;
  }

  exportWicketsToCSV() {
    const data = this.getAllWicketsData();
    if (data.length === 0) return '';
    
    const headers = ['Bowler ID', 'Bowler Name', 'Team ID', 'Batsman ID', 'Batsman Name', 'Match ID', 'Timestamp'];
    const csvContent = [
      headers.join(','),
      ...data.map(row => [
        row.bowlerId,
        `"${row.bowlerName}"`,
        row.teamId,
        row.batsmanId,
        `"${row.batsmanName}"`,
        row.matchId,
        `"${row.timestamp}"`
      ].join(','))
    ].join('\n');
    
    return csvContent;
  }
}

export default new CSVService();
