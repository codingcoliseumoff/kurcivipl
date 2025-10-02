// Management CSV Service - Enhanced CSV operations for cricket management game
// Integrates with existing CSV system and adds management-specific functionality

class ManagementCSVService {
  constructor() {
    this.csvFiles = {
      player: 'player.csv',
      ptable: 'ptable.csv',
      auction: 'auction_results.csv',
      squads: 'team_squads.csv',
      finances: 'team_finances.csv',
      matches: 'season_matches.csv'
    };
  }

  // Create CSV content from data array
  createCSVContent(data, headers) {
    if (!data || data.length === 0) return '';
    
    const csvHeaders = headers || Object.keys(data[0]);
    const csvRows = data.map(row => 
      csvHeaders.map(header => {
        const value = row[header] || '';
        // Escape quotes and wrap in quotes if contains comma
        return typeof value === 'string' && (value.includes(',') || value.includes('"')) 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
      }).join(',')
    );
    
    return [csvHeaders.join(','), ...csvRows].join('\n');
  }

  // Download CSV file
  async downloadCSV(data, filename, headers = null) {
    try {
      const csvContent = this.createCSVContent(data, headers);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      console.error('Error downloading CSV:', error);
      return false;
    }
  }

  // Save auction results to CSV
  async saveAuctionResults(soldPlayers, teamNames) {
    const auctionData = soldPlayers.map(sale => ({
      'Player ID': sale.player.id,
      'Player Name': sale.player.name,
      'Team ID': sale.team,
      'Team Name': teamNames[sale.team] || `Team ${sale.team}`,
      'Category': sale.category,
      'Base Price': sale.player.basePrice,
      'Final Price': sale.price,
      'Batting Rating': sale.player.bat,
      'Bowling Rating': sale.player.bowl,
      'Player Type': this.getPlayerTypeString(sale.player.type),
      'Overseas': sale.player.overseas ? 'Yes' : 'No',
      'Auction Date': new Date().toISOString().split('T')[0]
    }));

    return await this.downloadCSV(auctionData, 'auction_results_2028.csv');
  }

  // Save team squads to CSV
  async saveTeamSquads(teamSquads, teamNames) {
    const squadData = [];
    
    Object.entries(teamSquads).forEach(([teamId, squad]) => {
      squad.players.forEach(player => {
        squadData.push({
          'Team ID': teamId,
          'Team Name': teamNames[teamId] || `Team ${teamId}`,
          'Player ID': player.id,
          'Player Name': player.name,
          'Player Type': this.getPlayerTypeString(player.type),
          'Batting Rating': player.bat,
          'Bowling Rating': player.bowl,
          'Price Paid': player.soldPrice || 0,
          'Overseas': player.overseas ? 'Yes' : 'No',
          'Captain': squad.captain === player.id ? 'Yes' : 'No',
          'Vice Captain': squad.viceCaptain === player.id ? 'Yes' : 'No',
          'Playing XI': squad.playingXI?.includes(player) ? 'Yes' : 'No'
        });
      });
    });

    return await this.downloadCSV(squadData, 'team_squads_2028.csv');
  }

  // Save team finances to CSV
  async saveTeamFinances(teamFinances, teamNames) {
    const financeData = Object.entries(teamFinances).map(([teamId, finance]) => ({
      'Team ID': teamId,
      'Team Name': teamNames[teamId] || `Team ${teamId}`,
      'Total Budget': finance.totalBudget,
      'Remaining Budget': finance.remainingBudget,
      'Spent Amount': finance.spentAmount,
      'Retention Spent': finance.retentionSpent,
      'Sponsorship Revenue': finance.revenue.sponsorship,
      'Ticket Sales': finance.revenue.ticketSales,
      'Merchandise Revenue': finance.revenue.merchandise,
      'Prize Winnings': finance.revenue.prizeWinnings,
      'Player Salaries': finance.expenses.playerSalaries,
      'Support Staff': finance.expenses.supportStaff,
      'Facilities': finance.expenses.facilities,
      'Travel': finance.expenses.travel,
      'Last Updated': new Date().toISOString()
    }));

    return await this.downloadCSV(financeData, 'team_finances_2028.csv');
  }

  // Save season fixtures to CSV
  async saveSeasonFixtures(fixtures, teamNames) {
    const fixtureData = fixtures.map(match => ({
      'Match ID': match.matchId,
      'Round': match.round,
      'Home Team ID': match.homeTeam,
      'Home Team': teamNames[match.homeTeam] || `Team ${match.homeTeam}`,
      'Away Team ID': match.awayTeam,
      'Away Team': teamNames[match.awayTeam] || `Team ${match.awayTeam}`,
      'Venue': match.venue,
      'Date': new Date(match.date).toISOString().split('T')[0],
      'Status': match.status,
      'Winner': match.result?.winner || '',
      'Margin': match.result?.margin || '',
      'Home Score': match.result?.homeScore || '',
      'Away Score': match.result?.awayScore || ''
    }));

    return await this.downloadCSV(fixtureData, 'season_fixtures_2028.csv');
  }

