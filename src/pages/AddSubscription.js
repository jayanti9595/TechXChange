import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_URL } from "../config";

const AddSubscription = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    plan_name: "",
    type: "Free",
    product_limit: "",
    unlimited_products: false,
    image_limit: "",
    view_limit: "",
    unlimited_views: false,
    days: "",
    amount: "",
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/subscription/add`, form);
      navigate("/manage-subscription");
    } catch (err) {
      console.error("Error adding subscription", err);
    }
  };

  return (
    <div className="container mt-4">
      <h3>Add Subscription</h3>
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Plan Name</label>
          <input
            type="text"
            name="plan_name"
            value={form.plan_name}
            onChange={handleChange}
            className="form-control"
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Type</label>
          <select
            name="type"
            value={form.type}
            onChange={handleChange}
            className="form-select"
          >
            <option value="Free">Free</option>
            <option value="Paid">Paid</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Product Limit</label>
          <input
            type="number"
            name="product_limit"
            value={form.product_limit}
            onChange={handleChange}
            className="form-control"
            disabled={form.unlimited_products}
          />
          <div className="form-check mt-2">
            <input
              type="checkbox"
              name="unlimited_products"
              checked={form.unlimited_products}
              onChange={handleChange}
              className="form-check-input"
              id="unlimitedProducts"
            />
            <label className="form-check-label" htmlFor="unlimitedProducts">
              Unlimited
            </label>
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Image Limit</label>
          <input
            type="number"
            name="image_limit"
            value={form.image_limit}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        <div className="mb-3">
          <label className="form-label">View Limit</label>
          <input
            type="number"
            name="view_limit"
            value={form.view_limit}
            onChange={handleChange}
            className="form-control"
            disabled={form.unlimited_views}
          />
          <div className="form-check mt-2">
            <input
              type="checkbox"
              name="unlimited_views"
              checked={form.unlimited_views}
              onChange={handleChange}
              className="form-check-input"
              id="unlimitedViews"
            />
            <label className="form-check-label" htmlFor="unlimitedViews">
              Unlimited
            </label>
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">No. of Days</label>
          <input
            type="number"
            name="days"
            value={form.days}
            onChange={handleChange}
            className="form-control"
          />
        </div>

        {form.type === "Paid" && (
          <div className="mb-3">
            <label className="form-label">Amount</label>
            <input
              type="number"
              name="amount"
              value={form.amount}
              onChange={handleChange}
              className="form-control"
            />
          </div>
        )}

        <button type="submit" className="btn btn-success me-2">
          Save
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/manage-subscription")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default AddSubscription;
