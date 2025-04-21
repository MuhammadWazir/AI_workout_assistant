import { useState, useEffect } from "react"
import DatePicker from "react-datepicker"
import "react-datepicker/dist/react-datepicker.css"
import axios from "axios"
import WorkoutCard from "../WorkoutCard/WorkoutCard"
// import "./workout-tracker.css"
import { useNavigate } from "react-router-dom"
import { jwtDecode } from "jwt-decode";

const WorkoutTracker = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [workoutData, setWorkoutData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchWorkoutData = async (date) => {
    setLoading(true)
    setError(null)
    try {
      // Format date as YYYY-MM-DD
      const workout_date = date.toISOString().split("T")[0]
      const token = localStorage.getItem("access_token");
      const decodedToken = jwtDecode(token); // Use a library like `jwt-decode`
      if (decodedToken.exp * 1000 < Date.now()) {
        localStorage.removeItem("access_token");
        navigate("/login");
      }
      console.log(localStorage.getItem("access_token"))
      const response = await axios.get(`http://localhost:8080/Exercise/date/${workout_date}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      })
      console.log("API Response:", response.data); 
      setWorkoutData(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Error fetching workout data:", err)
      if (err.response && err.response.status === 404) {
        setWorkoutData([])
        setError("No workouts found for this date.")
      } else {
        setError("Failed to load workout data. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchWorkoutData(selectedDate)
  }, [selectedDate])

  const handleDateChange = (date) => {
    setSelectedDate(date)
  }

  return (
    <div className="workout-tracker-container">
      <div className="tracker-header">
        <h1>Workout Tracker</h1>
        <p>View your past workout performance</p>
      </div>

      <div className="date-picker-container">
        <label htmlFor="workout-date">Select Date:</label>
        <DatePicker
          id="workout-date"
          selected={selectedDate}
          onChange={handleDateChange}
          dateFormat="MMMM d, yyyy"
          maxDate={new Date()}
          className="date-picker"
        />
      </div>

      <div className="workout-content">
        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading workout data...</p>
          </div>
        ) : error ? (
          <div className="error-message">
            <p>{error}</p>
          </div>
        ) : workoutData.length > 0 ? (
          <div className="workout-cards">
            {workoutData.map((workout) => (
              <WorkoutCard key={workout.id} workout={workout} selectedDate={selectedDate} />
            ))}
          </div>
        ) : (
          <div className="no-data-message">
            <p>No workout data available for this date.</p>
            <p>Complete some exercises to see your progress!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default WorkoutTracker
