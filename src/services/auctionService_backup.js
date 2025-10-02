// Advanced AI bidding logic with team strategies and personalities

class AuctionService {
  constructor(managementService) {
    this.managementService = managementService;
    
    this.auctionRules = {
      maxBidTime: 30, // seconds
      minBidIncrement: 500000, // 50 lakhs
      maxOverseasPerTeam: 8,
      maxPlayersPerTeam: 14,
      minPlayersPerTeam: 11,
      rightToMatchEnabled: false // Can be enabled for retained players
    };

    this.bidTimer = null;
    this.timerInterval = null;
    this.endBiddingTimeout = null;
    this.auctionListeners = [];
    this.currentPlayerIndex = 0;
    this.players = [];
    this.auctionActive = false;
    this.currentPlayer = null;
    this.currentBid = 0;
    this.currentBidder = null;
    this.timeRemaining = 30;
    this.biddingEnded = false;
    
    // Try to restore auction state
    this.restoreAuctionState();
  }

  // Initialize auction with players
  initializeAuction(players) {
    // Check if auction state exists
    const savedState = this.getSavedAuctionState();
    
    if (savedState && savedState.players && savedState.players.length > 0) {
      // Restore from saved state
      this.players = savedState.players;
      this.currentPlayerIndex = savedState.currentPlayerIndex || 0;
      this.auctionActive = savedState.auctionActive || false;
      this.currentPlayer = savedState.currentPlayer || null;
      this.currentBid = savedState.currentBid || 0;
      this.currentBidder = savedState.currentBidder || null;
      this.auctionStats = savedState.auctionStats || {
        totalPlayers: this.players.length,
        playersSold: 0,
        playersUnsold: 0,
        totalSpent: 0,
        highestSale: null
      };
      
      // Restore team squads and finances
      if (savedState.teamSquads) {
        this.managementService.teamSquads = savedState.teamSquads;
      }
      if (savedState.teamFinances) {
        this.managementService.teamFinances = savedState.teamFinances;
      }
      
      console.log('Auction state restored from localStorage');
    } else {
      // Initialize new auction
      this.players = this.categorizeAndShufflePlayers(players);
      this.currentPlayerIndex = 0;
      this.auctionActive = false;
      this.currentPlayer = null;
      this.currentBid = 0;
      this.currentBidder = null;
      
      // Reset team squads for auction
      this.managementService.teamSquads = this.managementService.initializeTeamSquads();
      
      // Initialize auction stats
      this.auctionStats = {
        totalPlayers: this.players.length,
        playersSold: 0,
        playersUnsold: 0,
        totalSpent: 0,
        highestSale: null
      };
      
      console.log('New auction initialized');
    }
    
    // Save initial state
    this.saveAuctionState();
    
    return {
      totalPlayers: this.players.length,
      currentPlayerIndex: this.currentPlayerIndex,
      auctionStats: this.auctionStats,
      currentPlayer: this.currentPlayer,
      currentBid: this.currentBid,
      auctionActive: this.auctionActive
    };
  }

  // Categorize and shuffle players for auction
  categorizeAndShufflePlayers(players) {
    const categorizedPlayers = [];
    
    players.forEach(player => {
      const category = this.determinePlayerCategory(player);
      categorizedPlayers.push({
        ...player,
        category: category,
        basePrice: this.managementService.playerCategories[category].basePrice
      });
    });
    
    // Sort by category priority and rating
    return categorizedPlayers.sort((a, b) => {
      const categoryOrder = { marquee: 0, icon: 1, premium: 2, established: 3, emerging: 4, uncapped: 5 };
      if (categoryOrder[a.category] !== categoryOrder[b.category]) {
        return categoryOrder[a.category] - categoryOrder[b.category];
      }
      return (b.bat + b.bowl) - (a.bat + a.bowl);
    });
  }

