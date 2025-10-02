import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import csvService from '../services/csvService';
import LoadingSpinner from './LoadingSpinner';
import styles from '../styles/leaderboard.module.css';

const PurpleCap = () => {
  const [topWicketTakers, setTopWicketTakers] = useState([]);
  const [loading, setLoading] = useState(true);

  const TeamNames = [
    "CSK", "DC", "GT", "KKR", "LSG", "MI", "AW", "RCB", "RR", "SRH"
  ];

  useEffect(() => {
    loadTopWicketTakers();
  }, []);

  const loadTopWicketTakers = () => {
    setLoading(true);
    try {
      const topBowlers = csvService.getTopWicketTakers(10);
      setTopWicketTakers(topBowlers);
    } catch (error) {
      console.error('Error loading top wicket takers:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const csvContent = csvService.exportWicketsToCSV();
    if (!csvContent) {
      alert('No data available to download');
      return;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'wickets_statistics.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetWicketsStats = () => {
    const confirmed = window.confirm(
      '⚠️ Are you sure you want to reset all Purple Cap statistics?\n\nThis action cannot be undone and will permanently delete all bowling records.'
    );
    
    if (confirmed) {
      csvService.resetWicketsStats();
      setTopWicketTakers([]);
      alert('✅ Purple Cap statistics have been reset successfully!');
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <LoadingSpinner text="Loading Purple Cap standings..." />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Link to="/" className={styles.backButton}>← Back to Home</Link>
        <h1 className={styles.title}>
          💜 Purple Cap - Top Wicket Takers
        </h1>
        <div className={styles.buttonGroup}>
          <button onClick={downloadCSV} className={styles.downloadButton}>
            📥 Download CSV
          </button>
          <button onClick={resetWicketsStats} className={styles.resetButton}>
            🗑️ Reset Stats
          </button>
        </div>
      </div>

      {topWicketTakers.length === 0 ? (
        <div className={styles.noData}>
          <h2>No bowling statistics available yet!</h2>
          <p>Play some matches to see the top wicket takers here.</p>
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
                  <th>Total Wickets</th>
                  <th>Matches Played</th>
                  <th>Wickets/Match</th>
                </tr>
              </thead>
              <tbody>
                {topWicketTakers.map((bowler, index) => (
                  <tr key={bowler.bowlerId} className={index === 0 ? styles.topPlayer : ''}>
                    <td className={styles.rank}>
                      {index === 0 && <span className={styles.crown}>👑</span>}
                      {index + 1}
                    </td>
                    <td className={styles.playerName}>{bowler.bowlerName}</td>
                    <td className={styles.team}>
                      <span className={styles.teamBadge}>
                        {TeamNames[bowler.teamId] || `Team ${bowler.teamId}`}
                      </span>
                    </td>
                    <td className={styles.wickets}>{bowler.totalWickets}</td>
                    <td>{bowler.matchesPlayed}</td>
                    <td>{bowler.wicketsPerMatch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.stats}>
            <div className={styles.statCard}>
              <h3>Total Bowlers</h3>
              <p>{topWicketTakers.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Most Wickets</h3>
              <p>{topWicketTakers.length > 0 ? topWicketTakers[0].totalWickets : 0}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Best Wickets/Match</h3>
              <p>{topWicketTakers.length > 0 ? Math.max(...topWicketTakers.map(b => parseFloat(b.wicketsPerMatch))).toFixed(2) : 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className={styles.navigation}>
        <Link to="/orange-cap" className={styles.navButton}>
          🧡 View Orange Cap (Runs)
        </Link>
        <Link to="/team-leaderboard" className={styles.navButton}>
          🏆 Team Standings
        </Link>
        <button onClick={loadTopWicketTakers} className={styles.refreshButton}>
          🔄 Refresh Data
        </button>
      </div>
    </div>
  );
};

export default PurpleCap;