  // Update existing player.csv with management data
  async updatePlayerCSV(players, teamNames) {
    const playerData = players.map(player => ({
      'Player': player.name,
      'Team_ID': player.currentTeam || player.team_id,
      'Team_Name': teamNames[player.currentTeam || player.team_id] || '',
      'Runs': 0, // Will be updated during matches
      'Wickets': 0, // Will be updated during matches
      'Matches': 0, // Will be updated during matches
      'Batting_Rating': player.bat,
      'Bowling_Rating': player.bowl,
      'Player_Type': this.getPlayerTypeString(player.type),
      'Overseas': player.overseas ? 'Yes' : 'No',
      'Auction_Price': player.soldPrice || 0,
      'Base_Price': player.basePrice || 0
    }));

    // Store in localStorage as backup (following existing pattern)
    localStorage.setItem('playerCSVData', JSON.stringify(playerData));
    
    return await this.downloadCSV(playerData, 'player.csv');
  }

  // Update existing ptable.csv with management data
  async updatePointsTableCSV(pointsTable, teamNames, teamLogos) {
    const tableData = Object.values(pointsTable).map(team => ({
      'Team': teamNames[team.teamId] || `Team ${team.teamId}`,
      'Team_ID': team.teamId,
      'image_url': teamLogos[team.teamId] || `teams/Team${team.teamId}.png`,
      'Matches': team.matches,
      'Wins': team.wins,
      'Losses': team.losses,
      'No_Result': team.noResult,
      'Points': team.points,
      'Net_Run_Rate': team.netRunRate.toFixed(3),
      'Runs_Scored': team.runsScored,
      'Balls_Faced': team.ballsFaced,
      'Runs_Conceded': team.runsConceded,
      'Balls_Bowled': team.ballsBowled,
      'Recent_Form': team.recentForm.join(''),
      'Position': team.position
    }));

    // Store in localStorage as backup (following existing pattern)
    localStorage.setItem('ptableCSVData', JSON.stringify(tableData));
    
    return await this.downloadCSV(tableData, 'ptable.csv');
  }

  // Save match results to CSV
  async saveMatchResults(matchResults, teamNames) {
    const resultsData = matchResults.map(match => ({
      'Match ID': match.matchId,
      'Date': new Date(match.date).toISOString().split('T')[0],
      'Home Team': teamNames[match.homeTeam] || `Team ${match.homeTeam}`,
      'Away Team': teamNames[match.awayTeam] || `Team ${match.awayTeam}`,
      'Venue': match.venue,
      'Toss Winner': teamNames[match.tossWinner] || '',
      'Toss Decision': match.tossDecision || '',
      'First Innings Score': match.firstInningsScore || '',
      'Second Innings Score': match.secondInningsScore || '',
      'Winner': teamNames[match.winner] || '',
      'Margin': match.margin || '',
      'Player of Match': match.playerOfMatch || '',
      'Match Status': match.status
    }));

    return await this.downloadCSV(resultsData, 'match_results_2028.csv');
  }

  // Save player performance data to CSV
  async savePlayerPerformance(performances, teamNames) {
    const performanceData = performances.map(perf => ({
      'Match ID': perf.matchId,
      'Player ID': perf.playerId,
      'Player Name': perf.playerName,
      'Team': teamNames[perf.teamId] || `Team ${perf.teamId}`,
      'Runs Scored': perf.runs || 0,
      'Balls Faced': perf.ballsFaced || 0,
      'Fours': perf.fours || 0,
      'Sixes': perf.sixes || 0,
      'Strike Rate': perf.strikeRate || 0,
      'Overs Bowled': perf.oversBowled || 0,
      'Runs Conceded': perf.runsConceded || 0,
      'Wickets Taken': perf.wickets || 0,
      'Economy Rate': perf.economyRate || 0,
      'Catches': perf.catches || 0,
      'Stumpings': perf.stumpings || 0,
      'Run Outs': perf.runOuts || 0,
      'Match Date': new Date(perf.date).toISOString().split('T')[0]
    }));

    return await this.downloadCSV(performanceData, 'player_performance_2028.csv');
  }

  // Read CSV file (for importing data)
  async readCSVFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const csv = e.target.result;
          const lines = csv.split('\n');
          const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
          const data = [];

