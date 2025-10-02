import React, { useState, useEffect, useContext } from 'react';
import { PlayerContext } from '../PlayerContex';
import { TeamContext } from '../TeamContext';
import ManagementService from '../services/managementService';
import styles from '../styles/teamSelector.module.css';

const TeamSelector = ({ userTeamId, onTeamSelected }) => {
  const { players } = useContext(PlayerContext);
  const { teams } = useContext(TeamContext);
  
  const [managementService] = useState(() => new ManagementService());
  const [selectedPlayers, setSelectedPlayers] = useState([]);
  const [availablePlayers, setAvailablePlayers] = useState([]);
  const [playingXI, setPlayingXI] = useState([]);
  const [captain, setCaptain] = useState(null);
  const [viceCaptain, setViceCaptain] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('rating');
  const [teamBalance, setTeamBalance] = useState({
    batsmen: 0,
    bowlers: 0,
    allRounders: 0,
    wicketKeepers: 0,
    overseas: 0
  });

  useEffect(() => {
    loadTeamSquad();
  }, [userTeamId]);

  useEffect(() => {
    updateTeamBalance();
  }, [playingXI]);

  const loadTeamSquad = () => {
    // Load team squad from management service
    const squad = managementService.teamSquads[userTeamId];
    if (squad && squad.players.length > 0) {
      setAvailablePlayers(squad.players);
      setPlayingXI(squad.playingXI || []);
      setCaptain(squad.captain);
      setViceCaptain(squad.viceCaptain);
    } else {
      // Fallback to all players if no squad exists
      setAvailablePlayers(players.filter(p => p.team_id === userTeamId));
    }
  };

  const updateTeamBalance = () => {
    const balance = {
      batsmen: playingXI.filter(p => p.type === 0).length,
      bowlers: playingXI.filter(p => p.type === 1).length,
      allRounders: playingXI.filter(p => p.type === 2).length,
      wicketKeepers: playingXI.filter(p => p.type === 3).length,
      overseas: playingXI.filter(p => p.overseas).length
    };
    setTeamBalance(balance);
  };

  const getPlayerTypeString = (type) => {
    const types = { 0: 'Batsman', 1: 'Bowler', 2: 'All-Rounder', 3: 'Wicket-Keeper' };
    return types[type] || 'Unknown';
  };

  const getPlayerRating = (player) => {
    return Math.round((player.bat + player.bowl) / 2);
  };

  const addToPlayingXI = (player) => {
    if (playingXI.length >= 11) {
      alert('Playing XI is full! Remove a player first.');
      return;
    }

    if (playingXI.find(p => p.id === player.id)) {
      alert('Player already in Playing XI!');
      return;
    }

    // Check overseas limit
    if (player.overseas && teamBalance.overseas >= 4) {
      alert('Maximum 4 overseas players allowed in Playing XI!');
      return;
    }

    setPlayingXI([...playingXI, player]);
  };

  const removeFromPlayingXI = (playerId) => {
    setPlayingXI(playingXI.filter(p => p.id !== playerId));
    
    // Remove captain/vice-captain if they're removed from XI
    if (captain === playerId) setCaptain(null);
    if (viceCaptain === playerId) setViceCaptain(null);
  };

  const setCaptainPlayer = (playerId) => {
    if (!playingXI.find(p => p.id === playerId)) {
      alert('Player must be in Playing XI to be captain!');
      return;
    }
    setCaptain(playerId);
    if (viceCaptain === playerId) setViceCaptain(null);
  };

  const setViceCaptainPlayer = (playerId) => {
    if (!playingXI.find(p => p.id === playerId)) {
      alert('Player must be in Playing XI to be vice-captain!');
      return;
    }
    if (captain === playerId) {
      alert('Captain cannot be vice-captain!');
      return;
    }
    setViceCaptain(playerId);
  };

  const autoSelectTeam = () => {
    const aiSelectedXI = managementService.selectPlayingXI(userTeamId);
    setPlayingXI(aiSelectedXI);
    
    // Auto-select captain (best batsman or all-rounder)
    const captainOptions = aiSelectedXI
      .filter(p => p.type === 0 || p.type === 2)
      .sort((a, b) => b.bat - a.bat);
    if (captainOptions.length > 0) {
      setCaptain(captainOptions[0].id);
    }

    // Auto-select vice-captain (second best option)
    if (captainOptions.length > 1) {
      setViceCaptain(captainOptions[1].id);
    }
  };

  const saveTeamSelection = () => {
    if (playingXI.length !== 11) {
      alert('Please select exactly 11 players for Playing XI!');
      return;
    }

    if (!captain) {
      alert('Please select a captain!');
      return;
    }

    if (!viceCaptain) {
      alert('Please select a vice-captain!');
      return;
    }

    // Validate team composition
    if (teamBalance.wicketKeepers === 0) {
      alert('At least 1 wicket-keeper is required!');
      return;
    }

    if (teamBalance.bowlers + teamBalance.allRounders < 5) {
      alert('At least 5 bowling options required!');
      return;
    }

    // Save to management service
    managementService.teamSquads[userTeamId] = {
      ...managementService.teamSquads[userTeamId],
      playingXI: playingXI,
      captain: captain,
      viceCaptain: viceCaptain
    };

    managementService.saveGameState();

    if (onTeamSelected) {
      onTeamSelected({
        playingXI: playingXI,
        captain: captain,
        viceCaptain: viceCaptain
      });
    }

    alert('Team selection saved successfully!');
  };

  const getFilteredPlayers = () => {
    let filtered = availablePlayers;

    // Filter by type
    if (filterType !== 'all') {
      const typeMap = { 'batsmen': 0, 'bowlers': 1, 'allrounders': 2, 'wicketkeepers': 3 };
      filtered = filtered.filter(p => p.type === typeMap[filterType]);
    }

    // Sort players
    switch (sortBy) {
      case 'rating':
        filtered.sort((a, b) => getPlayerRating(b) - getPlayerRating(a));
        break;
      case 'batting':
        filtered.sort((a, b) => b.bat - a.bat);
        break;
      case 'bowling':
        filtered.sort((a, b) => b.bowl - a.bowl);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return filtered;
  };

  const getTeamName = () => {
    const team = teams.find(t => t.id === userTeamId);
    return team ? team.name : `Team ${userTeamId}`;
  };

  const getBalanceStatus = () => {
    const issues = [];
    if (teamBalance.wicketKeepers === 0) issues.push('No wicket-keeper');
    if (teamBalance.bowlers + teamBalance.allRounders < 5) issues.push('Insufficient bowling');
    if (teamBalance.overseas > 4) issues.push('Too many overseas players');
    if (playingXI.length !== 11) issues.push(`${playingXI.length}/11 players selected`);
    
    return issues;
  };

  return (
    <div className={styles.teamSelector}>
      <div className={styles.header}>
        <h1>🏏 Team Selection - {getTeamName()}</h1>
        <div className={styles.headerActions}>
          <button onClick={autoSelectTeam} className={styles.autoSelectBtn}>
            🤖 AI Auto-Select
          </button>
          <button onClick={saveTeamSelection} className={styles.saveBtn}>
            💾 Save Team
          </button>
        </div>
      </div>

      <div className={styles.content}>
        {/* Team Balance Overview */}
        <div className={styles.teamBalance}>
          <h3>Team Balance</h3>
          <div className={styles.balanceGrid}>
            <div className={styles.balanceItem}>
              <span className={styles.balanceLabel}>Batsmen</span>
              <span className={styles.balanceValue}>{teamBalance.batsmen}</span>
            </div>
            <div className={styles.balanceItem}>
              <span className={styles.balanceLabel}>Bowlers</span>
              <span className={styles.balanceValue}>{teamBalance.bowlers}</span>
            </div>
            <div className={styles.balanceItem}>
              <span className={styles.balanceLabel}>All-Rounders</span>
              <span className={styles.balanceValue}>{teamBalance.allRounders}</span>
            </div>
            <div className={styles.balanceItem}>
              <span className={styles.balanceLabel}>Wicket-Keepers</span>
              <span className={styles.balanceValue}>{teamBalance.wicketKeepers}</span>
            </div>
            <div className={styles.balanceItem}>
              <span className={styles.balanceLabel}>Overseas</span>
              <span className={styles.balanceValue}>{teamBalance.overseas}/4</span>
            </div>
          </div>
          
          {getBalanceStatus().length > 0 && (
            <div className={styles.balanceIssues}>
              <h4>⚠️ Issues:</h4>
              <ul>
                {getBalanceStatus().map((issue, index) => (
                  <li key={index}>{issue}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className={styles.selectionArea}>
          {/* Player Pool */}
          <div className={styles.playerPool}>
            <div className={styles.poolHeader}>
              <h3>Available Players ({availablePlayers.length})</h3>
              <div className={styles.filters}>
                <select 
                  value={filterType} 
                  onChange={(e) => setFilterType(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="all">All Players</option>
                  <option value="batsmen">Batsmen</option>
                  <option value="bowlers">Bowlers</option>
                  <option value="allrounders">All-Rounders</option>
                  <option value="wicketkeepers">Wicket-Keepers</option>
                </select>
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="rating">Overall Rating</option>
                  <option value="batting">Batting</option>
                  <option value="bowling">Bowling</option>
                  <option value="name">Name</option>
                </select>
              </div>
            </div>
            
            <div className={styles.playerList}>
              {getFilteredPlayers().map(player => (
                <div key={player.id} className={styles.playerCard}>
                  <div className={styles.playerInfo}>
                    <h4>{player.name}</h4>
                    <span className={styles.playerType}>{getPlayerTypeString(player.type)}</span>
                    {player.overseas && <span className={styles.overseasTag}>OS</span>}
                  </div>
                  <div className={styles.playerStats}>
                    <div className={styles.statItem}>
                      <span>BAT</span>
                      <span>{player.bat}</span>
                    </div>
                    <div className={styles.statItem}>
                      <span>BOWL</span>
                      <span>{player.bowl}</span>
                    </div>
                    <div className={styles.statItem}>
                      <span>RATING</span>
                      <span>{getPlayerRating(player)}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => addToPlayingXI(player)}
                    className={styles.addBtn}
                    disabled={playingXI.find(p => p.id === player.id)}
                  >
                    {playingXI.find(p => p.id === player.id) ? '✓ Selected' : '+ Add'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Playing XI */}
          <div className={styles.playingXI}>
            <h3>Playing XI ({playingXI.length}/11)</h3>
            <div className={styles.xiList}>
              {playingXI.map((player, index) => (
                <div key={player.id} className={styles.xiCard}>
                  <div className={styles.xiPosition}>{index + 1}</div>
                  <div className={styles.xiPlayerInfo}>
                    <h4>{player.name}</h4>
                    <span className={styles.xiPlayerType}>{getPlayerTypeString(player.type)}</span>
                    {player.overseas && <span className={styles.xiOverseasTag}>OS</span>}
                  </div>
                  <div className={styles.xiStats}>
                    <span>BAT: {player.bat}</span>
                    <span>BOWL: {player.bowl}</span>
                  </div>
                  <div className={styles.xiActions}>
                    <button 
                      onClick={() => setCaptainPlayer(player.id)}
                      className={`${styles.roleBtn} ${captain === player.id ? styles.activeRole : ''}`}
                    >
                      {captain === player.id ? '👑 C' : 'C'}
                    </button>
                    <button 
                      onClick={() => setViceCaptainPlayer(player.id)}
                      className={`${styles.roleBtn} ${viceCaptain === player.id ? styles.activeRole : ''}`}
                    >
                      {viceCaptain === player.id ? '🥈 VC' : 'VC'}
                    </button>
                    <button 
                      onClick={() => removeFromPlayingXI(player.id)}
                      className={styles.removeBtn}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              
              {/* Empty slots */}
              {Array.from({length: 11 - playingXI.length}, (_, index) => (
                <div key={`empty-${index}`} className={styles.emptySlot}>
                  <span>Empty Slot {playingXI.length + index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamSelector;
