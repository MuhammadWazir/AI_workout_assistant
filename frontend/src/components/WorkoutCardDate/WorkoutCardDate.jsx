"use client"

import { useNavigate } from "react-router-dom"
import { CircularProgressbar, buildStyles } from "react-circular-progressbar"
import "react-circular-progressbar/dist/styles.css"
import "./workout-card-date.css"

const WorkoutCardDate = ({ workout, selectedDate }) => {
  const navigate = useNavigate()

  const handleCardClick = () => {
    const reportData = {
      exercise_name: workout.exercise_name,
      workout_date: workout.workout_date, 
      rep_count: workout.rep_count,
      mistake_percentages: workout.mistake_percentages,
      score: workout.score,
    };
    navigate(`/report/${workout.exercise_name}`, {
      state: {report: reportData },
    })
  }

  // Format exercise name for display
  const formatExerciseName = (name) => {
    return name
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }

  // Get color based on score
  const getScoreColor = (score) => {
    if (score >= 80) return "#4CAF50" // Green
    if (score >= 60) return "#8BC34A" // Light Green
    if (score >= 40) return "#FFC107" // Yellow
    if (score >= 20) return "#FF9800" // Orange
    return "#F44336" // Red
  }

  return (
    <div className="workout-card" onClick={handleCardClick}>
      <div className="workout-card-header">
        <h3>{formatExerciseName(workout.exercise_name)}</h3>
        <span className="workout-time">
          {new Date(workout.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>

      <div className="workout-card-content">
        <div className="workout-score">
          <div className="score-circle">
            <CircularProgressbar
              value={workout.score}
              text={`${Math.round(workout.score)}%`}
              styles={buildStyles({
                textSize: "22px",
                pathColor: getScoreColor(workout.score),
                textColor: "#333",
                trailColor: "#d6d6d6",
              })}
            />
          </div>
          <p>Form Score</p>
        </div>

        <div className="workout-details">
          <div className="detail-item">
            <span className="detail-label">Reps:</span>
            <span className="detail-value">{workout.rep_count}</span>
          </div>

          <div className="detail-item">
            <span className="detail-label">Attempts:</span>
            <span className="detail-value">{workout.total_attempts}</span>
          </div>

          {Object.keys(workout.mistake_percentages).length > 0 && (
            <div className="detail-item mistakes">
              <span className="detail-label">Top Issue:</span>
              <span className="detail-value">
                {Object.entries(workout.mistake_percentages)
                  .sort(([, a], [, b]) => b - a)[0][0]
                  .split("_")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="workout-card-footer">
        <span>View Details</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </div>
    </div>
  )
}

export default WorkoutCardDate