          for (let i = 1; i < lines.length; i++) {
            if (lines[i].trim()) {
              const values = this.parseCSVLine(lines[i]);
              const row = {};
              headers.forEach((header, index) => {
                row[header] = values[index] || '';
              });
              data.push(row);
            }
          }
          resolve({ headers, data });
        } catch (error) {
          reject(error);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  // Parse CSV line handling quotes and commas
  parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  // Helper method to get player type string
  getPlayerTypeString(type) {
    const types = { 0: 'Batsman', 1: 'Bowler', 2: 'All-Rounder', 3: 'Wicket-Keeper' };
    return types[type] || 'Unknown';
  }

  // Export all management data
  async exportAllData(managementService, teamNames, teamLogos) {
    try {
      const exports = [];
      
      // Export auction results if available
      const auctionState = managementService.auctionService?.getAuctionState();
      if (auctionState?.soldPlayers?.length > 0) {
        exports.push(this.saveAuctionResults(auctionState.soldPlayers, teamNames));
      }

      // Export team squads
      exports.push(this.saveTeamSquads(managementService.teamSquads, teamNames));

      // Export team finances
      exports.push(this.saveTeamFinances(managementService.teamFinances, teamNames));

      // Export season fixtures
      exports.push(this.saveSeasonFixtures(managementService.seasonFixtures, teamNames));

      // Export points table
      exports.push(this.updatePointsTableCSV(managementService.pointsTable, teamNames, teamLogos));

      // Wait for all exports to complete
      const results = await Promise.all(exports);
      
      return results.every(result => result === true);
    } catch (error) {
      console.error('Error exporting all data:', error);
      return false;
    }
  }

  // Import team data from CSV
  async importTeamData(csvData, dataType) {
    try {
      switch (dataType) {
        case 'squads':
          return this.importSquadData(csvData);
        case 'finances':
          return this.importFinanceData(csvData);
        case 'fixtures':
          return this.importFixtureData(csvData);
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }
    } catch (error) {
      console.error('Error importing team data:', error);
      return null;
    }
  }

  importSquadData(csvData) {
    const squads = {};
    csvData.data.forEach(row => {
      const teamId = parseInt(row['Team ID']);
      if (!squads[teamId]) {
        squads[teamId] = { players: [], captain: null, viceCaptain: null, playingXI: [] };
      }
      
      const player = {
        id: parseInt(row['Player ID']),
        name: row['Player Name'],
        type: this.getPlayerTypeFromString(row['Player Type']),
        bat: parseInt(row['Batting Rating']),
        bowl: parseInt(row['Bowling Rating']),
        soldPrice: parseInt(row['Price Paid']),
        overseas: row['Overseas'] === 'Yes',
        currentTeam: teamId
      };
      
      squads[teamId].players.push(player);
      
      if (row['Captain'] === 'Yes') squads[teamId].captain = player.id;
      if (row['Vice Captain'] === 'Yes') squads[teamId].viceCaptain = player.id;
      if (row['Playing XI'] === 'Yes') squads[teamId].playingXI.push(player);
    });
    
    return squads;
  }

  getPlayerTypeFromString(typeString) {
    const types = { 'Batsman': 0, 'Bowler': 1, 'All-Rounder': 2, 'Wicket-Keeper': 3 };
    return types[typeString] || 0;
  }

  // Generate comprehensive season report
  async generateSeasonReport(managementService, teamNames) {
    const reportData = {
      seasonSummary: {
        year: managementService.season.year,
        phase: managementService.season.phase,
        currentRound: managementService.season.currentRound,
        totalRounds: managementService.season.totalRounds,
        totalMatches: managementService.seasonFixtures.length,
        completedMatches: managementService.seasonFixtures.filter(m => m.status === 'completed').length
      },
      topPerformers: {
        // This would be populated from actual match data
        topRunScorer: { name: 'TBD', runs: 0, team: '' },
        topWicketTaker: { name: 'TBD', wickets: 0, team: '' },
        mostValuablePlayer: { name: 'TBD', points: 0, team: '' }
      },
      teamStandings: Object.values(managementService.pointsTable)
        .sort((a, b) => b.points - a.points || b.netRunRate - a.netRunRate)
        .map((team, index) => ({
          position: index + 1,
          team: teamNames[team.teamId],
          matches: team.matches,
          wins: team.wins,
          losses: team.losses,
          points: team.points,
          nrr: team.netRunRate.toFixed(3)
        }))
    };

    return await this.downloadCSV([reportData.seasonSummary], 'season_report_2028.csv');
  }
}

export default ManagementCSVService;
