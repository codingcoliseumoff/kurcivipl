import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayerContext } from '../PlayerContex';
import { TeamContext } from '../TeamContext';
import ManagementService from '../services/managementService';
import AuctionService from '../services/auctionService';
import styles from '../styles/management.module.css';

const ManagementDashboard = ({ userTeamId = 1 }) => {
  const { players } = useContext(PlayerContext);
  const { teams } = useContext(TeamContext);
  const navigate = useNavigate();
  
  const [managementService] = useState(() => new ManagementService());
  const [auctionService] = useState(() => new AuctionService(managementService));
  const [currentView, setCurrentView] = useState('overview');
  const [userTeam, setUserTeam] = useState(null);
  const [seasonData, setSeasonData] = useState(null);
  const [teamFinances, setTeamFinances] = useState(null);
  const [teamSquad, setTeamSquad] = useState(null);
  const [pointsTable, setPointsTable] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [gamePhase, setGamePhase] = useState('auction');

  useEffect(() => {
    initializeDashboard();
  }, [userTeamId]);

  const initializeDashboard = () => {
    // Load or initialize game state
    const loaded = managementService.loadGameState();
    if (!loaded) {
      managementService.generateSeasonFixtures();
      managementService.saveGameState();
    }

    if (userTeamId) {
      // Set user team data
      const team = teams.find(t => t.id === userTeamId);
      setUserTeam(team);
      setTeamFinances(managementService.teamFinances[userTeamId]);
      setTeamSquad(managementService.teamSquads[userTeamId]);
      updateUpcomingMatches();
    }
    
    setSeasonData(managementService.season);
    setGamePhase(managementService.season.phase);
    
    // Update points table
    updatePointsTable();
  };

  const updatePointsTable = () => {
    const table = Object.values(managementService.pointsTable)
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return b.netRunRate - a.netRunRate;
      })
      .map((team, index) => ({ ...team, position: index + 1 }));
    
    setPointsTable(table.slice(0, 10)); // Top 10 teams
  };

  const updateUpcomingMatches = () => {
    if (userTeamId) {
      const upcoming = managementService.seasonFixtures
        .filter(match => match.status === 'scheduled' && 
          (match.homeTeam === userTeamId || match.awayTeam === userTeamId))
        .slice(0, 5);
      setUpcomingMatches(upcoming);
    }
  };

  const startAuction = () => {
    // Save the user team ID for the auction
    localStorage.setItem('selectedUserTeam', userTeamId.toString());
    // Navigate to the actual auction route
    navigate('/auction');
  };

  const startSeason = () => {
    managementService.season.phase = 'league';
    setGamePhase('league');
    managementService.saveGameState();
    setCurrentView('overview');
  };

  const formatCurrency = (amount) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(1)}Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    } else {
      return `₹${amount.toLocaleString()}`;
    }
  };

  const getTeamName = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.fullName : `Team ${teamId}`;
  };

  const getPlayerTypeString = (type) => {
    const types = { 0: 'Batsman', 1: 'Bowler', 2: 'All-Rounder', 3: 'Wicket-Keeper' };
    return types[type] || 'Unknown';
  };

  const selectPlayingXI = () => {
    const playingXI = managementService.selectPlayingXI(userTeamId);
    const updatedSquad = { ...teamSquad, playingXI };
    managementService.teamSquads[userTeamId] = updatedSquad;
    setTeamSquad(updatedSquad);
    managementService.saveGameState();
  };

  const renderOverview = () => (
    <div className={styles.overview}>
      <div className={styles.dashboardGrid}>
        {/* Team Summary Card */}
        <div className={styles.summaryCard}>
          <h3>🏏 {userTeam?.name || 'Your Team'}</h3>
          <div className={styles.teamStats}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Squad Size</span>
              <span className={styles.statValue}>{teamSquad?.players?.length || 0}/25</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Budget Remaining</span>
              <span className={styles.statValue}>{formatCurrency(teamFinances?.remainingBudget || 0)}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Season Phase</span>
              <span className={styles.statValue}>{gamePhase.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.actionsCard}>
          <h3>⚡ Quick Actions</h3>
          <div className={styles.actionButtons}>
            {gamePhase === 'auction' && (
              <button onClick={startAuction} className={styles.actionButton}>
                🏛️ Enter Auction
              </button>
            )}
            {gamePhase === 'league' && (
              <>
                <button onClick={selectPlayingXI} className={styles.actionButton}>
                  👥 Select Playing XI
                </button>
                <button onClick={() => setCurrentView('squad')} className={styles.actionButton}>
                  📋 Manage Squad
                </button>
              </>
            )}
            <button onClick={() => setCurrentView('finances')} className={styles.actionButton}>
              💰 View Finances
            </button>
            <button onClick={() => setCurrentView('statistics')} className={styles.actionButton}>
              📊 Statistics
            </button>
          </div>
        </div>

        {/* Points Table Preview */}
        <div className={styles.pointsTableCard}>
          <h3>🏆 Points Table (Top 10)</h3>
          <div className={styles.tableContainer}>
            <table className={styles.pointsTable}>
              <thead>
                <tr>
                  <th>Pos</th>
                  <th>Team</th>
                  <th>M</th>
                  <th>W</th>
                  <th>L</th>
                  <th>Pts</th>
                  <th>NRR</th>
                </tr>
              </thead>
              <tbody>
                {pointsTable.map((team, index) => (
                  <tr key={team.teamId} className={team.teamId === userTeamId ? styles.userTeamRow : ''}>
                    <td>{team.position}</td>
                    <td className={styles.teamName}>
                      {team.position === 1 && '👑'} {getTeamName(team.teamId)}
                    </td>
                    <td>{team.matches}</td>
                    <td>{team.wins}</td>
                    <td>{team.losses}</td>
                    <td>{team.points}</td>
                    <td>{team.netRunRate.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Matches */}
        <div className={styles.matchesCard}>
          <h3>📅 Upcoming Matches</h3>
          <div className={styles.matchesList}>
            {upcomingMatches.length > 0 ? upcomingMatches.map((match, index) => (
              <div key={match.matchId} className={styles.matchItem}>
                <div className={styles.matchTeams}>
                  <span className={match.homeTeam === userTeamId ? styles.userTeam : ''}>
                    {getTeamName(match.homeTeam)}
                  </span>
                  <span className={styles.vs}>vs</span>
                  <span className={match.awayTeam === userTeamId ? styles.userTeam : ''}>
                    {getTeamName(match.awayTeam)}
                  </span>
                </div>
                <div className={styles.matchDetails}>
                  <span>Round {match.round}</span>
                  <span>{new Date(match.date).toLocaleDateString()}</span>
                </div>
              </div>
            )) : (
              <p className={styles.noMatches}>No upcoming matches scheduled</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSquad = () => (
    <div className={styles.squadView}>
      <div className={styles.squadHeader}>
        <h2>👥 Squad Management</h2>
        <div className={styles.squadStats}>
          <span>Players: {teamSquad?.players?.length || 0}/25</span>
          <span>Playing XI: {teamSquad?.playingXI?.length || 0}/11</span>
          <span>Overseas: {teamSquad?.players?.filter(p => p.overseas).length || 0}/8</span>
        </div>
      </div>

      <div className={styles.squadTabs}>
        <button className={styles.tabActive}>All Players</button>
        <button>Playing XI</button>
        <button>Bench</button>
      </div>

      <div className={styles.playersGrid}>
        {teamSquad?.players?.map(player => (
          <div key={player.id} className={styles.playerCard}>
            <div className={styles.playerHeader}>
              <h4>{player.name}</h4>
              {player.overseas && <span className={styles.overseasTag}>OS</span>}
            </div>
            <div className={styles.playerInfo}>
              <span className={styles.playerType}>{getPlayerTypeString(player.type)}</span>
              <span className={styles.playerPrice}>{formatCurrency(player.soldPrice || 0)}</span>
            </div>
            <div className={styles.playerStats}>
              <div className={styles.statBar}>
                <span>BAT</span>
                <div className={styles.statFill} style={{width: `${player.bat}%`}}></div>
                <span>{player.bat}</span>
              </div>
              <div className={styles.statBar}>
                <span>BOWL</span>
                <div className={styles.statFill} style={{width: `${player.bowl}%`}}></div>
                <span>{player.bowl}</span>
              </div>
            </div>
          </div>
        )) || <p className={styles.noPlayers}>No players in squad</p>}
      </div>
    </div>
  );

  const renderFinances = () => (
    <div className={styles.financesView}>
      <h2>💰 Financial Overview</h2>
      <div className={styles.financesGrid}>
        <div className={styles.budgetCard}>
          <h3>Budget Summary</h3>
          <div className={styles.budgetDetails}>
            <div className={styles.budgetItem}>
              <span>Total Budget</span>
              <span>{formatCurrency(teamFinances?.totalBudget || 0)}</span>
            </div>
            <div className={styles.budgetItem}>
              <span>Spent Amount</span>
              <span>{formatCurrency(teamFinances?.spentAmount || 0)}</span>
            </div>
            <div className={styles.budgetItem}>
              <span>Remaining Budget</span>
              <span className={styles.remaining}>{formatCurrency(teamFinances?.remainingBudget || 0)}</span>
            </div>
          </div>
        </div>

        <div className={styles.revenueCard}>
          <h3>Revenue Streams</h3>
          <div className={styles.revenueList}>
            <div className={styles.revenueItem}>
              <span>Sponsorship</span>
              <span>{formatCurrency(teamFinances?.revenue?.sponsorship || 0)}</span>
            </div>
            <div className={styles.revenueItem}>
              <span>Ticket Sales</span>
              <span>{formatCurrency(teamFinances?.revenue?.ticketSales || 0)}</span>
            </div>
            <div className={styles.revenueItem}>
              <span>Merchandise</span>
              <span>{formatCurrency(teamFinances?.revenue?.merchandise || 0)}</span>
            </div>
          </div>
        </div>

        <div className={styles.expensesCard}>
          <h3>Expenses</h3>
          <div className={styles.expensesList}>
            <div className={styles.expenseItem}>
              <span>Player Salaries</span>
              <span>{formatCurrency(teamFinances?.expenses?.playerSalaries || 0)}</span>
            </div>
            <div className={styles.expenseItem}>
              <span>Support Staff</span>
              <span>{formatCurrency(teamFinances?.expenses?.supportStaff || 0)}</span>
            </div>
            <div className={styles.expenseItem}>
              <span>Facilities</span>
              <span>{formatCurrency(teamFinances?.expenses?.facilities || 0)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // If no team is selected, show message to select team first
  if (!userTeamId) {
    return (
      <div className={styles.managementDashboard}>
        <div className={styles.noTeamSelected}>
          <h1>🏏 Cricket Management 2028</h1>
          <div className={styles.noTeamMessage}>
            <h2>No Team Selected</h2>
            <p>Please select your team first by going to the Auction Room.</p>
            <a href="/auction" className={styles.selectTeamButton}>
              🏛️ Go to Auction & Select Team
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.managementDashboard}>
      {/* Navigation Header */}
      <div className={styles.dashboardHeader}>
        <h1>🏏 Cricket Management 2028</h1>
        <nav className={styles.dashboardNav}>
          <button 
            onClick={() => setCurrentView('overview')}
            className={currentView === 'overview' ? styles.navActive : styles.navButton}
          >
            🏠 Overview
          </button>
          <button 
            onClick={() => setCurrentView('squad')}
            className={currentView === 'squad' ? styles.navActive : styles.navButton}
          >
            👥 Squad
          </button>
          <button 
            onClick={() => setCurrentView('finances')}
            className={currentView === 'finances' ? styles.navActive : styles.navButton}
          >
            💰 Finances
          </button>
          <button 
            onClick={() => setCurrentView('statistics')}
            className={currentView === 'statistics' ? styles.navActive : styles.navButton}
          >
            📊 Stats
          </button>
          {gamePhase === 'auction' && (
            <button 
              onClick={startAuction}
              className={styles.auctionButton}
            >
              🏛️ Auction
            </button>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <div className={styles.dashboardContent}>
        {currentView === 'overview' && renderOverview()}
        {currentView === 'squad' && renderSquad()}
        {currentView === 'finances' && renderFinances()}
        {currentView === 'statistics' && (
          <div className={styles.statisticsView}>
            <h2>📊 Statistics</h2>
            <p>Statistics view coming soon...</p>
          </div>
        )}
      </div>

      {/* Season Progress */}
      <div className={styles.seasonProgress}>
        <div className={styles.progressHeader}>
          <span>Season 2028 - {gamePhase.toUpperCase()}</span>
          {gamePhase === 'league' && (
            <span>Round {seasonData?.currentRound || 1} of {seasonData?.totalRounds || 14}</span>
          )}
        </div>
        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{
              width: gamePhase === 'auction' ? '10%' : 
                     gamePhase === 'league' ? `${((seasonData?.currentRound || 1) / (seasonData?.totalRounds || 14)) * 80 + 10}%` : 
                     '100%'
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ManagementDashboard;
