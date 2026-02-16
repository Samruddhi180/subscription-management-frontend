import React, { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    user_email: "",
    plan_name: "",
    start_date: "",
    end_date: "",
    monthly_cost: "",
    status: "Active",
  });

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const fetchSubscriptions = async () => {
    try {
      const response = await axios.get(
        "http://localhost:5000/subscriptions"
      );
      setSubscriptions(response.data);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      toast.error("Failed to fetch subscriptions");
    }
  };

  const calculateRemainingDays = (endDate) => {
    const today = new Date();
    const end = new Date(endDate);
    const difference = end - today;
    return Math.ceil(difference / (1000 * 60 * 60 * 24));
  };

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Handle submit (Add + Update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/subscriptions/${editingId}`,
          formData
        );
        toast.success("Subscription updated successfully!");
        setEditingId(null);
      } else {
        await axios.post(
          "http://localhost:5000/subscriptions",
          formData
        );
        toast.success("Subscription added successfully!");
      }

      fetchSubscriptions();
      setShowModal(false);

      setFormData({
        user_email: "",
        plan_name: "",
        start_date: "",
        end_date: "",
        monthly_cost: "",
        status: "Active",
      });

    } catch (error) {
      console.error(error);
      toast.error("Something went wrong!");
    }
  };

  // Handle Edit
  const handleEdit = (subscription) => {
    setFormData({
      user_email: subscription.user_email,
      plan_name: subscription.plan_name,
      start_date: subscription.start_date.split("T")[0],
      end_date: subscription.end_date.split("T")[0],
      monthly_cost: subscription.monthly_cost,
      status: subscription.status,
    });

    setEditingId(subscription.subscription_id);
    setShowModal(true);
  };

  // Handle Delete
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this subscription?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://localhost:5000/subscriptions/${id}`
      );
      toast.success("Subscription deleted successfully!");
      fetchSubscriptions();
    } catch (error) {
      toast.error("Something went wrong!");
    }
  };

  return (
    <div className="container">
      <h1>Subscription Management System</h1>

      <button
        style={{ marginBottom: "20px" }}
        onClick={() => {
          setEditingId(null);
          setFormData({
            user_email: "",
            plan_name: "",
            start_date: "",
            end_date: "",
            monthly_cost: "",
            status: "Active",
          });
          setShowModal(true);
        }}
      >
        + Add New Subscription
      </button>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>
              {editingId
                ? "Edit Subscription"
                : "Add Subscription"}
            </h3>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <input
                  type="email"
                  name="user_email"
                  placeholder="Email"
                  value={formData.user_email}
                  onChange={handleChange}
                  required
                />

                <input
                  type="text"
                  name="plan_name"
                  placeholder="Plan Name"
                  value={formData.plan_name}
                  onChange={handleChange}
                  required
                />

                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  required
                />

                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  required
                />

                <input
                  type="number"
                  name="monthly_cost"
                  placeholder="Monthly Cost"
                  value={formData.monthly_cost}
                  onChange={handleChange}
                  required
                />

                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Expired">Expired</option>
                  <option value="Cancelled">
                    Cancelled
                  </option>
                </select>
              </div>

              <div style={{ marginTop: "15px" }}>
                <button type="submit">
                  {editingId ? "Update" : "Add"}
                </button>

                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  style={{
                    marginLeft: "10px",
                    background: "gray",
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <hr />

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Email</th>
            <th>Plan</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Monthly Cost</th>
            <th>Status</th>
            <th>Remaining Days</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {subscriptions.map((sub) => (
            <tr key={sub.subscription_id}>
              <td>{sub.user_email}</td>
              <td>{sub.plan_name}</td>
              <td>{sub.start_date.split("T")[0]}</td>
              <td>{sub.end_date.split("T")[0]}</td>
              <td>{sub.monthly_cost}</td>

              <td>
                <span
                  className={`status-badge ${sub.status.toLowerCase()}`}
                >
                  {sub.status}
                </span>
              </td>

              <td
                style={{
                  color:
                    calculateRemainingDays(sub.end_date) < 0
                      ? "red"
                      : "inherit",
                  fontWeight:
                    calculateRemainingDays(sub.end_date) < 0
                      ? "bold"
                      : "normal",
                }}
              >
                {calculateRemainingDays(sub.end_date) >= 0
                  ? calculateRemainingDays(sub.end_date)
                  : "Expired"}
              </td>

              <td>
                <button
                  className="action-btn edit-btn"
                  onClick={() => handleEdit(sub)}
                >
                  Edit
                </button>

                <button
                  className="action-btn delete-btn"
                  onClick={() =>
                    handleDelete(sub.subscription_id)
                  }
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ToastContainer position="top-right" autoClose={2000} />
    </div>
  );
}

export default App;
