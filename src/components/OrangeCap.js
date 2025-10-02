import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import csvService from '../services/csvService';
import LoadingSpinner from './LoadingSpinner';
import styles from '../styles/leaderboard.module.css';

const OrangeCap = () => {
  const [topRunScorers, setTopRunScorers] = useState([]);
  const [loading, setLoading] = useState(true);

  const TeamNames = [
    "CSK", "DC", "GT", "KKR", "LSG", "MI", "AW", "RCB", "RR", "SRH"
  ];

  useEffect(() => {
    loadTopRunScorers();
  }, []);

  const loadTopRunScorers = () => {
    setLoading(true);
    try {
      const topScorers = csvService.getTopRunScorers(10);
      setTopRunScorers(topScorers);
    } catch (error) {
      console.error('Error loading top run scorers:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const csvContent = csvService.exportRunsToCSV();
    if (!csvContent) {
      alert('No data available to download');
      return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'runs_statistics.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetRunsStats = () => {
    const confirmed = window.confirm(
      '⚠️ Are you sure you want to reset all Orange Cap statistics?\n\nThis action cannot be undone and will permanently delete all batting records.'
    );
    
    if (confirmed) {
      csvService.resetRunsStats();
      setTopRunScorers([]);
      alert('✅ Orange Cap statistics have been reset successfully!');
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <LoadingSpinner text="Loading Orange Cap standings..." />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link to="/" className={styles.backButton}>← Back to Home</Link>
        <h1 className={styles.title}>
          🧡 Orange Cap - Top Run Scorers
        </h1>
        <div className={styles.buttonGroup}>
          <button onClick={downloadCSV} className={styles.downloadButton}>
            📥 Download CSV
          </button>
          <button onClick={resetRunsStats} className={styles.resetButton}>
            🗑️ Reset Stats
          </button>
        </div>
      </div>

      {topRunScorers.length === 0 ? (
        <div className={styles.noData}>
          <h2>No batting statistics available yet!</h2>
          <p>Play some matches to see the top run scorers here.</p>
          <Link to="/game" className={styles.playButton}>Start Playing</Link>
        </div>
      ) : (
        <div className={styles.leaderboard}>
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Player</th>
                  <th>Team</th>
                  <th>Total Runs</th>
                  <th>Innings</th>
                  <th>Highest Score</th>
                  <th>Average</th>
                  <th>Strike Rate</th>
                </tr>
              </thead>
              <tbody>
                {topRunScorers.map((player, index) => (
                  <tr key={player.playerId} className={index === 0 ? styles.topPlayer : ''}>
                    <td className={styles.rank}>
                      {index === 0 && <span className={styles.crown}>👑</span>}
                      {index + 1}
                    </td>
                    <td className={styles.playerName}>{player.playerName}</td>
                    <td className={styles.team}>
                      <span className={styles.teamBadge}>
                        {TeamNames[player.teamId] || `Team ${player.teamId}`}
                      </span>
                    </td>
                    <td className={styles.runs}>{player.totalRuns}</td>
                    <td>{player.innings}</td>
                    <td>{player.highestScore}</td>
                    <td>{player.average}</td>
                    <td>{player.strikeRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <h3>Total Players</h3>
              <p>{topRunScorers.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Highest Individual Score</h3>
              <p>{topRunScorers.length > 0 ? Math.max(...topRunScorers.map(p => p.highestScore)) : 0}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Best Strike Rate</h3>
              <p>{topRunScorers.length > 0 ? Math.max(...topRunScorers.map(p => parseFloat(p.strikeRate))).toFixed(2) : 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className={styles.navigation}>
        <Link to="/purple-cap" className={styles.navButton}>
          💜 View Purple Cap (Wickets)
        </Link>
        <Link to="/team-leaderboard" className={styles.navButton}>
          🏆 Team Standings
        </Link>
        <button onClick={loadTopRunScorers} className={styles.refreshButton}>
          🔄 Refresh Data
        </button>
      </div>
    </div>
  );
};

export default OrangeCap;
