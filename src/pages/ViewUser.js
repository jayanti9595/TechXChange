// import React, { useRef, useState, useEffect, useMemo } from "react";
// import "../assets/css/users.scss";
// import { APP_PREFIX_PATH, API_URL } from "../config/AppConfig";
// import Breadcrumbs from "../components/Breadcrumbs";
// import { useParams, useNavigate, Link } from "react-router-dom";
// import { decode as base64_decode, encode as base64_encode } from "base-64";
// import {
//   BsEyeFill,
//   BsXCircleFill,
//   BsPencilSquare,
//   BsCheckCircleFill,
// } from "react-icons/bs";
// import axios from "axios";
// import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
// import Swal from "sweetalert2";

// const ViewUser = () => {
//   const token = sessionStorage.getItem("token");
//   const [user_data, setUserDetails] = useState({});
//   const [userProducts, setUserProducts] = useState([]);
//   const [filteredProducts, setFilteredProducts] = useState([]);
//   const [userViewedProducts, setUserViewedProducts] = useState([]);
//   const [filteredViewedProducts, setFilteredViewedProducts] = useState([]);
//   const [userViewedByOthers, setUserViewedByOthers] = useState([]);
//   const [filteredViewedByOthers, setFilteredViewedByOthers] = useState([]);

//   const [usersPerPage, setUsersPerPage] = useState(15);

//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [loading, setLoading] = useState(true);
//   const [productsLoading, setProductsLoading] = useState(true);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [selectedIndex, setSelectedIndex] = useState(null);
//   const [showStatusModal, setShowStatusModal] = useState(false);
//   const [actionType, setActionType] = useState("");
//   const [selectedUser, setSelectedUser] = useState(null);
//   const [categoryData, setCategoryData] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState("");

//   const [activeTab, setActiveTab] = useState("products");

//   const dropdownRefs = useRef([]);
//   const { user_id } = useParams();
//   const navigate = useNavigate();

//   const decode_user_id = base64_decode(user_id);
//   const productsPerPage = 50;

//   const breadcrumbItems = [
//     { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
//     {
//       label: `${
//         user_data.user_type === 1 ? "Manage Exporters" : "Manage Traders"
//       }`,
//     },
//   ];

//   useEffect(() => {
//     fetchUserDetail();
//     fetchUserProducts();
//     fetchCategoryData();
//     fetchUserViewedProducts();
//     fetchUserViewedByOthers();
//   }, []);

//   const fetchCategoryData = async () => {
//     try {
//       const response = await axios.get(`${API_URL}/get_category?user_id=1`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
//       setCategoryData(response.data.categories_arr || []);
//     } catch (error) {
//       console.error("Error fetching categories:", error);
//     }
//   };

//   const fetchUserDetail = async () => {
//     setLoading(true);
//     try {
//       const token = sessionStorage.getItem("token");
//       const response = await axios.get(
//         `${API_URL}/get_user_data/${decode_user_id}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (response.data.key === "authenticateFailed") {
//         sessionStorage.clear();
//         navigate(`${APP_PREFIX_PATH}/`);
//         return;
//       }