  determinePlayerCategory(player) {
    const totalRating = player.bat + player.bowl;
    const isOverseas = player.overseas;
    
    // Marquee players (top international stars)
    if (totalRating >= 170 && isOverseas) return 'marquee';
    if (totalRating >= 180) return 'marquee';
    
    // Icon players (top performers)
    if (totalRating >= 160 && isOverseas) return 'icon';
    if (totalRating >= 170) return 'icon';
    
    // Premium players
    if (totalRating >= 150 && isOverseas) return 'premium';
    if (totalRating >= 160) return 'premium';
    
    // Established players
    if (totalRating >= 140) return 'established';
    
    // Emerging players
    if (totalRating >= 120) return 'emerging';
    
    // Uncapped players
    return 'uncapped';
  }

  // Start the auction process
  startAuction() {
    if (this.players.length > 0 && this.currentPlayerIndex < this.players.length) {
      this.auctionActive = true;
      
      // If there's a current player and bidding was active, resume bidding
      if (this.currentPlayer && this.timeRemaining > 0) {
        this.notifyListeners('playerBiddingStarted', {
          player: this.currentPlayer,
          basePrice: this.currentPlayer.basePrice,
          currentBid: this.currentBid
        });
        this.startAIBidding();
      } else {
        this.startNextPlayer();
      }
      
      this.saveAuctionState();
    }
  }

  // Start bidding for next player
  startNextPlayer() {
    if (this.currentPlayerIndex >= this.players.length) {
      this.endAuction();
      return;
    }

    const player = this.players[this.currentPlayerIndex];
    this.currentPlayer = player;
    this.currentBid = player.basePrice;
    this.currentBidder = null;
    this.timeRemaining = 30;
    this.biddingEnded = false;

    this.notifyListeners('playerBiddingStarted', {
      player: player,
      basePrice: player.basePrice,
      currentBid: this.currentBid
    });

    // Save state after starting new player
    this.saveAuctionState();

    // Start AI bidding simulation
    this.startAIBidding();
  }

  // Start AI bidding simulation with timer countdown
  startAIBidding() {
    this.timeRemaining = 30;
    
    // Clear any existing timers
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.bidTimer) clearInterval(this.bidTimer);
    if (this.endBiddingTimeout) clearTimeout(this.endBiddingTimeout);
    
    // Update timer every second
    this.timerInterval = setInterval(() => {
      this.timeRemaining--;
      this.notifyListeners('timerUpdate', { timeRemaining: this.timeRemaining });
      
      if (this.timeRemaining <= 0) {
        this.endPlayerBidding();
      }
    }, 1000);
    
    // AI bidding with random delays
    this.bidTimer = setInterval(() => {
      if (this.timeRemaining > 2 && this.auctionActive && !this.biddingEnded) {
        // Random chance for AI to bid
        if (Math.random() < 0.2) { // 20% chance per second
          setTimeout(() => {
            if (this.timeRemaining > 1 && this.auctionActive && !this.biddingEnded) {
              this.simulateAIBid();
            }
          }, Math.random() * 2000); // 0-2 second delay
        }
      }
    }, 1000); // Check every second

