import React from "react";
import LiveKitTest from "./LiveKitTest";
import { useLocation } from 'react-router-dom'; // 👈 You MUST have react-router-dom installed

function App() {
  // 1. Get the current URL location object
  const location = useLocation();
  
  // 2. Create a URLSearchParams object from the location's search string
  const queryParams = new URLSearchParams(location.search);

  // 3. Extract the 'token' and 'roomName' from the query parameters
  // The 'get' method returns null or an empty string if the param isn't found.
  const token = queryParams.get("token");
  const roomName = queryParams.get("roomName");

  // Optional: Add a check to prevent rendering LiveKitTest without essential data
  if (!token || !roomName) {
    return (
      <div className="App">
        <h1>LiveKit Test</h1>
        <p>Error: Missing 'token' or 'roomName' query parameter in the URL. Please ensure your URL looks like: <br/> `http://your-app-url/?token=YOUR_TOKEN&roomName=YOUR_ROOM`</p>
      </div>
    );
  }

  return (
    <div className="App">
      <h1>LiveKit Room: {roomName}</h1>
      <LiveKitTest token={token} roomName={roomName} />
    </div>
  );
}

// Note: If 'App' is your entry point, you must ensure it's wrapped
// in <BrowserRouter> or <HashRouter> higher up in your index.js file.
export default App;