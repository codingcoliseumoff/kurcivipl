import React, { useState, useEffect, useContext } from 'react';
import { PlayerContext } from '../PlayerContex';
import { TeamContext } from '../TeamContext';
import ManagementService from '../services/managementService';
import AuctionService from '../services/auctionService';
import TeamSelection from './TeamSelection';
import styles from '../styles/auction.module.css';

const AuctionRoom = ({ userTeamId: initialUserTeamId = null }) => {
  console.log('🏛️ AuctionRoom component rendered');
  console.log('Initial userTeamId:', initialUserTeamId);
  
  const { players } = useContext(PlayerContext);
  const { teams } = useContext(TeamContext);
  
  console.log('Players from context:', players?.length);
  console.log('Teams from context:', teams?.length);
  
  const [managementService] = useState(() => new ManagementService());
  const [auctionService] = useState(() => new AuctionService(managementService));
  
  // Check for saved team ID on component mount
  const savedTeamId = initialUserTeamId || localStorage.getItem('selectedUserTeam');
  const [userTeamId, setUserTeamId] = useState(savedTeamId ? parseInt(savedTeamId) : null);
  const [showTeamSelection, setShowTeamSelection] = useState(!savedTeamId);
  const [auctionState, setAuctionState] = useState(null);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [biddingActive, setBiddingActive] = useState(false);
  const [userBidAmount, setUserBidAmount] = useState(0);
  const [currentBid, setCurrentBid] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [biddingHistory, setBiddingHistory] = useState([]);
  const [teamBudgets, setTeamBudgets] = useState({});
  const [auctionStats, setAuctionStats] = useState({
    totalSold: 0,
    totalUnsold: 0,
    totalSpent: 0,
    highestSale: null
  });

  useEffect(() => {
    if (userTeamId && !showTeamSelection) {
      // Initialize auction
      initializeAuction();
      
      // Set up auction event listeners
      auctionService.addListener(handleAuctionEvent);
      
      return () => {
        auctionService.removeListener(handleAuctionEvent);
      };
    }
  }, [userTeamId, showTeamSelection]);

  // Fallback effect to ensure auction initializes
  useEffect(() => {
    if (userTeamId && !auctionState && players && players.length > 0) {
      console.log('Fallback initialization triggered');
      setTimeout(() => {
        initializeAuction();
      }, 100);
    }
  }, [userTeamId, auctionState, players]);

  // Additional effect to handle component mount with saved state
  useEffect(() => {
    const savedState = localStorage.getItem('auctionState_2028');
    if (savedState && userTeamId && !auctionState) {
      console.log('Found saved auction state, forcing initialization');
      setTimeout(() => {
        initializeAuction();
      }, 200);
    }
  }, []);

  const initializeAuction = () => {
    try {
      console.log('Initializing auction with players:', players?.length);
      console.log('User team ID:', userTeamId);
      
      if (!players || players.length === 0) {
        console.error('No players available for auction');
        return;
      }
      
      const state = auctionService.initializeAuction(players);
      console.log('Auction state initialized:', state);
      setAuctionState(state);
      
      // Restore UI state if auction was in progress
      if (state.currentPlayer) {
        console.log('Restoring auction with current player:', state.currentPlayer.name);
        setCurrentPlayer(state.currentPlayer);
        setCurrentBid(state.currentBid || state.currentPlayer.basePrice);
        setUserBidAmount((state.currentBid || state.currentPlayer.basePrice) + 500000);
        setBiddingActive(state.auctionActive);
        setTimeRemaining(30); // Reset timer for resumed auction
        setBiddingHistory([]);
        
        // Update auction stats
        setAuctionStats(prev => ({
          ...prev,
          ...state.auctionStats
        }));
      }
      
      updateTeamBudgets();
    } catch (error) {
      console.error('Error initializing auction:', error);
    }
  };

  const handleAuctionEvent = (event, data) => {
    switch (event) {
      case 'playerBiddingStarted':
        setCurrentPlayer(data.player);
        setCurrentBid(data.basePrice);
        setUserBidAmount(data.basePrice + 500000);
        setBiddingActive(true);
        setTimeRemaining(30);
        setBiddingHistory([]);
        break;
      case 'timerUpdate':
        setTimeRemaining(data.timeRemaining);
        break;
      case 'bidPlaced':
        setCurrentBid(data.amount);
        setUserBidAmount(data.amount + 500000);
        setBiddingHistory(prev => [...prev, data]);
        updateTeamBudgets();
        break;
      case 'playerSold':
        setAuctionStats(prev => ({
          ...prev,
          totalSold: prev.totalSold + 1,
          totalSpent: prev.totalSpent + data.finalPrice,
          highestSale: !prev.highestSale || data.finalPrice > prev.highestSale.price ? 
            { player: data.player.name, price: data.finalPrice } : prev.highestSale
        }));
        setBiddingActive(false);
        updateTeamBudgets();
        break;
      case 'playerUnsold':
        setAuctionStats(prev => ({
          ...prev,
          totalUnsold: prev.totalUnsold + 1
        }));
        setBiddingActive(false);
        break;
      case 'auctionComplete':
        setBiddingActive(false);
        setCurrentPlayer(null);
        // Clear any persisted state
        localStorage.removeItem('auctionState_2028');
        alert('Auction Complete! All players have been processed.');
        break;
    }
  };

  const updateTeamBudgets = () => {
    const budgets = {};
    for (let i = 1; i <= 22; i++) {
      const finance = managementService.teamFinances[i];
      budgets[i] = {
        remaining: finance.remainingBudget,
        spent: finance.spentAmount,
        playersCount: managementService.teamSquads[i].players.length
      };
    }
    setTeamBudgets(budgets);
  };

  const updateAuctionStats = (data) => {
    setAuctionStats(prev => ({
      totalSold: data.sold ? prev.totalSold + 1 : prev.totalSold,
      totalUnsold: !data.sold ? prev.totalUnsold + 1 : prev.totalUnsold,
      totalSpent: data.sold ? prev.totalSpent + data.finalPrice : prev.totalSpent,
      highestSale: data.sold && (!prev.highestSale || data.finalPrice > prev.highestSale.price) 
        ? { player: data.player.name, price: data.finalPrice } : prev.highestSale
    }));
  };

  const startAuction = () => {
    auctionService.startAuction();
  };

  const resetAuction = () => {
    if (window.confirm('Are you sure you want to reset the auction? This will clear all progress.')) {
      // Use the auction service reset method if available
      if (typeof auctionService.resetAuction === 'function') {
        auctionService.resetAuction();
      } else {
        // Fallback: Clear saved state and reload
        localStorage.removeItem('auctionState_2028');
      }
      // Reload the page to start fresh
      window.location.reload();
    }
  };

  const placeBid = () => {
    console.log('Place bid clicked:', userBidAmount, currentBid, biddingActive);
    if (userBidAmount > currentBid && biddingActive) {
      const success = auctionService.placeBid(userTeamId, userBidAmount, true);
      console.log('Bid placed:', success);
      if (success) {
        setUserBidAmount(userBidAmount + 500000); // Set next bid amount
      }
    }
  };

  const getTeamName = (teamId) => {
    const team = teams.find(t => t.id === teamId);
    return team ? team.fullName : `Team ${teamId}`;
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

  const handleTeamSelection = (teamId) => {
    setUserTeamId(teamId);
    setShowTeamSelection(false);
    // Save selected team to localStorage for persistence
    localStorage.setItem('selectedUserTeam', teamId.toString());
  };

  const getPlayerTypeString = (type) => {
    const types = { 0: 'Batsman', 1: 'Bowler', 2: 'All-Rounder', 3: 'Wicket-Keeper' };
    return types[type] || 'Unknown';
  };

  console.log('🔍 AuctionRoom render check:', {
    showTeamSelection,
    userTeamId,
    auctionState: !!auctionState,
    playersLength: players?.length
  });

  // Show team selection if no team is selected
  if (showTeamSelection) {
    console.log('📋 Showing team selection');
    return <TeamSelection onTeamSelected={handleTeamSelection} />;
  }

  if (!auctionState) {
    // Check if there's a saved auction state
    const hasSavedState = localStorage.getItem('auctionState_2028');
    
    return (
      <div className={styles.auctionRoom}>
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <h2>{hasSavedState ? 'Restoring Auction...' : 'Initializing Auction...'}</h2>
          {hasSavedState && (
            <p style={{color: '#ff4db8', marginTop: '10px'}}>
              📋 Resuming from where you left off
            </p>
          )}
          <div style={{marginTop: '20px', color: '#cccccc', fontSize: '0.9rem'}}>
            <p>User Team: {userTeamId ? `Team ${userTeamId}` : 'Not selected'}</p>
            <p>Players Available: {players?.length || 0}</p>
            {!players?.length && (
              <p style={{color: '#ff6b6b'}}>⚠️ No players loaded - check PlayerContext</p>
            )}
            <button 
              onClick={() => {
                console.log('Force refresh clicked');
                localStorage.removeItem('auctionState_2028');
                window.location.reload();
              }}
              style={{
                marginTop: '15px',
                padding: '10px 20px',
                background: '#ff4db8',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer'
              }}
            >
              🔄 Force Refresh Auction
            </button>
          </div>
        </div>
      </div>
    );
  }

  console.log('🎯 AuctionRoom main render - should show auction interface');
  
  return (
    <div className={styles.auctionRoom}>
      {/* Auction Header */}
      <div className={styles.auctionHeader}>
        <h1>🏏 IPL 2028 Mega Auction</h1>
        <div className={styles.auctionStats}>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Players Sold</span>
            <span className={styles.statValue}>{auctionStats.totalSold}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Total Spent</span>
            <span className={styles.statValue}>{formatCurrency(auctionStats.totalSpent)}</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statLabel}>Highest Sale</span>
            <span className={styles.statValue}>
              {auctionStats.highestSale ? formatCurrency(auctionStats.highestSale.price) : 'N/A'}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.auctionContent}>
        {/* Current Player Section */}
        <div className={styles.currentPlayerSection}>
          {currentPlayer ? (
            <div className={styles.playerCard}>
              <div className={styles.playerInfo}>
                <h2>{currentPlayer.name}</h2>
                <div className={styles.playerDetails}>
                  <span className={styles.playerType}>{getPlayerTypeString(currentPlayer.type)}</span>
                  <span className={styles.playerCategory}>{currentPlayer.category.toUpperCase()}</span>
                  {currentPlayer.overseas && <span className={styles.overseasTag}>OVERSEAS</span>}
                </div>
                <div className={styles.playerStats}>
                  <div className={styles.statItem}>
                    <span>Batting</span>
                    <div className={styles.statBar}>
                      <div 
                        className={styles.statFill} 
                        style={{width: `${currentPlayer.bat}%`}}
                      ></div>
                      <span className={styles.statNumber}>{currentPlayer.bat}</span>
                    </div>
                  </div>
                  <div className={styles.statItem}>
                    <span>Bowling</span>
                    <div className={styles.statBar}>
                      <div 
                        className={styles.statFill} 
                        style={{width: `${currentPlayer.bowl}%`}}
                      ></div>
                      <span className={styles.statNumber}>{currentPlayer.bowl}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.biddingSection}>
                <div className={styles.currentBid}>
                  <span className={styles.bidLabel}>Current Bid</span>
                  <span className={styles.bidAmount}>
                    {formatCurrency(currentBid || currentPlayer.basePrice)}
                  </span>
                  {biddingHistory.length > 0 && (
                    <span className={styles.currentBidder}>
                      by {biddingHistory[biddingHistory.length - 1]?.teamName}
                    </span>
                  )}
                </div>

                <div className={styles.timer}>
                  <div className={`${styles.timerCircle} ${timeRemaining <= 10 ? styles.timerUrgent : ''}`}>
                    <span className={styles.timeLeft}>{timeRemaining}s</span>
                  </div>
                  <div className={styles.timerBar}>
                    <div 
                      className={styles.timerProgress} 
                      style={{width: `${(timeRemaining / 30) * 100}%`}}
                    ></div>
                  </div>
                </div>

                {biddingActive && (
                  <div className={styles.userBidding}>
                    <input
                      type="number"
                      value={userBidAmount}
                      onChange={(e) => setUserBidAmount(parseInt(e.target.value))}
                      min={currentBid + 500000}
                      step={500000}
                      className={styles.bidInput}
                    />
                    <button 
                      onClick={placeBid}
                      className={styles.bidButton}
                      disabled={userBidAmount <= currentBid}
                    >
                      Place Bid
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className={styles.noPlayerCard}>
              <h2>Auction Ready</h2>
              <p>Click "Start Auction" to begin bidding</p>
              <button onClick={startAuction} className={styles.startButton}>
                🏛️ Start Auction
              </button>
            </div>
          )}
        </div>

        {/* Bidding History */}
        <div className={styles.biddingHistory}>
          <h3>Bidding History</h3>
          <div className={styles.historyList}>
            {biddingHistory.slice(-10).reverse().map((bid, index) => (
              <div key={index} className={`${styles.historyItem} ${bid.isHuman ? styles.humanBid : styles.aiBid}`}>
                <span className={styles.teamName}>{bid.teamName}</span>
                <span className={styles.bidAmount}>{formatCurrency(bid.amount)}</span>
                {bid.isHuman && <span className={styles.humanTag}>YOU</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Team Budgets */}
        <div className={styles.teamBudgets}>
          <h3>Team Budgets (All 22 Teams)</h3>
          <div className={styles.budgetGrid}>
            {Object.entries(teamBudgets).map(([teamId, budget]) => (
              <div key={teamId} className={`${styles.budgetCard} ${parseInt(teamId) === userTeamId ? styles.userTeam : ''}`}>
                <span className={styles.teamName}>{getTeamName(parseInt(teamId))}</span>
                <span className={styles.remaining}>{formatCurrency(budget.remaining)}</span>
                <span className={styles.playersCount}>{budget.playersCount}/14 players</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Auction Controls */}
      <div className={styles.auctionControls}>
        <button 
          onClick={startAuction} 
          disabled={biddingActive}
          className={styles.controlButton}
        >
          Next Player
        </button>
        <button 
          onClick={() => auctionService.pauseAuction()} 
          className={styles.controlButton}
        >
          Pause
        </button>
        <button 
          onClick={() => auctionService.resumeAuction()} 
          className={styles.controlButton}
        >
          Resume
        </button>
        <button 
          onClick={resetAuction} 
          className={`${styles.controlButton} ${styles.resetButton}`}
          style={{background: 'linear-gradient(45deg, #dc3545, #c82333)'}}
        >
          🔄 Reset Auction
        </button>
      </div>
    </div>
  );
};

export default AuctionRoom;
