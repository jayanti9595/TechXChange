import React, { useRef, useState, useEffect, useMemo } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import {
  BsEyeFill,
  BsXCircleFill,
  BsPencilSquare,
  BsCheckCircleFill,
} from "react-icons/bs";
import { IoSearch } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { encode as base64_encode } from "base-64";
import axios from "axios";
import "../assets/css/variables.scss";
import "./toggle.css";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
const ManageProducts = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [product_data, setAllProductData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [usersPerPage, setUsersPerPage] = useState(15);
  const token = sessionStorage.getItem("token");
  const navigate = useNavigate();
  const dropdownRefs = useRef([]);

  useEffect(() => {
    fetchData();
    fetchCategoryData();
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${API_URL}/get_product`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + "/");
      } else {
        setAllProductData(response.data.product_arr || []);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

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

  const breadcrumbItems = [
    { label: "Manage Products", path: `/${APP_PREFIX_PATH}/Home` },
    { label: "Products", path: `/${APP_PREFIX_PATH}/manage-products` },
  ];

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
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
        setAllProductData((prevData) =>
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

  // 🔹 Counts
  const totalProducts = product_data.length;
  const pendingCount = product_data.filter((p) => p.status === 0).length;
  const approvedCount = product_data.filter((p) => p.status === 1).length;
  const rejectedCount = product_data.filter((p) => p.status === 2).length;

  const filteredProducts = product_data.filter((item) => {
    const lowercasedTerm = searchQuery.toLowerCase();
    const searchMatch =
      (item.username && item.username.toLowerCase().includes(lowercasedTerm)) ||
      (item.email && item.email.toLowerCase().includes(lowercasedTerm)) ||
      (item.mobile && item.mobile.toLowerCase().includes(lowercasedTerm)) ||
      (item.user_type_label &&
        item.user_type_label.toLowerCase().includes(lowercasedTerm)) ||
      (item.product_name &&
        item.product_name.toLowerCase().includes(lowercasedTerm)) ||
      (item.createtime &&
        item.createtime.toLowerCase().includes(lowercasedTerm)) ||
      (item.brand_name &&
        item.brand_name.toLowerCase().includes(lowercasedTerm));

    const categoryMatch = selectedCategory
      ? item.category_name === selectedCategory
      : true;

    const statusMatch =
      statusFilter === "All"
        ? true
        : statusFilter === "Pending"
        ? item.status === 0
        : statusFilter === "Approved"
        ? item.status === 1
        : item.status === 2;

    return searchMatch && categoryMatch && statusMatch;
  });
  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredProducts.slice(
      indexOfFirstUser,
      indexOfLastUser
    );
    const totalPages = Math.ceil(filteredProducts.length / usersPerPage);
    const totalUsers = filteredProducts.length;

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredProducts, usersPerPage]);

  // Excel Export
  const handleExportExcelSubs = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredProducts.map((sub, idx) => ({
        "S No.": idx + 1,
        Username: sub.username || "NA",
        Email: sub.email || "NA",
        Mobile: sub.mobile || "NA",
        "Business Type": sub.user_type_label || "NA",
        Category: sub.category_name || "NA",
        "Product Name": sub.product_name || "NA",
        Description: sub.description || "NA",
        Specifications: sub.specification || "NA",
        Brand: sub.brand_name || "NA",
        Price: `${sub.price || 0} AED`,
        "Minimum Order Quantity": sub.quantity || "NA",
        "Available Quantity": sub.available_quantity || "NA",
        Status:
          sub.status === 0
            ? "Pending"
            : sub.status === 1
            ? "Approved"
            : "Rejected",
        "Created At": sub.createtime || "NA",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Subscriptions");
    XLSX.writeFile(workbook, "ProductList.xlsx");
  };
  // PDF Export
  const handleExportPDFSubs = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.text("Subscription Report", 14, 10);

    autoTable(doc, {
      startY: 20,
      head: [
        [
          "S No.",
          "User Name",
          "User Email",
          "Mobile No.",
          "Business Type",
          "Category",
          "Product Name",
          "Description",
          "Specifications",
          "Brand",
          "Price",
          "Minimum Order Quantity",
          "Available Quantity",
          "Status",
          "Created At",
        ],
      ],
      body: filteredProducts.map((sub, idx) => [
        idx + 1,
        sub.username || "NA",
        sub.email || "NA",
        sub.mobile || "NA",
        sub.user_type_label || "NA",
        sub.category_name || "NA",
        sub.product_name || 0,
        sub.description || 0,
        sub.specification || 0,
        sub.brand_name || 0,
        `${sub.price || 0} AED`,
        `${sub.quantity || 0}`,
        sub.available_quantity || "NA",
        sub.status === 0
          ? "Pending"
          : sub.status === 1
          ? "Approved"
          : "Rejected",

        sub.createtime || "NA",
      ]),
      styles: { fontSize: 8 },
    });

    doc.save("ProductList.pdf");
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title="Manage Products" items={breadcrumbItems} />

      <div className="mb-4 d-flex gap-3">
        <button
          className={`btn ${
            statusFilter === "All" ? "btn-primary" : "btn-outline-primary"
          }`}
          onClick={() => setStatusFilter("All")}
        >
          All ({totalProducts})
        </button>
        <button
          className={`btn ${
            statusFilter === "Pending" ? "btn-warning" : "btn-outline-warning"
          }`}
          onClick={() => setStatusFilter("Pending")}
        >
          Pending ({pendingCount})
        </button>
        <button
          className={`btn ${
            statusFilter === "Approved" ? "btn-success" : "btn-outline-success"
          }`}
          onClick={() => setStatusFilter("Approved")}
        >
          Approved ({approvedCount})
        </button>
        <button
          className={`btn ${
            statusFilter === "Rejected" ? "btn-danger" : "btn-outline-danger"
          }`}
          onClick={() => setStatusFilter("Rejected")}
        >
          Rejected ({rejectedCount})
        </button>
      </div>

      <div className="mc-card">
        {/* <div className="row mb-4 mt-2 flex-wrap">
          <div className="col-lg-3 mb-2">
            <form className="header-search">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={handleSearch}
              />
            </form>
          </div>

          <div className="col-lg-3 mb-2">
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

          <div className="d-flex justify-content-end gap-2 mb-3">
            <button className="btn btn-success" onClick={handleExportExcelSubs}>
              Download Excel
            </button>
            <button className="btn btn-danger" onClick={handleExportPDFSubs}>
              Download PDF
            </button>
          </div>
        </div> */}

        <div className="row mb-4 mt-2 align-items-center">
          {/* Search */}
          <div className="col-lg-4 mb-2">
            <form className="header-search d-flex align-items-center">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={handleSearch}
                className="form-control ms-2"
              />
            </form>
          </div>

          {/* Category Filter */}
          <div className="col-lg-3 mb-2">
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

          {/* Buttons */}
          <div className="col-lg-5 mb-2 d-flex justify-content-end gap-2">
            <button className="btn btn-success" onClick={handleExportExcelSubs}>
              Download Excel
            </button>
            <button className="btn btn-danger" onClick={handleExportPDFSubs}>
              Download PDF
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="mc-table-responsive">
          <table
            className="table"
            style={{ tableLayout: "fixed", width: "250%" }}
          >
            <thead className="table-head">
              <tr>
                <th>S No.</th>
                <th>Action</th>
                <th>User Name</th>
                <th>User Email</th>
                <th>Mobile No.</th>
                <th>Business Type</th>
                <th>Category</th>
                <th>Product Name</th>
                <th>Description</th>
                <th>Specifications</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Minimum Order Quantity</th>
                <th>Available Quantity</th>
                <th>Status</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {paginationData.currentUsers.length > 0 ? (
                paginationData.currentUsers.map((item, index) => (
                  <tr key={item.product_id}>
                    <td>{index + 1}</td>

                    {/* Action Dropdown */}
                    {/* <td>
                      <div
                        className="dropdown custom-dropup"
                        style={{ position: "relative" }}
                        ref={(el) => (dropdownRefs.current[index] = el)}
                      >
                        <button
                          className="btn-primary dropdown-toggle"
                          type="button"
                          onClick={() => handleDropdownClick(index)}
                        >
                          Action
                        </button>

                        <ul
                          className="dropdown-menu"
                          style={{
                            display: selectedIndex === index ? "block" : "none",
                            position: "absolute",
                            zIndex: 9999,
                            left: 0,
                            top: "100%",
                          }}
                        >
                          <li>
                            <Link
                              className="dropdown-item"
                              to={`/${APP_PREFIX_PATH}/view-product/${item.product_id}`}
                            >
                              <BsEyeFill className="me-2" />
                              View
                            </Link>
                          </li>

                          <li>
                            <Link
                              className="dropdown-item"
                              to={`/${APP_PREFIX_PATH}/edit-product/${base64_encode(item.product_id)}`}
                            >
                              <BsPencilSquare className="me-2" />
                              Edit Product
                            </Link>
                          </li>

                          {item.status === 0 && (
                            <>
                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() => handleActionChange("Approve", item)}
                                >
                                  <BsCheckCircleFill className="me-2 text-success" />
                                  Approve
                                </button>
                              </li>
                              <li>
                                <button
                                  className="dropdown-item"
                                  onClick={() => handleActionChange("Reject", item)}
                                >
                                  <BsXCircleFill className="me-2 text-danger" />
                                  Reject
                                </button>
                              </li>
                            </>
                          )}
                          {item.status === 1 && (
                            <li>
                              <button
                                className="dropdown-item"
                                onClick={() => handleActionChange("Reject", item)}
                              >
                                <BsXCircleFill className="me-2 text-danger" />
                                Reject
                              </button>
                            </li>
                          )}
                          {item.status === 2 && (
                            <li>
                              <button
                                className="dropdown-item"
                                onClick={() => handleActionChange("Approve", item)}
                              >
                                <BsCheckCircleFill className="me-2 text-success" />
                                Approve
                              </button>
                            </li>
                          )}
                        </ul>
                      </div>
                    </td> */}
                    <td
                      style={{ textAlign: "center", verticalAlign: "middle" }}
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
                            (e.currentTarget.style.transform = "scale(1.1)")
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
                          onClick={() => handleActionChange("Approve", item)}
                          disabled={item.status === 1} // agar already approved hai to disable
                        >
                          <BsCheckCircleFill
                            size={18}
                            className={
                              item.status === 1 ? "text-muted" : "text-success"
                            }
                          />
                        </button>

                        {/* Reject */}
                        <button
                          className="action-icon reject"
                          title="Reject"
                          onClick={() => handleActionChange("Reject", item)}
                          disabled={item.status === 2} // agar already rejected hai to disable
                        >
                          <BsXCircleFill
                            size={18}
                            className={
                              item.status === 2 ? "text-muted" : "text-danger"
                            }
                          />
                        </button>
                      </div>
                    </td>

                    <td>{item.username || "NA"}</td>
                    <td style={{ color: "#1a73e8" }}>{item.email || "NA"}</td>
                    <td style={{ color: "#FF0000" }}>{item.mobile || "NA"}</td>
                    <td>{item.user_type_label || "NA"}</td>
                    <td>{item.category_name || "NA"}</td>
                    <td>{item.product_name || "NA"}</td>
                    <td
                      style={{
                        maxWidth: "100px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.description || "NA"}
                    </td>
                    <td
                      style={{
                        maxWidth: "100px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {item.specification || "NA"}
                    </td>
                    <td>{item.brand_name || "NA"}</td>
                    <td>{item.price} AED</td>
                    <td>{item.quantity || 0}</td>
                    <td>{item.available_quantity || 0}</td>

                    <td>
                      <span
                        className={`badge px-3 py-2 ${
                          item.status === 0
                            ? "bg-warning text-dark"
                            : item.status === 1
                            ? "bg-success"
                            : "bg-danger"
                        }`}
                      >
                        {item.status === 0
                          ? "Pending"
                          : item.status === 1
                          ? "Approved"
                          : "Rejected"}
                      </span>
                    </td>
                    <td>{item.createtime}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11">No Data Found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {/* <div className="pagination">
        <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>
          <HiChevronLeft style={{ fontSize: "20px" }} />
        </button>
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index + 1}
            onClick={() => handlePageChange(index + 1)}
            className={currentPage === index + 1 ? "active" : ""}
          >
            {index + 1}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        >
          <HiChevronRight style={{ fontSize: "20px" }} />
        </button>
        </div> */}
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div>
            Show:{" "}
            <select
              value={usersPerPage}
              onChange={(e) => {
                setUsersPerPage(parseInt(e.target.value));
                setCurrentPage(1); // reset to page 1
              }}
            >
              {(() => {
                let pageSizes = [15, 25, 50, 100];

                // agar totalData 100 se jyaada hai to extra options add kar do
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
            {Math.min(currentPage * usersPerPage, paginationData.totalUsers)} of{" "}
            {paginationData.totalUsers} results
          </div>

          <div className="pagination d-flex gap-2 align-items-center">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              <HiChevronLeft size={20} />
            </button>

            {Array.from(
              { length: Math.ceil(paginationData.totalUsers / usersPerPage) },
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
      </div>

      {/* Status Change Modal */}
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
              Are you sure you want to {actionType.toLowerCase()} the product "
              {selectedUser?.product_name}"?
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
  );
};

export default ManageProducts;
