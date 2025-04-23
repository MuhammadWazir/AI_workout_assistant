import { useState, useEffect } from "react"
import axios from "axios"
import WorkoutCardByName from "../WorkoutCardByName/WorkoutCardByName"
import "./workout-tracker-by-name.css"
import { useNavigate } from "react-router-dom"
import { jwtDecode } from "jwt-decode";

const exerciseOptions = [
  { value: "plank", label: "Plank" },
  { value: "bicep_curls", label: "Bicep Curls" },
  { value: "lunges", label: "Lunges" },
  { value: "bench_press", label: "Bench Press" },
  { value: "lateral_raises", label: "Lateral Raises" },
  { value: "shoulder_press", label: "Shoulder Press" },
  { value: "cable_lateral_raises", label: "Cable Lateral Raises" },
  { value: "cable_crossover", label: "Cable Crossover" },
  { value: "rope_overhead_extensions", label: "Rope Overhead Extensions" },
  { value: "inclined_dumbell_press", label: "Inclined Dumbbell Press" },
]

const WorkoutTrackerByName = () => {
  const [exercise_name, setExercise_name] = useState(exerciseOptions[0].value)
  const [workoutData, setWorkoutData] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const navigate = useNavigate();

  const fetchWorkoutData = async (exercise_name) => {
    setLoading(true)
    setError(null)
    const token = localStorage.getItem("access_token");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        if (decodedToken.exp * 1000 < Date.now()) {
          localStorage.removeItem("access_token");
          navigate("/login");
        }
      } catch (error) {
        // Handle invalid/expired tokens
        console.error("Invalid token:", error);
        localStorage.removeItem("access_token");
        navigate("/login");
      }
    }
    try {
        const response = await axios.get(`http://localhost:8080/Exercise/${exercise_name}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("access_token")}`,
            },
            
        })
        if (Array.isArray(response.data)) {
            setWorkoutData(response.data);
          } else {
            setWorkoutData([]);
            setError("Invalid data format received.");
          }
    } catch (err) {
      console.error("Error fetching workout data:", err)
      if (err.response && err.response.status === 404) {
        setWorkoutData(null)
        setError("No workout data found for this exercise.")
      } else {
        setError("Failed to load workout data. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (exercise_name) {
      fetchWorkoutData(exercise_name)
    }
  }, [exercise_name])
  useEffect(() => {
    console.log("Updated workoutData:", workoutData);
  }, [workoutData]);

  const handleExerciseChange = (e) => {
    setExercise_name(e.target.value)
  }

  return (
    <div className="workout-tracker-container light-mode">
      <div className="tracker-header">
        <h1>Exercise Tracker</h1>
        <p>View your performance by exercise</p>
      </div>

      <div className="exercise-selector-container">
        <label htmlFor="exercise-select">Select Exercise:</label>
        <select
          id="exercise-select"
          value={exercise_name}
          onChange={handleExerciseChange}
          className="exercise-select"
        >
          {exerciseOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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
        ) :workoutData?.length > 0 ? (
            <div className="workout-cards">
            {workoutData.map((workout) => (
              <WorkoutCardByName key={workout.id} workout={workout} />
            ))}
          </div>
        ) : (
          <div className="no-data-message">
            <p>No workout data available for this exercise.</p>
            <p>Complete this exercise to see your progress!</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default WorkoutTrackerByName