//       if (response.data.success) {
//         setUserDetails(response.data.user);
//       }
//     } catch (error) {
//       console.error("Error fetching user details:", error);
//       if (error.response?.status === 401) {
//         sessionStorage.clear();
//         navigate(`${APP_PREFIX_PATH}/`);
//       }
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchUserProducts = async () => {
//     setProductsLoading(true);
//     try {
//       const token = sessionStorage.getItem("token");
//       const response = await axios.get(
//         `${API_URL}/get_my_product?user_id=${decode_user_id}`,
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       if (response.data.key === "authenticateFailed") {
//         sessionStorage.clear();
//         navigate(`${APP_PREFIX_PATH}/`);
//         return;
//       }

//       if (response.data.success) {
//         const products =
//           response.data.product_arr !== "NA" ? response.data.product_arr : [];
//         setUserProducts(products);
//         setFilteredProducts(products);
//       }
//     } catch (error) {
//       console.error("Error fetching user products:", error);
//       if (error.response?.status === 401) {
//         sessionStorage.clear();
//         navigate(`${APP_PREFIX_PATH}/`);
//       }
//     } finally {
//       setProductsLoading(false);
//     }
//   };

//   const fetchUserViewedProducts = async () => {
//     try {
//       const res = await axios.get(
//         `${API_URL}/get_user_viewed_products?user_id=${decode_user_id}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       if (res.data.success) {
//         const viewedProducts =
//           res.data.product_arr !== "NA" ? res.data.product_arr : [];
//         setUserViewedProducts(viewedProducts);
//         setFilteredViewedProducts(viewedProducts);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const fetchUserViewedByOthers = async () => {
//     try {
//       const res = await axios.get(
//         `${API_URL}/get_user_viewed_by_others?user_id=${decode_user_id}`,
//         { headers: { Authorization: `Bearer ${token}` } }
//       );
//       if (res.data.success) {
//         const viewedByOthers = res.data.views || [];
//         setUserViewedByOthers(viewedByOthers);
//         setFilteredViewedByOthers(viewedByOthers);
//       }
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   // Filter products based on search, status, and category
//   useEffect(() => {
//     filterProducts();
//   }, [searchQuery, statusFilter, selectedCategory, userProducts, activeTab]);

//   const filterProducts = () => {
//     let filtered = [];

//     if (activeTab === "products") {
//       filtered = [...userProducts];
//     } else if (activeTab === "viewed") {
//       filtered = [...userViewedProducts];
//     } else if (activeTab === "viewedBy") {
//       filtered = [...userViewedByOthers];
//     }

//     // Search filter
//     if (searchQuery.trim()) {
//       const q = searchQuery.toLowerCase();
//       filtered = filtered.filter((item) => {
//         if (activeTab === "viewedBy") {
//           // For viewedBy tab, search in user fields
//           return (
//             (item.username && item.username.toLowerCase().includes(q)) ||
//             (item.email && item.email.toLowerCase().includes(q)) ||
//             (item.mobile && item.mobile.toString().includes(q)) ||
//             (item.user_type_label &&
//               item.user_type_label.toLowerCase().includes(q))
//           );
//         } else {
//           // For products and viewed tabs, search in product fields
//           return (
//             (item.username && item.username.toLowerCase().includes(q)) ||
//             (item.email && item.email.toLowerCase().includes(q)) ||
//             (item.mobile && item.mobile.toString().includes(q)) ||
//             (item.product_name &&
//               item.product_name.toLowerCase().includes(q)) ||
//             (item.category_name &&
//               item.category_name.toLowerCase().includes(q)) ||
//             (item.brand_name && item.brand_name.toLowerCase().includes(q))
//           );
//         }
//       });
//     }

//     // Status filter (only for products and viewed tabs)
//     if (statusFilter !== "all" && activeTab !== "viewedBy") {
//       const statusCode =
//         statusFilter === "approved" ? 1 : statusFilter === "rejected" ? 2 : 0;
//       filtered = filtered.filter((item) => item.status === statusCode);
//     }

//     // Category filter (only for products and viewed tabs)
//     if (selectedCategory && activeTab !== "viewedBy") {
//       filtered = filtered.filter(
//         (item) => item.category_name === selectedCategory
//       );
//     }

//     // Set filtered data based on active tab
//     if (activeTab === "products") {
//       setFilteredProducts(filtered);
//     } else if (activeTab === "viewed") {
//       setFilteredViewedProducts(filtered);
//     } else if (activeTab === "viewedBy") {
//       setFilteredViewedByOthers(filtered);
//     }

//     setCurrentPage(1); // Reset to first page when filters change
//   };

//   // Get current data based on active tab
//   const getCurrentData = () => {
//     let data = [];
//     if (activeTab === "products") {
//       data = filteredProducts;
//     } else if (activeTab === "viewed") {
//       data = filteredViewedProducts;
//     } else if (activeTab === "viewedBy") {
//       data = filteredViewedByOthers;
//     }
//     return data;
//   };

//   // Pagination logic
//   // const currentData = getCurrentData();
//   // const indexOfLastItem = currentPage * productsPerPage;
//   // const indexOfFirstItem = indexOfLastItem - productsPerPage;
//   // const currentItems = currentData.slice(indexOfFirstItem, indexOfLastItem);
//   // const totalPages = Math.ceil(currentData.length / productsPerPage);

//   const paginationData = useMemo(() => {
//     const currentData = getCurrentData(); // ✅ Call the function
//     const indexOfLastUser = currentPage * usersPerPage;
//     const indexOfFirstUser = indexOfLastUser - usersPerPage;
//     const currentUsers = currentData.slice(indexOfFirstUser, indexOfLastUser);
//     const totalUsers = currentData.length;
//     const totalPages = Math.ceil(totalUsers / usersPerPage);

//     return { currentUsers, totalPages, totalUsers };
//   }, [currentPage, getCurrentData, usersPerPage]);

//   const handlePageChange = (page) => {
//     setCurrentPage(page);
//   };

//   const handleDropdownClick = (index) => {
//     setSelectedIndex(index === selectedIndex ? null : index);
//   };

//   const handleActionChange = (action, user) => {
//     if (action === "Approve" || action === "Reject") {
//       setShowStatusModal(true);
//       setActionType(action);
//       setSelectedUser(user);
//       setSelectedIndex(null);
//     }
//   };

//   const handleStatusChange = async () => {
//     if (!selectedUser) return;

//     const status = actionType === "Approve" ? 1 : 2;

//     try {
//       const response = await axios.post(
//         `${API_URL}/update_product_status`,
//         { product_id: selectedUser.product_id, status: status },
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         }
//       );

//       if (response.data.key === "authenticateFailed") {
//         sessionStorage.clear();
//         navigate(APP_PREFIX_PATH + "/");
//       } else if (response.data.success === true) {
//         setUserProducts((prevData) =>
//           prevData.map((product) =>
//             product.product_id === selectedUser.product_id
//               ? { ...product, status: status }
//               : product
//           )
//         );
//         setShowStatusModal(false);
//         setSelectedUser(null);
//         setActionType("");
//         Swal.fire({
//           icon: "success",
//           title: "Success!",
//           text: response.data.msg || "Product status updated successfully",
//           confirmButtonColor: "#28a745",
//           timer: 3000,
//           timerProgressBar: true,
//         });
//       } else {
//         Swal.fire({
//           icon: "error",
//           title: "Error!",
//           text: response.data.msg || "Failed to update product status",
//           confirmButtonColor: "#dc3545",
//         });
//       }
//     } catch (error) {
//       console.error("Error updating product status:", error);
//       Swal.fire({
//         icon: "error",
//         title: "Network Error!",
//         text: "Error updating product status. Please try again.",
//         confirmButtonColor: "#dc3545",
//       });
//     }
//   };

//   const closeStatusModal = () => {
//     setShowStatusModal(false);
//     setSelectedUser(null);
//     setActionType("");
//   };

//   // Reset filters when tab changes
//   useEffect(() => {
//     setSearchQuery("");
//     setStatusFilter("all");
//     setSelectedCategory("");
//     setCurrentPage(1);
//   }, [activeTab]);

//   if (loading) {
//     return (
//       <div className="container mt-5">
//         <Breadcrumbs title="View User" items={breadcrumbItems} />
//         <div className="mc-card text-center p-5">
//           <div className="spinner-border text-primary" role="status"></div>
//           <p className="mt-3">Loading user details...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container mt-5">
//       <Breadcrumbs
//         title={`View ${user_data.user_type_label} Details`}
//         items={breadcrumbItems}
//       />
//       <div className="mc-card">
//         <div className="row mt-4 mb-4">
//           <div className="col-lg-12">
//             <h4 className="mb-4">
//               {`View ${user_data.user_type_label} Details`}
//             </h4>
//             <div className="table-responsive">
//               <table className="table table-bordered">
//                 <tbody>
//                   <tr>
//                     <th>Username</th>
//                     <td>{user_data.username || "NA"}</td>
//                     <th>Email</th>
//                     <td>{user_data.email || "NA"}</td>
//                   </tr>
//                   <tr>
//                     <th>Mobile</th>
//                     <td>{user_data.mobile || "NA"}</td>
//                     <th>Alternate Number</th>
//                     <td>{user_data.alternate_mobile || "NA"}</td>
//                   </tr>
//                   <tr>
//                     <th>Business Name</th>
//                     <td>{user_data.business_name || "NA"}</td>
//                     <th>Address</th>
//                     <td>{user_data.address || "NA"}</td>
//                   </tr>
//                   <tr>
//                     <th>Business Location</th>
//                     <td>{user_data.business_location || "NA"}</td>
//                     <th>Dealing Categories</th>
//                     <td>{user_data.dealing_id || "NA"}</td>
//                     {/* <td>
//                       {user_data.dealing_id && Array.isArray(user_data.dealing_id) ? (
//                         <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
//                           {user_data.dealing_id.map((category, idx) => (
//                             <span
//                               key={idx}
//                               style={{
//                                 background: '#e3f2fd',
//                                 color: '#1976d2',
//                                 padding: '4px 12px',
//                                 borderRadius: '15px',
//                                 fontSize: '12px',
//                                 fontWeight: '500'
//                               }}
//                             >
//                               {category}
//                             </span>
//                           ))}
//                         </div>
//                       ) : "NA"}
//                     </td> */}
//                   </tr>
//                   <tr>
//                     <th>Business Type</th>
//                     <td>{user_data.user_type_label || "NA"}</td>
//                     <th>Approve Status</th>
//                     <td>
//                       <span
//                         className="badge"
//                         style={{
//                           background:
//                             user_data.approve_status == 1
//                               ? "#28a745"
//                               : user_data.approve_status == 0
//                               ? "#ffc107"
//                               : "#dc3545",
//                           color: "white",
//                           padding: "4px 12px",
//                           borderRadius: "20px",
//                           fontSize: "12px",
//                         }}
//                       >
//                         {user_data.approve_status_label || "Pending"}
//                       </span>
//                     </td>
//                   </tr>
//                   <tr>
//                     <th>Create Date & Time</th>
//                     <td>{user_data.createtime || "NA"}</td>
//                     <th>Login Date & Time</th>
//                     <td>{user_data.last_login_date_time || "NA"}</td>
//                   </tr>
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>

//       <ul className="nav nav-tabs">
//         <li className="nav-item">
//           <button
//             className={`nav-link ${activeTab === "products" ? "active" : ""}`}
//             onClick={() => setActiveTab("products")}
//           >
//             User Products
//           </button>
//         </li>
//         <li className="nav-item">
//           <button
//             className={`nav-link ${activeTab === "viewed" ? "active" : ""}`}
//             onClick={() => setActiveTab("viewed")}
//           >
//             Viewed Products
//           </button>
//         </li>
//         <li className="nav-item">
//           <button
//             className={`nav-link ${activeTab === "viewedBy" ? "active" : ""}`}
//             onClick={() => setActiveTab("viewedBy")}
//           >
//             Viewed By Others
//           </button>
//         </li>
//       </ul>

//       <div className="mc-card mt-4">
//         <div className="row align-items-end mb-3">
//           <div className="col-md-3 mb-2">
//             <h4 className="mb-0">
//               {activeTab === "products" && "User Products"}
//               {activeTab === "viewed" && "Viewed Products"}
//               {activeTab === "viewedBy" && "Viewed By Others"}
//             </h4>
//           </div>

//           {/* Category Filter (only for products and viewed tabs) */}
//           {(activeTab === "products" || activeTab === "viewed") && (
//             <div className="col-md-3 mb-2">
//               <select
//                 className="form-select"
//                 value={selectedCategory}
//                 onChange={(e) => setSelectedCategory(e.target.value)}
//               >
//                 <option value="">All Categories</option>
//                 {categoryData.map((cat) => (
//                   <option key={cat.category_id} value={cat.category_name}>
//                     {cat.category_name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}

//           {/* Status Filter (only for products and viewed tabs) */}
//           {(activeTab === "products" || activeTab === "viewed") && (
//             <div className="col-md-3 mb-2">
//               <select
//                 className="form-select"
//                 value={statusFilter}
//                 onChange={(e) => setStatusFilter(e.target.value)}
//               >
//                 <option value="all">All Products</option>
//                 <option value="approved">Approved</option>
//                 <option value="pending">Pending</option>
//                 <option value="rejected">Rejected</option>
//               </select>
//             </div>
//           )}

//           {/* Search Filter */}
//           <div
//             className={`mb-2 ${
//               activeTab === "products" || activeTab === "viewed"
//                 ? "col-md-3"
//                 : "col-md-6"
//             }`}
//           >
//             <input
//               type="text"
//               className="form-control"
//               placeholder={
//                 activeTab === "viewedBy"
//                   ? "Search by username, email, mobile..."
//                   : "Search by name, brand, category..."
//               }
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//             />
//           </div>
//         </div>

//         {productsLoading ? (
//           <div className="text-center p-5">
//             <div className="spinner-border text-primary" role="status" />
//             <p className="mt-3">Loading data...</p>
//           </div>
//         ) : (
//           <>
//             <div className="table-responsive">
//               <table className="table table-bordered table-hover">
//                 <thead className="table-light">
//                   <tr>
//                     <th>S No.</th>
//                     {activeTab == "products" && <th>Action</th>}
//                     {activeTab == "viewedBy" ? (
//                       <>
//                         <th>User Name</th>
//                         <th>Email</th>
//                         <th>Mobile</th>
//                         <th>Business Type</th>
//                         <th>Viewed Date</th>
//                       </>
//                     ) : (
//                       <>
//                         {activeTab == "viewed" ? <th>Name</th> : ""}
//                         {activeTab == "viewed" ? <th>Email</th> : ""}
//                         {activeTab == "viewed" ? <th>Mobile</th> : ""}
//                         <th>Product Name</th>
//                         <th>Category</th>
//                         <th>Brand</th>
//                         <th>Price</th>
//                         <th>Min Order Qty</th>
//                         <th>Available Qty</th>
//                         <th>Status</th>
//                         <th>Viewed Date</th>
//                       </>
//                     )}
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {paginationData.currentUsers.length > 0 ? (
//                     paginationData.currentUsers.map((item, index) => (
//                       <tr key={item.product_id || item.user_id || index}>
//                         <td>{index + 1}</td>

//                         {/* Action Column - Only for User Products tab */}
//                         {activeTab === "products" && (
//                           // <td>
//                           //   <div
//                           //     className="dropdown custom-dropup"
//                           //     style={{ position: "relative" }}
//                           //     ref={(el) => (dropdownRefs.current[index] = el)}
//                           //   >
//                           //     <button
//                           //       className="btn-primary dropdown-toggle"
//                           //       type="button"
//                           //       onClick={() => handleDropdownClick(index)}
//                           //     >
//                           //       Action
//                           //     </button>

//                           //     <ul
//                           //       className="dropdown-menu"
//                           //       style={{
//                           //         display: selectedIndex === index ? "block" : "none",
//                           //         position: "absolute",
//                           //         zIndex: 9999,
//                           //         left: 0,
//                           //         top: "100%",
//                           //       }}
//                           //     >
//                           //       <li>
//                           //         <Link
//                           //           className="dropdown-item"
//                           //           to={`/${APP_PREFIX_PATH}/view-product/${item.product_id}`}
//                           //         >
//                           //           <BsEyeFill className="me-2" />
//                           //           View
//                           //         </Link>
//                           //       </li>

//                           //       <li>
//                           //         <Link
//                           //           className="dropdown-item"
//                           //           to={`/${APP_PREFIX_PATH}/edit-product/${base64_encode(item.product_id)}`}
//                           //         >
//                           //           <BsPencilSquare className="me-2" />
//                           //           Edit Product
//                           //         </Link>
//                           //       </li>

//                           //       {item.status == 0 && (
//                           //         <>
//                           //           <li>
//                           //             <button
//                           //               className="dropdown-item"
//                           //               onClick={() => handleActionChange("Approve", item)}
//                           //             >
//                           //               <BsCheckCircleFill className="me-2 text-success" />
//                           //               Approve
//                           //             </button>
//                           //           </li>
//                           //           <li>
//                           //             <button
//                           //               className="dropdown-item"
//                           //               onClick={() => handleActionChange("Reject", item)}
//                           //             >
//                           //               <BsXCircleFill className="me-2 text-danger" />
//                           //               Reject
//                           //             </button>
//                           //           </li>
//                           //         </>
//                           //       )}
//                           //       {item.status == 1 && (
//                           //         <li>
//                           //           <button
//                           //             className="dropdown-item"
//                           //             onClick={() => handleActionChange("Reject", item)}
//                           //           >
//                           //             <BsXCircleFill className="me-2 text-danger" />
//                           //             Reject
//                           //           </button>
//                           //         </li>
//                           //       )}
//                           //       {item.status == 2 && (
//                           //         <li>
//                           //           <button
//                           //             className="dropdown-item"
//                           //             onClick={() => handleActionChange("Approve", item)}
//                           //           >
//                           //             <BsCheckCircleFill className="me-2 text-success" />
//                           //             Approve
//                           //           </button>
//                           //         </li>
//                           //       )}
//                           //     </ul>
//                           //   </div>
//                           // </td>
//                           <td
//                             style={{
//                               textAlign: "center",
//                               verticalAlign: "middle",
//                             }}
//                           >
//                             <div className="action-icons d-flex gap-2 justify-content-center align-items-center">
//                               {/* View */}
//                               <Link
//                                 to={`/${APP_PREFIX_PATH}/view-product/${item.product_id}`}
//                                 title="View"
//                                 className="action-icon view"
//                               >
//                                 <BsEyeFill size={18} />
//                               </Link>
//                               {/* <Link
//                                 to={`/${APP_PREFIX_PATH}/view-user/${base64_encode(
//                                   item.user_id
//                                 )}`}
//                                 title="View"
//                                 className="action-icon view"
//                               >
//                                 <BsEyeFill size={18} />
//                               </Link> */}
//                               {/* Edit */}
//                               <button
//                                 onClick={() =>
//                                   navigate(
//                                     `/${APP_PREFIX_PATH}/edit-product/${base64_encode(
//                                       item.product_id
//                                     )}`
//                                   )
//                                 }
//                                 title="Edit Product"
//                                 style={{
//                                   width: "36px",
//                                   height: "36px",
//                                   borderRadius: "50%",
//                                   backgroundColor: "#e8f4ff",
//                                   border: "1px solid #cce5ff",
//                                   display: "flex",
//                                   alignItems: "center",
//                                   justifyContent: "center",
//                                   cursor: "pointer",
//                                   transition: "all 0.2s ease",
//                                 }}
//                                 onMouseEnter={(e) =>
//                                   (e.currentTarget.style.transform =
//                                     "scale(1.1)")
//                                 }
//                                 onMouseLeave={(e) =>
//                                   (e.currentTarget.style.transform = "scale(1)")
//                                 }
//                               >
//                                 <BsPencilSquare size={18} color="#007bff" />
//                               </button>

//                               {/* Approve */}
//                               <button
//                                 className="action-icon approve"
//                                 title="Approve"
//                                 onClick={() =>
//                                   handleActionChange("Approve", item)
//                                 }
//                                 disabled={item.status === 1} // agar already approved hai to disable
//                               >
//                                 <BsCheckCircleFill
//                                   size={18}
//                                   className={
//                                     item.status === 1
//                                       ? "text-muted"
//                                       : "text-success"
//                                   }
//                                 />
//                               </button>

//                               {/* Reject */}
//                               <button
//                                 className="action-icon reject"
//                                 title="Reject"
//                                 onClick={() =>
//                                   handleActionChange("Reject", item)
//                                 }
//                                 disabled={item.status === 2} // agar already rejected hai to disable
//                               >
//                                 <BsXCircleFill
//                                   size={18}
//                                   className={
//                                     item.status === 2
//                                       ? "text-muted"
//                                       : "text-danger"
//                                   }
//                                 />
//                               </button>
//                             </div>
//                           </td>
//                         )}

//                         {activeTab === "viewedBy" ? (
//                           // Viewed By Others Tab
//                           <>
//                             <td>{item.username || "NA"}</td>
//                             <td style={{ color: "#45b3e0" }}>
//                               {item.email || "NA"}
//                             </td>
//                             <td>{item.mobile || "NA"}</td>
//                             <td>{item.user_type_label || "NA"}</td>
//                             <td>{item.createtime || "NA"}</td>
//                           </>
//                         ) : (
//                           // Products and Viewed Products Tabs
//                           <>
//                             {activeTab == "viewed" ? (
//                               <td>{item.username}</td>
//                             ) : (
//                               ""
//                             )}
//                             {activeTab == "viewed" ? (
//                               <td style={{ color: "#45b3e0" }}>{item.email}</td>
//                             ) : (
//                               ""
//                             )}
//                             {activeTab == "viewed" ? (
//                               <td>{item.mobile}</td>
//                             ) : (
//                               ""
//                             )}
//                             <td>{item.product_name}</td>
//                             <td>{item.category_name}</td>
//                             <td>{item.brand_name}</td>
//                             <td> {item.price || 0} AED</td>
//                             <td>{item.min_order_qty || 0}</td>
//                             <td>{item.available_qty || 0}</td>
//                             <td>
//                               {item.status === 0 && (
//                                 <span className="badge bg-warning">
//                                   Pending
//                                 </span>
//                               )}
//                               {item.status === 1 && (
//                                 <span className="badge bg-success">
//                                   Approved
//                                 </span>
//                               )}
//                               {item.status === 2 && (
//                                 <span className="badge bg-danger">
//                                   Rejected
//                                 </span>
//                               )}
//                             </td>
//                             <td>{item.viewed_date || "NA"}</td>
//                           </>
//                         )}
//                       </tr>
//                     ))
//                   ) : (
//                     <tr>
//                       <td
//                         colSpan={
//                           activeTab === "viewedBy"
//                             ? "6"
//                             : activeTab === "products"
//                             ? "10"
//                             : "10"
//                         }
//                         className="text-center"
//                       >
//                         No data found
//                       </td>
//                     </tr>
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {/* {totalPages > 1 && (
//               <div className="pagination">
//                 <button
//                   disabled={currentPage === 1}
//                   onClick={() => setCurrentPage(currentPage - 1)}
//                 >
//                   <HiChevronLeft />
//                 </button>
//                 {[...Array(totalPages)].map((_, i) => (
//                   <button
//                     key={i}
//                     className={currentPage === i + 1 ? "active" : ""}
//                     onClick={() => setCurrentPage(i + 1)}
//                   >
//                     {i + 1}
//                   </button>
//                 ))}
//                 <button
//                   disabled={currentPage === totalPages}
//                   onClick={() => setCurrentPage(currentPage + 1)}
//                 >
//                   <HiChevronRight />
//                 </button>
//               </div>
//             )} */}
//             <div className="d-flex justify-content-between align-items-center mt-3">
//               <div>
//                 Show:{" "}
//                 <select
//                   value={usersPerPage}
//                   onChange={(e) => {
//                     setUsersPerPage(parseInt(e.target.value));
//                     setCurrentPage(1); // reset to page 1
//                   }}
//                 >
//                   {(() => {
//                     let pageSizes = [15, 25, 50, 100];

//                     // agar totalData 100 se jyaada hai to extra options add kar do
//                     if (paginationData.totalUsers > 100) {
//                       pageSizes.push(200, 500, paginationData.totalUsers);
//                     }

//                     return pageSizes.map((num) => (
//                       <option key={num} value={num}>
//                         {num}
//                       </option>
//                     ));
//                   })()}
//                 </select>{" "}
//                 per page
//               </div>

//               <div>
//                 Showing {(currentPage - 1) * usersPerPage + 1} to{" "}
//                 {Math.min(
//                   currentPage * usersPerPage,
//                   paginationData.totalUsers
//                 )}{" "}
//                 of {paginationData.totalUsers} results
//               </div>

//               <div className="pagination d-flex gap-2 align-items-center">
//                 <button
//                   disabled={currentPage === 1}
//                   onClick={() => setCurrentPage(currentPage - 1)}
//                 >
//                   <HiChevronLeft size={20} />
//                 </button>

//                 {Array.from(
//                   {
//                     length: Math.ceil(paginationData.totalUsers / usersPerPage),
//                   },
//                   (_, index) => (
//                     <button
//                       key={index + 1}
//                       onClick={() => setCurrentPage(index + 1)}
//                       className={currentPage === index + 1 ? "active" : ""}
//                       style={{
//                         padding: "4px 8px",
//                         borderRadius: "4px",
//                         backgroundColor:
//                           currentPage === index + 1 ? "#2563eb" : "transparent",
//                         color: currentPage === index + 1 ? "#fff" : "#000",
//                         border: "1px solid #ccc",
//                       }}
//                     >
//                       {index + 1}
//                     </button>
//                   )
//                 )}

//                 <button
//                   disabled={
//                     currentPage ===
//                     Math.ceil(paginationData.totalUsers / usersPerPage)
//                   }
//                   onClick={() => setCurrentPage(currentPage + 1)}
//                 >
//                   <HiChevronRight size={20} />
//                 </button>
//               </div>
//             </div>
//           </>
//         )}

//         {/* Status Modal */}
//         {showStatusModal && (
//           <div
//             className="modal-overlay"
//             style={{
//               position: "fixed",
//               top: 0,
//               left: 0,
//               right: 0,
//               bottom: 0,
//               backgroundColor: "rgba(0, 0, 0, 0.5)",
//               display: "flex",
//               justifyContent: "center",
//               alignItems: "center",
//               zIndex: 10000,
//             }}
//           >
//             <div
//               className="modal-content"
//               style={{
//                 backgroundColor: "white",
//                 padding: "2rem",
//                 borderRadius: "8px",
//                 maxWidth: "400px",
//                 width: "90%",
//                 boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
//               }}
//             >
//               <h3 style={{ marginBottom: "1rem", color: "#333" }}>
//                 {actionType} Product
//               </h3>
//               <p style={{ marginBottom: "1.5rem", color: "#666" }}>
//                 Are you sure you want to {actionType.toLowerCase()} the product
//                 "{selectedUser?.product_name}"?
//               </p>
//               <div
//                 style={{
//                   display: "flex",
//                   gap: "1rem",
//                   justifyContent: "flex-end",
//                 }}
//               >
//                 <button
//                   onClick={closeStatusModal}
//                   style={{
//                     padding: "0.5rem 1rem",
//                     border: "1px solid #ccc",
//                     borderRadius: "4px",
//                     backgroundColor: "white",
//                     color: "#666",
//                     cursor: "pointer",
//                   }}
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={handleStatusChange}
//                   style={{
//                     padding: "0.5rem 1rem",
//                     border: "none",
//                     borderRadius: "4px",
//                     backgroundColor:
//                       actionType === "Approve" ? "#28a745" : "#dc3545",
//                     color: "white",
//                     cursor: "pointer",
//                   }}
//                 >
//                   {actionType}
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default ViewUser;
import React, { useRef, useState, useEffect, useMemo } from "react";
import "../assets/css/users.scss";
import { APP_PREFIX_PATH, API_URL } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { useParams, useNavigate, Link } from "react-router-dom";
import { decode as base64_decode, encode as base64_encode } from "base-64";
import {
  BsEyeFill,
  BsXCircleFill,
  BsPencilSquare,
  BsCheckCircleFill,
} from "react-icons/bs";
import axios from "axios";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import Swal from "sweetalert2";

const ViewUser = () => {
  const token = sessionStorage.getItem("token");
  const [user_data, setUserDetails] = useState({});
  const [userProducts, setUserProducts] = useState([]);
  const [userSoldOutProduct, setUserSoldOutProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [filteredSoldOutProducts, setFilteredSoldOutProducts] = useState([]);
  const [userViewedProducts, setUserViewedProducts] = useState([]);
  const [filteredViewedProducts, setFilteredViewedProducts] = useState([]);
  const [userViewedByOthers, setUserViewedByOthers] = useState([]);
  const [filteredViewedByOthers, setFilteredViewedByOthers] = useState([]);

  const [usersPerPage, setUsersPerPage] = useState(15);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [categoryData, setCategoryData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [activeTab, setActiveTab] = useState("products");

  const dropdownRefs = useRef([]);
  const { user_id } = useParams();
  const navigate = useNavigate();

  const decode_user_id = base64_decode(user_id);
  const productsPerPage = 50;

  const breadcrumbItems = [
    { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
    {
      label: `${
        user_data.user_type === 1 ? "Manage Exporters" : "Manage Traders"
      }`,
    },
  ];

  useEffect(() => {
    fetchUserDetail();
    fetchUserProducts();
    fetchUserSoldOutProducts();
    fetchCategoryData();
    fetchUserViewedProducts();
    fetchUserViewedByOthers();
  }, []);

  const fetchCategoryData = async () => {
    try {
      const response = await axios.get(`${API_URL}/get_category?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCategoryData(response.data.categories_arr || []);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchUserDetail = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/get_user_data/${decode_user_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
        return;
      }

      if (response.data.success) {
        setUserDetails(response.data.user);
      }
    } catch (error) {
      console.error("Error fetching user details:", error);
      if (error.response?.status === 401) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserProducts = async () => {
    setProductsLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/get_my_product?user_id=${decode_user_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
        return;
      }

      if (response.data.success) {
        const products =
          response.data.product_arr !== "NA" ? response.data.product_arr : [];
        setUserProducts(products);
        setFilteredProducts(products);
      }
    } catch (error) {
      console.error("Error fetching user products:", error);
      if (error.response?.status === 401) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      }
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchUserSoldOutProducts = async () => {
    setProductsLoading(true);
    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.get(
        `${API_URL}/get_soldOut_product?user_id=${decode_user_id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
        return;
      }

      if (response.data.success) {
        const products =
          response.data.product_arr !== "NA" ? response.data.product_arr : [];
        setUserSoldOutProducts(products);
        setFilteredSoldOutProducts(products);
      }
    } catch (error) {
      console.error("Error fetching sold out products:", error);
      if (error.response?.status === 401) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      }
    } finally {
      setProductsLoading(false);
    }
  };

  const fetchUserViewedProducts = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/get_user_viewed_products?user_id=${decode_user_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        const viewedProducts =
          res.data.product_arr !== "NA" ? res.data.product_arr : [];
        setUserViewedProducts(viewedProducts);
        setFilteredViewedProducts(viewedProducts);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchUserViewedByOthers = async () => {
    try {
      const res = await axios.get(
        `${API_URL}/get_user_viewed_by_others?user_id=${decode_user_id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        const viewedByOthers = res.data.views || [];
        setUserViewedByOthers(viewedByOthers);
        setFilteredViewedByOthers(viewedByOthers);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter products based on search, status, and category
  useEffect(() => {
    filterProducts();
  }, [searchQuery, statusFilter, selectedCategory, userProducts, userSoldOutProduct, activeTab]);

  const filterProducts = () => {
    let filtered = [];

    if (activeTab === "products") {
      filtered = [...userProducts];
    } else if (activeTab === "soldOut") {
      filtered = [...userSoldOutProduct];
    } else if (activeTab === "viewed") {
      filtered = [...userViewedProducts];
    } else if (activeTab === "viewedBy") {
      filtered = [...userViewedByOthers];
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((item) => {
        if (activeTab === "viewedBy") {
          // For viewedBy tab, search in user fields
          return (
            (item.username && item.username.toLowerCase().includes(q)) ||
            (item.email && item.email.toLowerCase().includes(q)) ||
            (item.mobile && item.mobile.toString().includes(q)) ||
            (item.user_type_label &&
              item.user_type_label.toLowerCase().includes(q))
          );
        } else {
          // For products, soldOut, and viewed tabs, search in product fields
          return (
            (item.product_name &&
              item.product_name.toLowerCase().includes(q)) ||
            (item.category_name &&
              item.category_name.toLowerCase().includes(q)) ||
            (item.brand_name && item.brand_name.toLowerCase().includes(q)) ||
            (item.username && item.username.toLowerCase().includes(q)) ||
            (item.email && item.email.toLowerCase().includes(q)) ||
            (item.mobile && item.mobile.toString().includes(q))
          );
        }
      });
    }

    // Status filter (only for products, soldOut and viewed tabs)
    if (statusFilter !== "all" && activeTab !== "viewedBy") {
      const statusCode =
        statusFilter === "approved" ? 1 : statusFilter === "rejected" ? 2 : 0;
      filtered = filtered.filter((item) => item.status === statusCode);
    }

    // Category filter (only for products, soldOut and viewed tabs)
    if (selectedCategory && activeTab !== "viewedBy") {
      filtered = filtered.filter(
        (item) => item.category_name === selectedCategory
      );
    }

    // Set filtered data based on active tab
    if (activeTab === "products") {
      setFilteredProducts(filtered);
    } else if (activeTab === "soldOut") {
      setFilteredSoldOutProducts(filtered);
    } else if (activeTab === "viewed") {
      setFilteredViewedProducts(filtered);
    } else if (activeTab === "viewedBy") {
      setFilteredViewedByOthers(filtered);
    }

    setCurrentPage(1); // Reset to first page when filters change
  };

  // Get current data based on active tab
  const getCurrentData = () => {
    let data = [];
    if (activeTab === "products") {
      data = filteredProducts;
    } else if (activeTab === "soldOut") {
      data = filteredSoldOutProducts;
    } else if (activeTab === "viewed") {
      data = filteredViewedProducts;
    } else if (activeTab === "viewedBy") {
      data = filteredViewedByOthers;
    }
    return data;
  };

  const paginationData = useMemo(() => {
    const currentData = getCurrentData();
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = currentData.slice(indexOfFirstUser, indexOfLastUser);
    const totalUsers = currentData.length;
    const totalPages = Math.ceil(totalUsers / usersPerPage);

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, usersPerPage, activeTab, filteredProducts, filteredSoldOutProducts, filteredViewedProducts, filteredViewedByOthers]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleDropdownClick = (index) => {
    setSelectedIndex(index === selectedIndex ? null : index);
  };

  const handleActionChange = (action, user) => {
    if (action === "Approve" || action === "Reject") {
      setShowStatusModal(true);
      setActionType(action);
      setSelectedUser(user);
      setSelectedIndex(null);
    }
  };

  const handleStatusChange = async () => {
    if (!selectedUser) return;

    const status = actionType === "Approve" ? 1 : 2;

    try {
      const response = await axios.post(
        `${API_URL}/update_product_status`,
        { product_id: selectedUser.product_id, status: status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + "/");
      } else if (response.data.success === true) {
        setUserProducts((prevData) =>
          prevData.map((product) =>
            product.product_id === selectedUser.product_id
              ? { ...product, status: status }
              : product
          )
        );
        setShowStatusModal(false);
        setSelectedUser(null);
        setActionType("");
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.msg || "Product status updated successfully",
          confirmButtonColor: "#28a745",
          timer: 3000,
          timerProgressBar: true,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.msg || "Failed to update product status",
          confirmButtonColor: "#dc3545",
        });
      }
    } catch (error) {
      console.error("Error updating product status:", error);
      Swal.fire({
        icon: "error",
        title: "Network Error!",
        text: "Error updating product status. Please try again.",
        confirmButtonColor: "#dc3545",
      });
    }
  };

  const closeStatusModal = () => {
    setShowStatusModal(false);
    setSelectedUser(null);
    setActionType("");
  };

  // Reset filters when tab changes
  useEffect(() => {
    setSearchQuery("");
    setStatusFilter("all");
    setSelectedCategory("");
    setCurrentPage(1);
  }, [activeTab]);

  if (loading) {
    return (
      <div className="container mt-5">
        <Breadcrumbs title="View User" items={breadcrumbItems} />
        <div className="mc-card text-center p-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3">Loading user details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <Breadcrumbs
        title={`View ${user_data.user_type_label} Details`}
        items={breadcrumbItems}
      />
      <div className="mc-card">
        <div className="row mt-4 mb-4">
          <div className="col-lg-12">
            <h4 className="mb-4">
              {`View ${user_data.user_type_label} Details`}
            </h4>
            <div className="table-responsive">
              <table className="table table-bordered">
                <tbody>
                  <tr>
                    <th>Username</th>
                    <td>{user_data.username || "NA"}</td>
                    <th>Email</th>
                    <td>{user_data.email || "NA"}</td>
                  </tr>
                  <tr>
                    <th>Mobile</th>
                    <td>{user_data.mobile || "NA"}</td>
                    <th>Alternate Number</th>
                    <td>{user_data.alternate_mobile || "NA"}</td>
                  </tr>
                  <tr>
                    <th>Business Name</th>
                    <td>{user_data.business_name || "NA"}</td>
                    <th>Address</th>
                    <td>{user_data.address || "NA"}</td>
                  </tr>
                  <tr>
                    <th>Business Location</th>
                    <td>{user_data.business_location || "NA"}</td>
                    <th>Dealing Categories</th>
                    <td>{user_data.dealing_id || "NA"}</td>
                  </tr>
                  <tr>
                    <th>Business Type</th>
                    <td>{user_data.user_type_label || "NA"}</td>
                    <th>Approve Status</th>
                    <td>
                      <span
                        className="badge"
                        style={{
                          background:
                            user_data.approve_status == 1
                              ? "#28a745"
                              : user_data.approve_status == 0
                              ? "#ffc107"
                              : "#dc3545",
                          color: "white",
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "12px",
                        }}
                      >
                        {user_data.approve_status_label || "Pending"}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <th>Create Date & Time</th>
                    <td>{user_data.createtime || "NA"}</td>
                    <th>Login Date & Time</th>
                    <td>{user_data.last_login_date_time || "NA"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <ul className="nav nav-tabs">
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            User Products
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "soldOut" ? "active" : ""}`}
            onClick={() => setActiveTab("soldOut")}
          >
            Sold Out Products
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "viewed" ? "active" : ""}`}
            onClick={() => setActiveTab("viewed")}
          >
            Viewed Products
          </button>
        </li>
        <li className="nav-item">
          <button
            className={`nav-link ${activeTab === "viewedBy" ? "active" : ""}`}
            onClick={() => setActiveTab("viewedBy")}
          >
            Viewed By Others
          </button>
        </li>
      </ul>

      <div className="mc-card mt-4">
        <div className="row align-items-end mb-3">
          <div className="col-md-3 mb-2">
            <h4 className="mb-0">
              {activeTab === "products" && "User Products"}
              {activeTab === "soldOut" && "Sold Out Products"}
              {activeTab === "viewed" && "Viewed Products"}
              {activeTab === "viewedBy" && "Viewed By Others"}
            </h4>
          </div>

          {/* Category Filter (only for products, soldOut and viewed tabs) */}
          {(activeTab === "products" || activeTab === "soldOut" || activeTab === "viewed") && (
            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">All Categories</option>
                {categoryData.map((cat) => (
                  <option key={cat.category_id} value={cat.category_name}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Status Filter (only for products, soldOut and viewed tabs) */}
          {(activeTab === "products" || activeTab === "soldOut" || activeTab === "viewed") && (
            <div className="col-md-3 mb-2">
              <select
                className="form-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Products</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          )}

          {/* Search Filter */}
          <div
            className={`mb-2 ${
              activeTab === "products" || activeTab === "soldOut" || activeTab === "viewed"
                ? "col-md-3"
                : "col-md-6"
            }`}
          >
            <input
              type="text"
              className="form-control"
              placeholder={
                activeTab === "viewedBy"
                  ? "Search by username, email, mobile..."
                  : "Search by name, brand, category..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {productsLoading ? (
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-3">Loading data...</p>
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-bordered table-hover">
                <thead className="table-light">
                  <tr>
                    <th>S No.</th>
                    {activeTab === "products" && <th>Action</th>}
                    {activeTab === "viewedBy" ? (
                      <>
                        <th>User Name</th>
                        <th>Email</th>
                        <th>Mobile</th>
                        <th>Business Type</th>
                        <th>Viewed Date</th>
                      </>
                    ) : (
                      <>
                        {activeTab === "viewed" && <th>Name</th>}
                        {activeTab === "viewed" && <th>Email</th>}
                        {activeTab === "viewed" && <th>Mobile</th>}
                        <th>Product Name</th>
                        <th>Category</th>
                        <th>Brand</th>
                        <th>Price</th>
                        <th>Min Order Qty</th>
                        <th>Available Qty</th>
                        <th>Status</th>
                        <th>Viewed Date</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {paginationData.currentUsers.length > 0 ? (
                    paginationData.currentUsers.map((item, index) => (
                      <tr key={item.product_id || item.user_id || index}>
                        <td>{index + 1}</td>

                        {/* Action Column - Only for User Products tab */}
                        {activeTab === "products" && (
                          <td
                            style={{
                              textAlign: "center",
                              verticalAlign: "middle",
                            }}
                          >
                            <div className="action-icons d-flex gap-2 justify-content-center align-items-center">
                              {/* View */}
                              <Link
                                to={`/${APP_PREFIX_PATH}/view-product/${item.product_id}`}
                                title="View"
                                className="action-icon view"
                              >
                                <BsEyeFill size={18} />
                              </Link>
                              {/* Edit */}
                              <button
                                onClick={() =>
                                  navigate(
                                    `/${APP_PREFIX_PATH}/edit-product/${base64_encode(
                                      item.product_id
                                    )}`
                                  )
                                }
                                title="Edit Product"
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "50%",
                                  backgroundColor: "#e8f4ff",
                                  border: "1px solid #cce5ff",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                  transition: "all 0.2s ease",
                                }}
                                onMouseEnter={(e) =>
                                  (e.currentTarget.style.transform =
                                    "scale(1.1)")
                                }
                                onMouseLeave={(e) =>
                                  (e.currentTarget.style.transform = "scale(1)")
                                }
                              >
                                <BsPencilSquare size={18} color="#007bff" />
                              </button>

                              {/* Approve */}
                              <button
                                className="action-icon approve"
                                title="Approve"
                                onClick={() =>
                                  handleActionChange("Approve", item)
                                }
                                disabled={item.status === 1}
                              >
                                <BsCheckCircleFill
                                  size={18}
                                  className={
                                    item.status === 1
                                      ? "text-muted"
                                      : "text-success"
                                  }
                                />
                              </button>

                              {/* Reject */}
                              <button
                                className="action-icon reject"
                                title="Reject"
                                onClick={() =>
                                  handleActionChange("Reject", item)
                                }
                                disabled={item.status === 2}
                              >
                                <BsXCircleFill
                                  size={18}
                                  className={
                                    item.status === 2
                                      ? "text-muted"
                                      : "text-danger"
                                  }
                                />
                              </button>
                            </div>
                          </td>
                        )}

                        {activeTab === "viewedBy" ? (
                          // Viewed By Others Tab
                          <>
                            <td>{item.username || "NA"}</td>
                            <td style={{ color: "#45b3e0" }}>
                              {item.email || "NA"}
                            </td>
                            <td>{item.mobile || "NA"}</td>
                            <td>{item.user_type_label || "NA"}</td>
                            <td>{item.createtime || "NA"}</td>
                          </>
                        ) : (
                          // Products, Sold Out and Viewed Products Tabs
                          <>
                            {activeTab === "viewed" && <td>{item.username}</td>}
                            {activeTab === "viewed" && (
                              <td style={{ color: "#45b3e0" }}>{item.email}</td>
                            )}
                            {activeTab === "viewed" && <td>{item.mobile}</td>}
                            <td>{item.product_name}</td>
                            <td>{item.category_name}</td>
                            <td>{item.brand_name}</td>
                            <td> {item.price || 0} AED</td>
                            <td>{item.min_order_qty || 0}</td>
                            <td>{item.available_qty || 0}</td>
                            <td>
                              {item.status === 0 && (
                                <span className="badge bg-warning">
                                  Pending
                                </span>
                              )}
                              {item.status === 1 && (
                                <span className="badge bg-success">
                                  Approved
                                </span>
                              )}
                              {item.status === 2 && (
                                <span className="badge bg-danger">
                                  Rejected
                                </span>
                              )}
                            </td>
                            <td>{item.viewed_date || "NA"}</td>
                          </>
                        )}
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={
                          activeTab === "viewedBy"
                            ? "6"
                            : activeTab === "products"
                            ? "11"
                            : activeTab === "soldOut"
                            ? "10"
                            : "10"
                        }
                        className="text-center"
                      >
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div>
                Show:{" "}
                <select
                  value={usersPerPage}
                  onChange={(e) => {
                    setUsersPerPage(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  {(() => {
                    let pageSizes = [15, 25, 50, 100];

                    if (paginationData.totalUsers > 100) {
                      pageSizes.push(200, 500, paginationData.totalUsers);
                    }

                    return pageSizes.map((num) => (
                      <option key={num} value={num}>
                        {num}
                      </option>
                    ));
                  })()}
                </select>{" "}
                per page
              </div>

              <div>
                Showing {(currentPage - 1) * usersPerPage + 1} to{" "}
                {Math.min(
                  currentPage * usersPerPage,
                  paginationData.totalUsers
                )}{" "}
                of {paginationData.totalUsers} results
              </div>

              <div className="pagination d-flex gap-2 align-items-center">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                >
                  <HiChevronLeft size={20} />
                </button>

                {Array.from(
                  {
                    length: Math.ceil(paginationData.totalUsers / usersPerPage),
                  },
                  (_, index) => (
                    <button
                      key={index + 1}
                      onClick={() => setCurrentPage(index + 1)}
                      className={currentPage === index + 1 ? "active" : ""}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "4px",
                        backgroundColor:
                          currentPage === index + 1 ? "#2563eb" : "transparent",
                        color: currentPage === index + 1 ? "#fff" : "#000",
                        border: "1px solid #ccc",
                      }}
                    >
                      {index + 1}
                    </button>
                  )
                )}

                <button
                  disabled={
                    currentPage ===
                    Math.ceil(paginationData.totalUsers / usersPerPage)
                  }
                  onClick={() => setCurrentPage(currentPage + 1)}
                >
                  <HiChevronRight size={20} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* Status Modal */}
        {showStatusModal && (
          <div
            className="modal-overlay"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 10000,
            }}
          >
            <div
              className="modal-content"
              style={{
                backgroundColor: "white",
                padding: "2rem",
                borderRadius: "8px",
                maxWidth: "400px",
                width: "90%",
                boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
              }}
            >
              <h3 style={{ marginBottom: "1rem", color: "#333" }}>
                {actionType} Product
              </h3>
              <p style={{ marginBottom: "1.5rem", color: "#666" }}>
                Are you sure you want to {actionType.toLowerCase()} the product
                "{selectedUser?.product_name}"?
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "1rem",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={closeStatusModal}
                  style={{
                    padding: "0.5rem 1rem",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    backgroundColor: "white",
                    color: "#666",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusChange}
                  style={{
                    padding: "0.5rem 1rem",
                    border: "none",
                    borderRadius: "4px",
                    backgroundColor:
                      actionType === "Approve" ? "#28a745" : "#dc3545",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  {actionType}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewUser;