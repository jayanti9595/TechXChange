// import React, { useState, useEffect } from 'react';
// import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
// import { useNavigate, useParams } from 'react-router-dom';
// import axios from 'axios';
// import 'bootstrap/dist/css/bootstrap.min.css';

// const EditPlan = () => {
//   const navigate = useNavigate();
//   const { subscription_id } = useParams();
//   const token = sessionStorage.getItem('token');

//   const [plan, setPlan] = useState({
//     plan_name: "",
//     type: "Free",
//     product_limit: "",
//     unlimited_products: 0,
//     image_limit: "",
//     unlimited_image: 0,
//     search_limit: "",
//     unlimited_search_limit: 0,
//     days: "",
//     amount: 0,
//   });

//   // Fetch Plan Data on Load
//   useEffect(() => {
//     axios.get(`${API_URL}/get_subscription_detail?subscription_id=${subscription_id}`, {
//       headers: { Authorization: `Bearer ${token}` }
//     })
//       .then(res => {
//         if (res.data.success && res.data.subscription_detail) {
//           const detail = res.data.subscription_detail;

//           setPlan({
//             plan_name: detail.plan_name || "",
//             type: detail.type || "Free",
//             product_limit: detail.unlimited_products === 1 ? "" : detail.product_limit || "",
//             unlimited_products: detail.unlimited_products === 1 ? 1 : 0,
//             image_limit: detail.unlimited_image === 1 ? "" : detail.image_limit || "",
//             unlimited_image: detail.unlimited_image === 1 ? 1 : 0,
//             search_limit: detail.unlimited_search_limit === 1 ? "" : detail.search_limit || "",
//             unlimited_search_limit: detail.unlimited_search_limit === 1 ? 1 : 0,
//             days: detail.days || "",
//             amount: detail.type === "Free" ? 0 : detail.amount || "",
//           });
//         }
//       })
//       .catch(err => console.error(err));
//   }, [subscription_id, token]);

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     if (type === "checkbox") {
//       // Clear field if unlimited is checked
//       if (name === "unlimited_products") {
//         setPlan(prev => ({
//           ...prev,
//           unlimited_products: checked ? 1 : 0,
//           product_limit: checked ? "" : prev.product_limit
//         }));
//       } else if (name === "unlimited_image") {
//         setPlan(prev => ({
//           ...prev,
//           unlimited_image: checked ? 1 : 0,
//           image_limit: checked ? "" : prev.image_limit
//         }));
//       } else if (name === "unlimited_search_limit") {
//         setPlan(prev => ({
//           ...prev,
//           unlimited_search_limit: checked ? 1 : 0,
//           search_limit: checked ? "" : prev.search_limit
//         }));
//       }
//     } else if (name === "type") {
//       setPlan(prev => ({
//         ...prev,
//         type: value,
//         amount: value === "Free" ? 0 : prev.amount
//       }));
//     } else {
//       setPlan(prev => ({ ...prev, [name]: value }));
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     axios.post(`${API_URL}/update_subscription?subscription_id=${subscription_id}`, plan, {
//       headers: { Authorization: `Bearer ${token}` }
//     })
//       .then(res => {
//         if (res.data.success) {
//           navigate(`/${APP_PREFIX_PATH}/manage-subscription`);
//         }
//       })
//       .catch(err => console.error(err));
//   };

//   return (
//     <div className="container mt-5">
//       <div className="card shadow-sm">
//         <div className="card-header text-white" style={{background : "#f47b1e"}}>
//           <h4 className="mb-0">Update Plan</h4>
//         </div>
//         <div className="card-body">
//           <form onSubmit={handleSubmit}>

//             {/* Plan Type */}
//             <div className="mb-3">
//               <label className="form-label">Plan Type</label>
//               <select
//                 name="type"
//                 className="form-select"
//                 value={plan.type}
//                 onChange={handleChange}
//               >
//                 <option value="Free">Free</option>
//                 <option value="Paid">Paid</option>
//               </select>
//             </div>

//             {/* Plan Name */}
//             <div className="mb-3">
//               <label className="form-label">Plan Name</label>
//               <input
//                 type="text"
//                 name="plan_name"
//                 className="form-control"
//                 placeholder="Enter Plan Name"
//                 value={plan.plan_name}
//                 onChange={handleChange}
//                 required
//               />
//             </div>

//             {/* Product Limit */}
//             <div className="mb-3 row">
//               <div className="col-md-6">
//                 <label className="form-label">Product Limit</label>
//                 <input
//                   type="number"
//                   name="product_limit"
//                   className="form-control"
//                   placeholder="Enter Product Limit"
//                   value={plan.product_limit}
//                   onChange={handleChange}
//                   disabled={plan.unlimited_products === 1}
//                 />
//               </div>
//               <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
//                 <div className="form-check">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     name="unlimited_products"
//                     checked={plan.unlimited_products === 1}
//                     onChange={handleChange}
//                     id="unlimitedProducts"
//                   />
//                   <label className="form-check-label" htmlFor="unlimitedProducts">
//                     Unlimited Products
//                   </label>
//                 </div>
//               </div>
//             </div>

//             {/* Image Limit */}
//             <div className="mb-3 row">
//               <div className="col-md-6">
//                 <label className="form-label">Image Limit</label>
//                 <input
//                   type="number"
//                   name="image_limit"
//                   className="form-control"
//                   placeholder="Enter Image Limit"
//                   value={plan.image_limit}
//                   onChange={handleChange}
//                   disabled={plan.unlimited_image === 1}
//                 />
//               </div>
//               <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
//                 <div className="form-check">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     name="unlimited_image"
//                     checked={plan.unlimited_image === 1}
//                     onChange={handleChange}
//                     id="unlimitedImage"
//                   />
//                   <label className="form-check-label" htmlFor="unlimitedImage">
//                     Unlimited Images
//                   </label>
//                 </div>
//               </div>
//             </div>

//             {/* Search Limit */}
//             <div className="mb-3 row">
//               <div className="col-md-6">
//                 <label className="form-label">Search Limit</label>
//                 <input
//                   type="number"
//                   name="search_limit"
//                   className="form-control"
//                   placeholder="Enter Search Limit"
//                   value={plan.search_limit}
//                   onChange={handleChange}
//                   disabled={plan.unlimited_search_limit === 1}
//                 />
//               </div>
//               <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
//                 <div className="form-check">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     name="unlimited_search_limit"
//                     checked={plan.unlimited_search_limit === 1}
//                     onChange={handleChange}
//                     id="unlimitedSearch"
//                   />
//                   <label className="form-check-label" htmlFor="unlimitedSearch">
//                     Unlimited Search
//                   </label>
//                 </div>
//               </div>
//             </div>

//             {/* Days */}
//             <div className="mb-3">
//               <label className="form-label">Days</label>
//               <input
//                 type="number"
//                 name="days"
//                 className="form-control"
//                 placeholder="Enter Number of Days"
//                 value={plan.days}
//                 onChange={handleChange}
//                 required
//               />
//             </div>

//             {/* Amount (Hide if Free) */}
//             {plan.type === "Paid" && (
//               <div className="mb-3">
//                 <label className="form-label">Amount</label>
//                 <input
//                   type="number"
//                   name="amount"
//                   className="form-control"
//                   placeholder="Enter Amount"
//                   value={plan.amount}
//                   onChange={handleChange}
//                   required
//                 />
//               </div>
//             )}

//             <div className="text-end">
//               <button type="submit" className='send-btn btn-primary'>Update Plan</button>
//             </div>

//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default EditPlan;
import React, { useState, useEffect } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";
import { decode as base64_decode } from "base-64";

const userTypeOptions = [
  { id: 0, label: "ALL" },
  { id: 1, label: "Importers" },
  { id: 2, label: "Traders" },
  { id: 3, label: "Retailers" },
];

const EditPlan = () => {
  const navigate = useNavigate();
  const { subscription_id } = useParams();
  const token = sessionStorage.getItem("token");

  const [plan, setPlan] = useState({
    plan_name: "",
    type: "Free",
    product_limit: "",
    unlimited_products: 0,
    image_limit: "",
    unlimited_images: 0,       // plural to match backend
    search_limit: "",
    unlimited_search_limit: 0,
    days: "",
    amount: 0,
  });

  const [userTypes, setUserTypes] = useState([]);

  useEffect(() => {
    axios
      .get(`${API_URL}/get_subscription_detail?subscription_id=${base64_decode(subscription_id)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.success && res.data.subscription_detail) {
          const detail = res.data.subscription_detail;

          setPlan({
            plan_name: detail.plan_name || "",
            type: detail.type || "Free",
            product_limit: detail.unlimited_products === 1 ? "" : detail.product_limit || "",
            unlimited_products: detail.unlimited_products === 1 ? 1 : 0,
            image_limit: detail.unlimited_images === 1 ? "" : detail.image_limit || "",
            unlimited_images: detail.unlimited_images === 1 ? 1 : 0,
            search_limit: detail.unlimited_search_limit === 1 ? "" : detail.search_limit || "",
            unlimited_search_limit: detail.unlimited_search_limit === 1 ? 1 : 0,
            days: detail.days || "",
            amount: detail.type === "Free" ? 0 : detail.amount || 0,
          });

          if (detail.user_types) {
            const typesArray = detail.user_types.split(",").map((v) => parseInt(v, 10));
            setUserTypes(typesArray);
          }
        }
      })
      .catch((err) => console.error(err));
  }, [subscription_id, token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      if (name === "unlimited_products") {
        setPlan((prev) => ({
          ...prev,
          unlimited_products: checked ? 1 : 0,
          product_limit: checked ? "" : prev.product_limit,
        }));
      } else if (name === "unlimited_images") {
        setPlan((prev) => ({
          ...prev,
          unlimited_images: checked ? 1 : 0,
          image_limit: checked ? "" : prev.image_limit,
        }));
      } else if (name === "unlimited_search_limit") {
        setPlan((prev) => ({
          ...prev,
          unlimited_search_limit: checked ? 1 : 0,
          search_limit: checked ? "" : prev.search_limit,
        }));
      }
    } else if (name === "type") {
      setPlan((prev) => ({
        ...prev,
        type: value,
        amount: value === "Free" ? 0 : prev.amount,
      }));
    } else {
      setPlan((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUserTypesChange = (e) => {
    const val = parseInt(e.target.value, 10);
    let updatedTypes = [...userTypes];

    if (val === 0) {
      if (e.target.checked) {
        updatedTypes = [0];
      } else {
        updatedTypes = [];
      }
    } else {
      if (e.target.checked) {
        if (!updatedTypes.includes(val)) updatedTypes.push(val);
        updatedTypes = updatedTypes.filter((id) => id !== 0);
      } else {
        updatedTypes = updatedTypes.filter((id) => id !== val);
      }
    }
    setUserTypes(updatedTypes);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const cleanNumber = (val) => (val === "" ? null : Number(val));

    const payload = {
      plan_name: plan.plan_name,
      type: plan.type,
      product_limit: cleanNumber(plan.product_limit),
      unlimited_products: plan.unlimited_products,
      image_limit: cleanNumber(plan.image_limit),
      unlimited_images: plan.unlimited_images,
      search_limit: cleanNumber(plan.search_limit),
      unlimited_search_limit: plan.unlimited_search_limit,
      days: Number(plan.days),
      amount: Number(plan.amount),
      user_types: userTypes.length > 0 ? userTypes.join(",") : "",
    };

    axios
      .post(`${API_URL}/update_subscription?subscription_id=${base64_decode(subscription_id)}`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.success) {
          navigate(`/${APP_PREFIX_PATH}/manage-subscription`);
        } else {
          alert("Update failed");
        }
      })
      .catch((err) => {
        console.error(err);
        alert("Something went wrong");
      });
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-header text-white" style={{ background: "#f47b1e" }}>
          <h4 className="mb-0">Update Plan</h4>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            {/* Plan Type */}
            <div className="mb-3">
              <label className="form-label">Plan Type</label>
              <select
                name="type"
                className="form-select"
                value={plan.type}
                onChange={handleChange}
              >
                <option value="Free">Free</option>
                <option value="Paid">Paid</option>
              </select>
            </div>

            {/* Plan Name */}
            <div className="mb-3">
              <label className="form-label">Plan Name</label>
              <input
                type="text"
                name="plan_name"
                className="form-control"
                placeholder="Enter Plan Name"
                value={plan.plan_name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Product Limit */}
            <div className="mb-3 row">
              <div className="col-md-6">
                <label className="form-label">Product Limit</label>
                <input
                  type="number"
                  name="product_limit"
                  className="form-control"
                  placeholder="Enter Product Limit"
                  value={plan.product_limit}
                  onChange={handleChange}
                  disabled={plan.unlimited_products === 1}
                />
              </div>
              <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="unlimited_products"
                    checked={plan.unlimited_products === 1}
                    onChange={handleChange}
                    id="unlimitedProducts"
                  />
                  <label className="form-check-label" htmlFor="unlimitedProducts">
                    Unlimited Products
                  </label>
                </div>
              </div>
            </div>

            {/* Image Limit */}
            <div className="mb-3 row">
              <div className="col-md-6">
                <label className="form-label">Image Limit</label>
                <input
                  type="number"
                  name="image_limit"
                  className="form-control"
                  placeholder="Enter Image Limit"
                  value={plan.image_limit}
                  onChange={handleChange}
                  disabled={plan.unlimited_images === 1}
                />
              </div>
              <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="unlimited_images"
                    checked={plan.unlimited_images === 1}
                    onChange={handleChange}
                    id="unlimitedImages"
                  />
                  <label className="form-check-label" htmlFor="unlimitedImages">
                    Unlimited Images
                  </label>
                </div>
              </div>
            </div>

            {/* Search Limit */}
            <div className="mb-3 row">
              <div className="col-md-6">
                <label className="form-label">Search Limit</label>
                <input
                  type="number"
                  name="search_limit"
                  className="form-control"
                  placeholder="Enter Search Limit"
                  value={plan.search_limit}
                  onChange={handleChange}
                  disabled={plan.unlimited_search_limit === 1}
                />
              </div>
              <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    name="unlimited_search_limit"
                    checked={plan.unlimited_search_limit === 1}
                    onChange={handleChange}
                    id="unlimitedSearch"
                  />
                  <label className="form-check-label" htmlFor="unlimitedSearch">
                    Unlimited Search
                  </label>
                </div>
              </div>
            </div>

            {/* Days */}
            <div className="mb-3">
              <label className="form-label">Days</label>
              <input
                type="number"
                name="days"
                className="form-control"
                placeholder="Enter number of days"
                value={plan.days}
                onChange={handleChange}
                required
              />
            </div>

            {/* Amount */}
            <div className="mb-3">
              <label className="form-label">Amount</label>
              <input
                type="number"
                name="amount"
                className="form-control"
                placeholder="Enter amount"
                value={plan.amount}
                onChange={handleChange}
                disabled={plan.type === "Free"}
                required
              />
            </div>

            {/* User Types */}
            <div className="mb-3">
              <label className="form-label">Available For</label>
              <div>
                {userTypeOptions.map((userType) => (
                  <div className="form-check form-check-inline" key={userType.id}>
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={`userType${userType.id}`}
                      value={userType.id}
                      checked={userTypes.includes(userType.id)}
                      onChange={handleUserTypesChange}
                    />
                    <label className="form-check-label" htmlFor={`userType${userType.id}`}>
                      {userType.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button type="submit" className="btn btn-primary">
              Update Plan
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditPlan;

