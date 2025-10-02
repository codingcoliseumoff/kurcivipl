import React, { createContext } from "react";

export const TeamContext = createContext();

const TeamContextProvider = (props) => {
  const teams = [
    { id: 1, name: "CSK", fullName: "Chennai Super Kings", imgURL: "teams/CSK.png" },
    { id: 2, name: "DC", fullName: "Delhi Capitals", imgURL: "teams/DC.png" },
    { id: 3, name: "GT", fullName: "Gujarat Titans", imgURL: "teams/GT.png" },
    { id: 4, name: "KKR", fullName: "Kolkata Knight Riders", imgURL: "teams/KKR.png" },
    { id: 5, name: "LSG", fullName: "Lucknow Super Giants", imgURL: "teams/LSG.png" },
    { id: 6, name: "MI", fullName: "Mumbai Indians", imgURL: "teams/MI.png" },
    { id: 7, name: "AW", fullName: "Ahmedabad Warriors", imgURL: "teams/AW.png" },
    { id: 8, name: "RCB", fullName: "Royal Challengers Bangalore", imgURL: "teams/RCB.png" },
    { id: 9, name: "RR", fullName: "Rajasthan Royals", imgURL: "teams/RR.png" },
    { id: 10, name: "SRH", fullName: "Sunrisers Hyderabad", imgURL: "teams/SRH.png" },
    { id: 11, name: "DCH", fullName: "Deccan Chargers", imgURL: "teams/DCH.png" },
    { id: 12, name: "RSK", fullName: "Royal Stag Kashmir", imgURL: "teams/RSK.png" },
    { id: 13, name: "GM", fullName: "Goa Marines", imgURL: "teams/GM.png" },
    { id: 14, name: "HA", fullName: "Haryana Archers", imgURL: "teams/HA.png" },
    { id: 15, name: "OJ", fullName: "Odisha Juggernauts", imgURL: "teams/OJ.png" },
    { id: 16, name: "SSK", fullName: "Sikkim Skyhawks", imgURL: "teams/SSK.png" },
    { id: 17, name: "LP", fullName: "Lakshwadeep Pirates", imgURL: "teams/LP.png" },
    { id: 18, name: "AP", fullName: "Aizawl Panthers", imgURL: "teams/AP.png" },
    { id: 19, name: "AT", fullName: "Andaman Tidals", imgURL: "teams/AT.png" },
    { id: 20, name: "HMP", fullName: "HDFC Madhya Pradesh", imgURL: "teams/HMP.png" },
    { id: 21, name: "HJ", fullName: "Himachal Jaguars", imgURL: "teams/HJ.png" },
    { id: 22, name: "CHI", fullName: "Chattisgarh Ironhearts", imgURL: "teams/CHI.png" },
  ];
  return (
    <TeamContext.Provider value={{ teams }}>
      {props.children}
    </TeamContext.Provider>
  );
};

export default TeamContextProvider;