    // Backup timeout to end bidding
    this.endBiddingTimeout = setTimeout(() => {
      if (this.auctionActive && !this.biddingEnded) {
        this.endPlayerBidding();
      }
    }, 31000); // 31 seconds as backup
  }

  // Simulate AI bid
  simulateAIBid() {
    const teams = Array.from({length: 22}, (_, i) => i + 1);
    const interestedTeams = teams.filter(teamId => this.shouldAIBid(teamId));
    
    if (interestedTeams.length > 0) {
      const biddingTeam = interestedTeams[Math.floor(Math.random() * interestedTeams.length)];
      const bidAmount = this.currentBid + this.auctionRules.minBidIncrement;
      
      this.placeBid(biddingTeam, bidAmount);
    }
  }

  // Check if AI team should bid
  shouldAIBid(teamId) {
    const teamFinance = this.managementService.teamFinances[teamId];
    const teamSquad = this.managementService.teamSquads[teamId];
    
    // Basic AI logic - bid if team has budget and needs players
    return teamFinance.remainingBudget > this.currentBid + this.auctionRules.minBidIncrement &&
           teamSquad.players.length < this.auctionRules.maxPlayersPerTeam &&
           Math.random() > 0.6; // 40% chance to bid
  }

  // Place a bid
  placeBid(teamId, bidAmount, isHuman = false) {
    if (bidAmount <= this.currentBid) return false;
    
    const teamFinance = this.managementService.teamFinances[teamId];
    if (teamFinance.remainingBudget < bidAmount) return false;
    
    this.currentBid = bidAmount;
    this.currentBidder = teamId;
    
    const teamName = this.getTeamName(teamId);
    
    this.notifyListeners('bidPlaced', {
      teamId: teamId,
      teamName: teamName,
      amount: bidAmount,
      isHuman: isHuman
    });
    
    // Save state after bid is placed
    this.saveAuctionState();
    
    return true;
  }

  // End bidding for current player
  endPlayerBidding() {
    // Prevent multiple calls
    if (this.biddingEnded) return;
    this.biddingEnded = true;
    
    // Clear all timers
    if (this.bidTimer) {
      clearInterval(this.bidTimer);
      this.bidTimer = null;
    }
    
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    
    if (this.endBiddingTimeout) {
      clearTimeout(this.endBiddingTimeout);
      this.endBiddingTimeout = null;
    }

    if (this.currentBidder) {
      // Player sold
      this.sellPlayer(this.currentPlayer, this.currentBidder, this.currentBid);
      
      this.notifyListeners('playerSold', {
        player: this.currentPlayer,
        teamId: this.currentBidder,
        teamName: this.getTeamName(this.currentBidder),
        finalPrice: this.currentBid
      });
    } else {
      // Player unsold
      this.notifyListeners('playerUnsold', {
        player: this.currentPlayer
      });
    }

    this.currentPlayerIndex++;
    
    // Save state after player bidding ends
    this.saveAuctionState();
    
    // Start next player after 3 seconds
    setTimeout(() => {
      if (this.auctionActive && this.currentPlayerIndex < this.players.length) {
        this.biddingEnded = false; // Reset flag for next player
        this.startNextPlayer();
      } else {
        this.endAuction();
      }
    }, 3000);
  }

  // Sell player to team
  sellPlayer(player, teamId, price) {
    const teamSquad = this.managementService.teamSquads[teamId];
    const teamFinance = this.managementService.teamFinances[teamId];

    // Add player to team
    teamSquad.players.push({
      ...player,
      price: price,
      soldTo: teamId
    });

    // Update team finances
    teamFinance.remainingBudget -= price;
    teamFinance.spentAmount += price;
  }

  // End auction
  endAuction() {
    this.auctionActive = false;
    
    // Clear all timers
    if (this.bidTimer) clearInterval(this.bidTimer);
    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.endBiddingTimeout) clearTimeout(this.endBiddingTimeout);
    
    this.notifyListeners('auctionComplete', {
      totalSold: this.auctionStats.playersSold,
      totalSpent: this.auctionStats.totalSpent
    });
    
    // Clear saved auction state when auction completes
    this.clearSavedAuctionState();
  }

  // Pause/Resume auction
  pauseAuction() {
    if (this.bidTimer) {
      clearInterval(this.bidTimer);
      this.bidTimer = null;
    }
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    if (this.endBiddingTimeout) {
      clearTimeout(this.endBiddingTimeout);
      this.endBiddingTimeout = null;
    }
  }

  resumeAuction() {
    if (this.auctionActive && this.currentPlayer && !this.biddingEnded) {
      this.startAIBidding();
    }
  }

  // Reset auction completely
  resetAuction() {
    // Clear all timers
    this.pauseAuction();
    
    // Reset all state
    this.auctionActive = false;
    this.currentPlayer = null;
    this.currentBid = 0;
    this.currentBidder = null;
    this.currentPlayerIndex = 0;
    this.timeRemaining = 30;
    this.biddingEnded = false;
    this.players = [];
    this.auctionStats = {
      totalPlayers: 0,
      playersSold: 0,
      playersUnsold: 0,
      totalSpent: 0,
      highestSale: null
    };
    
    // Reset team squads and finances
    this.managementService.teamSquads = this.managementService.initializeTeamSquads();
    this.managementService.teamFinances = this.managementService.initializeTeamFinances();
    
    // Clear saved state
    this.clearSavedAuctionState();
    
    console.log('Auction reset successfully');
  }

  getTeamName(teamId) {
    const teamNames = {
      1: 'Chennai Super Kings', 2: 'Delhi Capitals', 3: 'Gujarat Titans',
      4: 'Kolkata Knight Riders', 5: 'Lucknow Super Giants', 6: 'Mumbai Indians',
      7: 'Ahmedabad Warriors', 8: 'Royal Challengers Bangalore', 9: 'Rajasthan Royals',
      10: 'Sunrisers Hyderabad', 11: 'Deccan Chargers', 12: 'Rising Supergiants Kochi',
      13: 'Gujarat Mavericks', 14: 'Hyderabad Aces', 15: 'Odisha Jaguars',
      16: 'Saurashtra Stallions', 17: 'Lucknow Panthers', 18: 'Assam Pride',
      19: 'Andhra Titans', 20: 'Himachal Mountain Panthers', 21: 'Haryana Jaguars',
      22: 'Chhattisgarh Indians'
    };
    return teamNames[teamId] || `Team ${teamId}`;
  }

  // Get current bid amount
  getCurrentBid() {
    return this.currentBid || 0;
  }

  // Get current player
  getCurrentPlayer() {
    return this.currentPlayer;
  }
  
  // Save auction state to localStorage
  saveAuctionState() {
    try {
      const auctionState = {
        players: this.players,
        currentPlayerIndex: this.currentPlayerIndex,
        auctionActive: this.auctionActive,
        currentPlayer: this.currentPlayer,
        currentBid: this.currentBid,
        currentBidder: this.currentBidder,
        auctionStats: this.auctionStats,
        teamSquads: this.managementService.teamSquads,
        teamFinances: this.managementService.teamFinances,
        timestamp: Date.now()
      };
      
      localStorage.setItem('auctionState_2028', JSON.stringify(auctionState));
    } catch (error) {
      console.error('Error saving auction state:', error);
    }
  }
  
  // Get saved auction state from localStorage
  getSavedAuctionState() {
    try {
      const savedState = localStorage.getItem('auctionState_2028');
      if (savedState) {
        const parsedState = JSON.parse(savedState);
        // Check if state is not too old (24 hours)
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
        if (Date.now() - parsedState.timestamp < maxAge) {
          return parsedState;
        } else {
          // Clear old state
          this.clearSavedAuctionState();
        }
      }
    } catch (error) {
      console.error('Error loading auction state:', error);
    }
    return null;
  }
  
  // Clear saved auction state
  clearSavedAuctionState() {
    try {
      localStorage.removeItem('auctionState_2028');
      console.log('Auction state cleared from localStorage');
    } catch (error) {
      console.error('Error clearing auction state:', error);
    }
  }
  
  // Restore auction state on service initialization
  restoreAuctionState() {
    const savedState = this.getSavedAuctionState();
    if (savedState) {
      this.players = savedState.players || [];
      this.currentPlayerIndex = savedState.currentPlayerIndex || 0;
      this.auctionActive = savedState.auctionActive || false;
      this.currentPlayer = savedState.currentPlayer || null;
      this.currentBid = savedState.currentBid || 0;
      this.currentBidder = savedState.currentBidder || null;
      this.auctionStats = savedState.auctionStats || {
        totalPlayers: 0,
        playersSold: 0,
        playersUnsold: 0,
        totalSpent: 0,
        highestSale: null
      };
    }
  }

  // Event listener system
  addListener(callback) {
    this.auctionListeners.push(callback);
  }

  removeListener(callback) {
    this.auctionListeners = this.auctionListeners.filter(listener => listener !== callback);
  }

  notifyListeners(event, data) {
    this.auctionListeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (error) {
        console.error('Error in auction listener:', error);
      }
    });
  }
}

export default AuctionService;
