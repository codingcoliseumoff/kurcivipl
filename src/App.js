import Home from "./Home";
import Game from "./Game";
import PlayerContextProvider from "./PlayerContex";
import TeamContextProvider from "./TeamContext";
import OrangeCap from "./components/OrangeCap";
import PurpleCap from "./components/PurpleCap";
import ManagementDashboard from "./components/ManagementDashboard";
import AuctionRoom from "./components/AuctionRoom";
import AnimatedBackground from "./components/AnimatedBackground";
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

function App() {
  const [game, setGame] = useState(0);
  const [userTeamId, setUserTeamId] = useState(() => {
    // Load saved team selection from localStorage
    const savedTeam = localStorage.getItem('selectedUserTeam');
    return savedTeam ? parseInt(savedTeam) : null;
  });
  
  const changePage = () => {
    setGame(1);
  };
  const changeType = (a) => {
    if (a) {
      setGame(0);
    } else {
      setGame(1);
    }
  };

  return (
    <div className="App">
      <AnimatedBackground />
      <TeamContextProvider>
        <PlayerContextProvider>
          <BrowserRouter>
            <Routes>
              <Route
                path="/"
                element={<Home game={game} changePage={changePage} />}
              ></Route>
              <Route
                path="/game"
                element={<Game game={game} changeType={changeType} />}
              ></Route>
              <Route
                path="/management"
                element={<ManagementDashboard userTeamId={userTeamId} />}
              ></Route>
              <Route
                path="/auction"
                element={<AuctionRoom userTeamId={userTeamId} />}
              ></Route>
              <Route
                path="/orange-cap"
                element={<OrangeCap />}
              ></Route>
              <Route
                path="/purple-cap"
                element={<PurpleCap />}
              ></Route>
            </Routes>
          </BrowserRouter>
        </PlayerContextProvider>
      </TeamContextProvider>
    </div>
  );
}

export default App;
