
//import { useNavigate } from "react-router-dom";
//import { useAuth } from "../context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import "./dashboard.css";

function Dashboard() {
  //const { setIsLoggedIn } = useAuth();
  //const navigate = useNavigate();

  // const handleLogout = () => {
  //   localStorage.removeItem("token");
  //   setIsLoggedIn(false);
  //   navigate("/login");
  // };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["todoStats"],
    queryFn: async () => {
      const res = await axios.get("http://localhost:5000/todos/stats", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      return res.data;
    },
  });

  return (
    <div className="dashboard-container">
      <h1 className="dashboard-title">Dashboard</h1>

      {isLoading && <p>Loading stats...</p>}

      {isError ? (
        <p className="error-message"> Could not load dashboard stats. Please login again.</p>
      ) : data ? (
        <div className="statBox">
          <p className="stat-item">Total Todos: {data.total}</p>
          <p className="stat-item">Completed: {data.completed}</p>
          <p className="stat-item">Active: {data.active}</p>
        </div>
      ) : (
        <p>No data available.</p>
      )}

      {/* <button className="dashboardbutton" onClick={handleLogout}>
        Logout
      </button> */}
    </div>
  );
}

export default Dashboard;
