import React, { useState, useContext } from 'react';
import { TeamContext } from '../TeamContext';
import styles from '../styles/teamSelection.module.css';

const TeamSelection = ({ onTeamSelected }) => {
  const { teams } = useContext(TeamContext);
  const [selectedTeam, setSelectedTeam] = useState(null);

  const handleTeamSelect = (teamId) => {
    setSelectedTeam(teamId);
  };

  const confirmSelection = () => {
    if (selectedTeam && onTeamSelected) {
      onTeamSelected(selectedTeam);
    }
  };

  const getTeamFullName = (teamId) => {
    const teamNames = {
      1: 'Chennai Super Kings',
      2: 'Delhi Capitals', 
      3: 'Gujarat Titans',
      4: 'Kolkata Knight Riders',
      5: 'Lucknow Super Giants',
      6: 'Mumbai Indians',
      7: 'Ahmedabad Warriors',
      8: 'Royal Challengers Bangalore',
      9: 'Rajasthan Royals',
      10: 'Sunrisers Hyderabad',
      11: 'Deccan Chargers',
      12: 'Rising Supergiants Kochi',
      13: 'Gujarat Mavericks',
      14: 'Hyderabad Aces',
      15: 'Odisha Jaguars',
      16: 'Saurashtra Stallions',
      17: 'Lucknow Panthers',
      18: 'Assam Pride',
      19: 'Andhra Titans',
      20: 'Himachal Mountain Panthers',
      21: 'Haryana Jaguars',
      22: 'Chhattisgarh Indians'
    };
    return teamNames[teamId] || `Team ${teamId}`;
  };

  return (
    <div className={styles.teamSelection}>
      <div className={styles.header}>
        <h1>🏏 Select Your Team</h1>
        <p>Choose the team you want to manage in the IPL 2028 season</p>
      </div>

      <div className={styles.teamsGrid}>
        {teams.map(team => (
          <div 
            key={team.id}
            className={`${styles.teamCard} ${selectedTeam === team.id ? styles.selected : ''}`}
            onClick={() => handleTeamSelect(team.id)}
          >
            <div className={styles.teamLogo}>
              <img 
                src={team.imgURL} 
                alt={team.name}
                onError={(e) => {
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMjAiIGZpbGw9IiNmZjRkYjgiLz4KPHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4KPC9zdmc+';
                }}
              />
            </div>
            <div className={styles.teamInfo}>
              <h3>{team.name}</h3>
              <p>{getTeamFullName(team.id)}</p>
            </div>
            {selectedTeam === team.id && (
              <div className={styles.selectedIndicator}>
                ✓
              </div>
            )}
          </div>
        ))}
      </div>

      {selectedTeam && (
        <div className={styles.confirmSection}>
          <div className={styles.selectedTeamInfo}>
            <h3>Selected Team: {getTeamFullName(selectedTeam)}</h3>
            <p>You will manage this team throughout the season</p>
          </div>
          <button 
            onClick={confirmSelection}
            className={styles.confirmButton}
          >
            Confirm Selection & Start Auction
          </button>
        </div>
      )}
    </div>
  );
};

export default TeamSelection;
