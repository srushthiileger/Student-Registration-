// frontend/src/App.jsx

import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
  const [habitName, setHabitName] = useState("");
  const [habits, setHabits] = useState([]);
  const [checkinsByHabit, setCheckinsByHabit] = useState({});
  const [loading, setLoading] = useState(true);

  // Get today's date
  const today = new Date().toISOString().split("T")[0];

  // Fetch habits and checkins
  const refreshAll = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/habits`);
      const habitData = await res.json();

      setHabits(habitData);

      const allCheckins = {};

      for (const habit of habitData) {
        const r = await fetch(
          `${API_URL}/habits/${habit.id}/checkins`
        );
        allCheckins[habit.id] = await r.json();
      }

      setCheckinsByHabit(allCheckins);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // Add Habit
  const addHabit = async () => {
    if (!habitName.trim()) return;

    try {
      await fetch(`${API_URL}/habits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: habitName.trim(),
        }),
      });

      setHabitName("");
      refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Check In
  const checkIn = async (id) => {
    try {
      await fetch(`${API_URL}/habits/${id}/checkin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({}),
      });

      refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Habit
  const deleteHabit = async (id) => {
    try {
      await fetch(`${API_URL}/habits/${id}`, {
        method: "DELETE",
      });

      refreshAll();
    } catch (err) {
      console.error(err);
    }
  };

  // Last 7 Days
  const getLast7Days = () => {
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);

      days.push({
        date: d.toISOString().split("T")[0],
        day: d.getDate(),
      });
    }

    return days;
  };

  return (
    <div className="container">
      <h1>🔥 Habit Tracker</h1>

      <div className="newHabit">
        <input
          type="text"
          placeholder="e.g. Drink 2L water"
          value={habitName}
          onChange={(e) => setHabitName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") addHabit();
          }}
        />

        <button onClick={addHabit}>
          Add Habit
        </button>
      </div>

      {loading ? (
        <p>Loading your habits...</p>
      ) : habits.length === 0 ? (
        <p>No habits yet. Add one above to get started!</p>
      ) : (
        habits.map((habit) => {
          const dates =
            checkinsByHabit[habit.id] || [];

          const checkedToday =
            dates.includes(today);

          return (
            <div
              className="habit-card"
              key={habit.id}
            >
              <h3>{habit.name}</h3>

              {habit.streak > 0 ? (
                <p className="streak">
                  🔥 {habit.streak} day streak
                </p>
              ) : (
                <p>
                  No streak yet — check in today!
                </p>
              )}

              <button
                disabled={checkedToday}
                onClick={() =>
                  checkIn(habit.id)
                }
              >
                {checkedToday
                  ? "✅ Checked in today"
                  : "Check In"}
              </button>

              <div className="history">
                {getLast7Days().map((d) => (
                  <div
                    key={d.date}
                    className={
                      dates.includes(d.date)
                        ? "day done"
                        : "day"
                    }
                  >
                    {d.day}
                  </div>
                ))}
              </div>

              <button
                className="delete"
                onClick={() =>
                  deleteHabit(habit.id)
                }
              >
                Delete Habit
              </button>
            </div>
          );
        })
      )}
    </div>
  );
}

export default App;