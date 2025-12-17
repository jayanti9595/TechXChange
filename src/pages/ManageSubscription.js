/* eslint-disable eqeqeq */
import React, { useState, useEffect, useRef, useMemo } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { MdDelete, MdModeEdit } from "react-icons/md";
import { Modal } from "react-bootstrap";
import { IoSearch } from "react-icons/io5";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { encode as base64_encode } from "base-64";
const ManageSubscription = () => {
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [subscriptionToDelete, setSubscriptionToDelete] = useState("");
  const [planFilter, setPlanFilter] = useState("All");
  const [usersPerPage, setUsersPerPage] = useState(15);
  const token = sessionStorage.getItem("token");
  const navigate = useNavigate();
  const dropdownRefs = useRef([]);

  const breadcrumbItems = [
    { label: "Manage Plan", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Plan", path: `/${APP_PREFIX_PATH}/manage-subscription` },
  ];

  const fetchData = () => {
    axios
      .get(`${API_URL}/get_subscriptions`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        if (res.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else {
          setSubscriptionData(res.data.subscription_arr || []);
        }
      })
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectedIndex !== null) {
        const ref = dropdownRefs.current[selectedIndex];
        if (ref && !ref.contains(event.target)) setSelectedIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedIndex]);

  const handleClick = (index) =>
    setSelectedIndex(index === selectedIndex ? null : index);

  const handleSearch = (e) => setSearchQuery(e.target.value);

  // const filteredSubscriptions = subscriptionData.filter((sub) => {
  //   const term = searchQuery.toLowerCase();
  //   return (
  //     (sub.plan_name && sub.plan_name.toLowerCase().includes(term)) ||
  //     (sub.type && sub.type.toLowerCase().includes(term)) ||
  //     (sub.amount && String(sub.amount).includes(term)) ||
  //     (sub.created_at && sub.created_at.toLowerCase().includes(term))
  //   );
  // });
  const filteredSubscriptions = subscriptionData.filter((sub) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      (sub.plan_name && sub.plan_name.toLowerCase().includes(term)) ||
      (sub.type && sub.type.toLowerCase().includes(term)) ||
      (sub.amount && String(sub.amount).includes(term)) ||
      (sub.created_at && sub.created_at.toLowerCase().includes(term));

    const matchesFilter =
      planFilter === "All" ||
      (planFilter === "Free" && sub.type?.toLowerCase() === "free") ||
      (planFilter === "Paid" && sub.type?.toLowerCase() === "paid");

    return matchesSearch && matchesFilter;
  });
  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredSubscriptions.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredSubscriptions.length / usersPerPage);
    const totalUsers = filteredSubscriptions.length;

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredSubscriptions, usersPerPage]);

  const deleteSubscription = () => {
    axios
      .post(
        `${API_URL}/delete_subscription`,
        { subscription_id: subscriptionToDelete },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .then((res) => {
        if (res.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else if (res.data.success) {
          fetchData();
          setShowDeleteModal(false);
        }
      })
      .catch((err) => console.error(err));
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title="Manage Plan" items={breadcrumbItems} />

      <div className="mc-card">
        <div className="d-flex align-items-center mb-4 mt-2 justify-content-between flex-wrap">
          {/* Search + Filter */}
          <div className="d-flex align-items-center me-3">
            <form className="header-search d-flex align-items-center me-3">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={handleSearch}
              />
            </form>

            <select
              className="form-select"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              style={{ width: "200px" }} // optional width
            >
              <option value="All">All Plans</option>
              <option value="Free">Free Plans</option>
              <option value="Paid">Paid Plans</option>
            </select>
          </div>

          {/* Create Plan Button */}
          <Link
            to={`/${APP_PREFIX_PATH}/add-subscription`}
            className="send-btn btn-primary"
          >
            Create Plan
          </Link>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className="table-head">
              <tr>
                <th>S No.</th>
                <th>Action</th>

                <th>Plan Name</th>
                <th>Plan Type</th>
                <th>No. of Days</th>
                <th>No. Of Search</th>
                <th>No. of Uploads</th>
                <th>No. Of Product Uploads</th>
                <th>Price</th>
                <th>Product Limit Type</th>
                <th>Search Limit Type</th>
                <th>Available For</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {paginationData.currentUsers.length > 0 ? (
                paginationData.currentUsers.map((sub, idx) => (
                  <tr key={sub.subscription_id}>
                    <td>{idx + 1}</td>
                    {/* <td>
                      <div
                        className="dropdown custom-dropup"
                        style={{ position: "relative" }}
                        ref={(el) => (dropdownRefs.current[idx] = el)}
                      >
                        <button
                          className="btn-primary dropdown-toggle"
                          type="button"
                          onClick={() => handleClick(idx)}
                        >
                          Action
                        </button>
                        <ul
                          className="dropdown-menu"
                          style={{
                            display: selectedIndex === idx ? "block" : "none",
                            position: "absolute",
                            zIndex: 9999,
                            left: 0,
                            top: "100%",
                          }}
                        >
                          <li>
                            <Link
                              className="dropdown-item"
                              to={`/${APP_PREFIX_PATH}/edit-subscription/${base64_encode(sub.subscription_id)}`}
                            >
                              <MdModeEdit className="me-2" /> Edit
                            </Link>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() => {
                                setSubscriptionToDelete(sub.subscription_id);
                                setShowDeleteModal(true);
                              }}
                            >
                              <MdDelete className="me-2" /> Delete
                            </button>
                          </li>
                        </ul>
                      </div>
                    </td> */}

                    <td style={{ textAlign: "center", verticalAlign: "middle" }}>
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        {/* Edit Icon */}
                        <button
                          onClick={() =>
                            navigate(`/${APP_PREFIX_PATH}/edit-subscription/${base64_encode(sub.subscription_id)}`)
                          }
                          title="Edit"
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            backgroundColor: "#e8f0fe",
                            border: "1px solid #d0e2ff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
                          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                        >
                          <MdModeEdit size={18} color="#1a73e8" />
                        </button>

                        {/* Delete Icon */}
                        <button
                          onClick={() => {
                            setSubscriptionToDelete(sub.subscription_id);
                            setShowDeleteModal(true);
                          }}
                          title="Delete"
                          style={{
                            width: "36px",
                            height: "36px",
                            borderRadius: "50%",
                            backgroundColor: "#ffe8e8",
                            border: "1px solid #ffd0d0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                          onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
                          onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                        >
                          <MdDelete size={18} color="#e84545" />
                        </button>
                      </div>
                    </td>
                    <td>{sub.plan_name || "NA"}</td>
                    <td>{sub.type || "NA"}</td>
                    <td>{sub.days || 0}</td>
                    <td>{sub.search_limit || 0}</td>
                    <td>{sub.image_limit || 0}</td>
                    <td>{sub.product_limit || 0}</td>
                    <td>{sub.amount} AED</td>

                    <td>{sub.unlimited_products}</td>

                    <td>{sub.unlimited_search_limit}</td>
                    <td>{sub.user_types_label}</td>
                    <td>{sub.created_at}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="13" className="text-center">
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {/* <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            <HiChevronLeft />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              className={currentPage === i + 1 ? "active" : ""}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            <HiChevronRight />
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
                    backgroundColor: currentPage === index + 1 ? "#2563eb" : "transparent",
                    color: currentPage === index + 1 ? "#fff" : "#000",
                    border: "1px solid #ccc",
                  }}
                >
                  {index + 1}
                </button>
              )
            )}

            <button
              disabled={currentPage === Math.ceil(paginationData.totalUsers / usersPerPage)}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              <HiChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Modal */}
      {/* <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <i
              className="fas fa-exclamation-triangle text-warning"
              style={{ fontSize: "3rem" }}
            ></i>
            <h6>Are you sure you want to delete this Plan?</h6>
            <p className="text-muted mb-0">This action cannot be undone.</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-danger" onClick={deleteSubscription}>
            <MdDelete className="me-2" /> Delete Subscription
          </button>
        </Modal.Footer>
      </Modal> */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <div className="mb-3">
              <i className="fas fa-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
            </div>
            <h6>Are you sure you want to delete this Plan?</h6>
            <p className="text-muted mb-0">This action cannot be undone.</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          {/* <button 
                  className="btn btn-outline-secondary me-2" 
                  onClick={() => setShowDeleteModal(false)}
                >
                  Cancel
                </button> */}
          <button
            className="btn btn-danger px-4"
            onClick={deleteSubscription}
          >
            <MdDelete className="me-2" />
            Delete Subscription
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageSubscription;
