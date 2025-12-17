// import React, { useState } from "react";
// import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
// import { useNavigate } from "react-router-dom";
// import axios from "axios";
// import "bootstrap/dist/css/bootstrap.min.css";

// const AddPlan = () => {
//   const navigate = useNavigate();
//   const token = sessionStorage.getItem("token");

//   const [plan, setPlan] = useState({
//     plan_name: "",
//     type: "Free",
//     product_limit: "",
//     unlimited_products: 0,
//     image_limit: "",
//     unlimited_images: 0, // ✅ Added for Image Limit
//     search_limit: "",
//     unlimited_search_limit: 0,
//     days: "",
//     amount: "",
//   });

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     if (type === "checkbox") {
//       setPlan((prev) => ({ ...prev, [name]: checked ? 1 : 0 }));
//     } else {
//       setPlan((prev) => ({ ...prev, [name]: value }));
//     }
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     axios
//       .post(`${API_URL}/add_subscription`, plan, {
//         headers: { Authorization: `Bearer ${token}` },
//       })
//       .then((res) => {
//         if (res.data.success) {
//           navigate(`/${APP_PREFIX_PATH}/manage-subscription`);
//         }
//       })
//       .catch((err) => console.error(err));
//   };

//   return (
//     <div className="container mt-5">
//       <div className="card shadow-sm">
//         <div
//           className="card-header text-white"
//           style={{ background: "#f47b1e" }}
//         >
//           <h4 className="mb-0">Create Plan</h4>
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
//                 onChange={(e) => {
//                   const value = e.target.value;
//                   setPlan((prev) => ({
//                     ...prev,
//                     type: value,
//                     amount: value === "Free" ? 0 : prev.amount, // ✅ Amount = 0 if Free
//                   }));
//                 }}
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
//                   <label
//                     className="form-check-label"
//                     htmlFor="unlimitedProducts"
//                   >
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
//                   disabled={plan.unlimited_images === 1} // ✅ Disabled if unlimited
//                 />
//               </div>
//               <div className="col-md-6 d-flex align-items-center mt-4 mt-md-0">
//                 <div className="form-check">
//                   <input
//                     className="form-check-input"
//                     type="checkbox"
//                     name="unlimited_images" // ✅ Checkbox for Image Limit
//                     checked={plan.unlimited_images === 1}
//                     onChange={handleChange}
//                     id="unlimitedImages"
//                   />
//                   <label className="form-check-label" htmlFor="unlimitedImages">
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

//             {/* Days & Amount */}
//             <div className="mb-3 row">
//               <div className="col-md-6">
//                 <label className="form-label">Days</label>
//                 <input
//                   type="number"
//                   name="days"
//                   className="form-control"
//                   placeholder="Enter Number of Days"
//                   value={plan.days}
//                   onChange={handleChange}
//                   required
//                 />
//               </div>
//               {plan.type === "Paid" && (
//                 <div className="col-md-6">
//                   <label className="form-label">Amount</label>
//                   <input
//                     type="number"
//                     name="amount"
//                     className="form-control"
//                     placeholder="Enter Amount"
//                     value={plan.amount}
//                     onChange={handleChange}
//                     required
//                   />
//                 </div>
//               )}
//             </div>

//             <div className="text-end">
//               <button type="submit" className="send-btn btn-primary">
//                 Create Plan
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AddPlan;
import React, { useState } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "bootstrap/dist/css/bootstrap.min.css";

const AddPlan = () => {
  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  const [plan, setPlan] = useState({
    plan_name: "",
    type: "Free",
    product_limit: "",
    unlimited_products: 0,
    image_limit: "",
    unlimited_images: 0,
    search_limit: "",
    unlimited_search_limit: 0,
    days: "",
    amount: "",
    user_types: [], // Array of numbers now
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox" && name === "user_types") {
      const valNum = Number(value);
      const updatedTypes = checked
        ? [...plan.user_types, valNum]
        : plan.user_types.filter((item) => item !== valNum);

      setPlan((prev) => ({ ...prev, user_types: updatedTypes }));
    } else if (type === "checkbox") {
      setPlan((prev) => ({ ...prev, [name]: checked ? 1 : 0 }));
    } else {
      setPlan((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .post(`${API_URL}/add_subscription`, plan, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.success) {
          navigate(`/${APP_PREFIX_PATH}/manage-subscription`);
        }
      })
      .catch((err) => console.error(err));
  };

  return (
    <div className="container mt-5">
      <div className="card shadow-sm">
        <div className="card-header text-white" style={{ background: "#f47b1e" }}>
          <h4 className="mb-0">Create Plan</h4>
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
                onChange={(e) => {
                  const value = e.target.value;
                  setPlan((prev) => ({
                    ...prev,
                    type: value,
                    amount: value === "Free" ? 0 : prev.amount,
                  }));
                }}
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

            {/* User Type Selection */}
            <div className="mb-3">
              <label className="form-label">Available For</label>
              <div className="row">
                {[0, 1, 2, 3].map((type) => {
                  const labels = ["All", "Importer", "Exporter", "Retailer"];
                  return (
                    <div className="col-md-3" key={type}>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          name="user_types"
                          value={type}
                          checked={plan.user_types.includes(type)}
                          onChange={handleChange}
                          id={`user-type-${type}`}
                        />
                        <label className="form-check-label" htmlFor={`user-type-${type}`}>
                          {labels[type]}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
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

            {/* Days & Amount */}
            <div className="mb-3 row">
              <div className="col-md-6">
                <label className="form-label">Days</label>
                <input
                  type="number"
                  name="days"
                  className="form-control"
                  placeholder="Enter Number of Days"
                  value={plan.days}
                  onChange={handleChange}
                  required
                />
              </div>
              {plan.type === "Paid" && (
                <div className="col-md-6">
                  <label className="form-label">Amount</label>
                  <input
                    type="number"
                    name="amount"
                    className="form-control"
                    placeholder="Enter Amount"
                    value={plan.amount}
                    onChange={handleChange}
                    required
                  />
                </div>
              )}
            </div>

            <div className="text-end">
              <button type="submit" className="send-btn btn-primary">
                Create Plan
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddPlan;

