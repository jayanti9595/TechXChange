import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import "./users.scss";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { BsEyeFill } from "react-icons/bs";
import { BiSolidToggleLeft } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { IoSearch } from "react-icons/io5";
import { Modal, Button } from "react-bootstrap";
import { encode as base64_encode } from "base-64";
import Swal from "sweetalert2";
import "./toggle.css";
import {
  FaCheckCircle,
  FaTimesCircle,
  FaBan,
  FaPauseCircle,
} from "react-icons/fa";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
const UsersList = () => {
  const [userData, setUserData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showProductStatusModal, setShowProductStatusModal] = useState(false);
  const [actionType, setActionType] = useState("");
  const [actionTypeProduct, setActionTypeProduct] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usersPerPage, setUsersPerPage] = useState(15);
  const [selectedUserIds, setSelectedUserIds] = useState([]);

  const navigate = useNavigate();
  const dropdownRefs = useRef([]);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);

  // Status counts
  const statusCounts = useMemo(() => {
    return {
      total: userData.length,
      approved: userData.filter((u) => u.approve_status === 1).length,
      pending: userData.filter((u) => u.approve_status === 0).length,
      verified: userData.filter((u) => u.approve_status === 2).length,
      rejected: userData.filter((u) => u.approve_status === 3).length,
      suspended: userData.filter((u) => u.approve_status === 4).length,
      terminated: userData.filter((u) => u.approve_status === 5).length,
    };
  }, [userData]);

  const handleSearch = useCallback((event) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1); // Reset to first page on search
  }, []);

  const handleActionChange = useCallback((action, user) => {
    if (
      ["Approve", "Verified", "Reject", "Suspend", "Terminate"].includes(action)
    ) {
      setShowStatusModal(true);
      setActionType(action);
      setSelectedUser(user);
      setSelectedIndex(null);
    }
  }, []);

  // Filtered by search
  const filteredUsers = useMemo(() => {
    if (!searchQuery) return userData;

    const lowercasedTerm = searchQuery.toLowerCase();
    return userData.filter((user) => {
      return (
        user.username?.toLowerCase().includes(lowercasedTerm) ||
        user.business_name?.toLowerCase().includes(lowercasedTerm) ||
        user.user_type_label?.toLowerCase().includes(lowercasedTerm) ||
        user.active_flag_lable?.toLowerCase().includes(lowercasedTerm) ||
        user.email?.toLowerCase().includes(lowercasedTerm) ||
        user.address?.toLowerCase().includes(lowercasedTerm) ||
        user.business_location?.toLowerCase().includes(lowercasedTerm) ||
        (user.createtime &&
          String(user.createtime).toLowerCase().includes(lowercasedTerm)) ||
        (user.mobile &&
          String(user.mobile).toLowerCase().includes(lowercasedTerm)) ||
        (user.dealing_id &&
          Array.isArray(user.dealing_id) &&
          user.dealing_id.some((category) =>
            category.toLowerCase().includes(lowercasedTerm)
          ))
      );
    });
  }, [userData, searchQuery]);

  // Filtered by status card click - FIXED
  const filteredByStatusUsers = useMemo(() => {
    if (statusFilter === "All") return filteredUsers;

    const statusMap = {
      Approved: 1,
      Pending: 0,
      Verified: 2,
      Rejected: 3,
      Suspended: 4,
      Terminated: 5, // Fixed: Changed from "terminated" to "Terminated"
    };

    return filteredUsers.filter(
      (user) => user.approve_status === statusMap[statusFilter]
    );
  }, [filteredUsers, statusFilter]);

  // Pagination logic
  // const paginationData = useMemo(() => {
  //   const indexOfLastUser = currentPage * usersPerPage;
  //   const indexOfFirstUser = indexOfLastUser - usersPerPage;
  //   const currentUsers = filteredByStatusUsers.slice(
  //     indexOfFirstUser,
  //     indexOfLastUser
  //   );
  //   const totalPages = Math.ceil(filteredByStatusUsers.length / usersPerPage);

  //   return { currentUsers, totalPages };
  // }, [currentPage, filteredByStatusUsers, usersPerPage]);

  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredByStatusUsers.slice(
      indexOfFirstUser,
      indexOfLastUser
    );
    const totalUsers = filteredByStatusUsers.length; // ✅ Add this
    const totalPages = Math.ceil(totalUsers / usersPerPage);

    return { currentUsers, totalPages, totalUsers }; // ✅ Include totalUsers
  }, [currentPage, filteredByStatusUsers, usersPerPage]);

  const breadcrumbItems = [
    { label: "Dashboard / ", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "All Users List" },
  ];

  const fetchUser = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.get(API_URL + "/get_all_user_data", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
        return;
      }

      if (response.data.success) {
        setUserData(response.data.user_arr);
      } else {
        setUserData([]);
        setError("No user data available");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      if (error.response?.status === 401) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      } else {
        setError("Failed to load users. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  const handleStatusUpdate = useCallback(async () => {
    if (!selectedUser) return;

    const statusMap = {
      Approve: { value: 1, label: "Approved" },
      Reject: { value: 3, label: "Rejected" },
      Suspend: { value: 4, label: "Suspend" },
      Terminate: { value: 5, label: "Terminated" },
    };

    const { value: newStatus, label: statusLabel } = statusMap[actionType] || {
      value: 0,
      label: "Pending",
    };

    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}/update_user_status`,
        {
          user_id: selectedUser.user_id,
          status: newStatus,
          status_label: statusLabel,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.key === "authenticateFailed") {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
        return;
      }

      if (response.data.success) {
        // Update local state instead of refetching all data
        // setUserData((prevData) =>
        //   prevData.map((user) =>
        //     user.user_id === selectedUser.user_id
        //       ? {
        //         ...user,
        //         approve_status: newStatus,
        //         approve_status_label: statusLabel,
        //       }
        //       : user
        //   )
        // );
        fetchUser();
        setShowStatusModal(false);
        setSelectedUser(null);
        setActionType("");

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: `User ${actionType.toLowerCase()} successfully!`,
          confirmButtonText: "OK",
          timer: 2000,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.message || "Failed to update user status",
          confirmButtonText: "OK",
        });
      }
    } catch (error) {
      console.error("Error updating status:", error);
      if (error.response?.status === 401) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: "Error updating user status. Please try again.",
          confirmButtonText: "OK",
        });
      }
    } finally {
      setShowStatusModal(false);
    }
  }, [actionType, selectedUser, navigate]);

  const handleActionChangeApproveProduct = (action, user) => {
    if (action === "Approve" || action === "UnApprove") {
      setShowProductStatusModal(true);
      setActionTypeProduct(action);
      setSelectedUser(user);
      setSelectedIndex(null);
    }
  };

  const closeStatusModal = () => {
    setShowProductStatusModal(false);
    setSelectedUser(null);
    setActionTypeProduct("");
  };

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (selectedIndex !== null) {
        const ref = dropdownRefs.current[selectedIndex];
        if (ref && !ref.contains(event.target)) {
          setSelectedIndex(null);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [selectedIndex]);

  // Render loading state
  if (isLoading) {
    return (
      <div className="container mt-5">
        <Breadcrumbs title="Manage Users" items={breadcrumbItems} />
        <div
          className="d-flex justify-content-center align-items-center"
          style={{ height: "50vh" }}
        >
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  // Render error state
  if (error && userData.length === 0) {
    return (
      <div className="container mt-5">
        <Breadcrumbs
          title="Manage Exporters & Traders & Retailers"
          items={breadcrumbItems}
        />
        <div className="alert alert-danger" role="alert">
          {error}
          <button
            className="btn btn-sm btn-outline-danger ms-3"
            onClick={fetchUser}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const handleStatusChange = async () => {
    if (!selectedUser) return;
    const token = sessionStorage.getItem("token");
    const status = actionTypeProduct === "Approve" ? 1 : 0;

    try {
      const response = await axios.post(
        `${API_URL}/update_user_product_status_all`,
        { user_id: selectedUser.user_id, status: status },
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
        setUserData((prevData) =>
          prevData.map((product) =>
            product.user_id === selectedUser.user_id
              ? { ...product, product_approve_status: status } // updated key
              : product
          )
        );
        setShowProductStatusModal(false);
        setSelectedUser(null);
        setActionTypeProduct("");
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: response.data.msg || "User Product status updated successfully",
          confirmButtonColor: "#28a745",
          timer: 3000,
          timerProgressBar: true,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.msg || "Failed to update user product status",
          confirmButtonColor: "#dc3545",
        });
      }
    } catch (error) {
      console.error("Error updating user Product status:", error);
      Swal.fire({
        icon: "error",
        title: "Network Error!",
        text: "Error updating user product status. Please try again.",
        confirmButtonColor: "#dc3545",
      });
    }
  };

  // Excel Export
  const handleExportExcelUsers = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredUsers.map((user, idx) => ({
        "S No.": idx + 1,
        Name: user.username || "NA",
        "Business Name": user.business_name || "NA",
        Email: user.email || "NA",
        Phone: user.mobile || "NA",
        "Alternate Number": user.alternate_mobile || "NA",
        "Business Type": user.user_type_label || "NA",
        "Dealing Categories": user.dealing_id || "NA",
        Address: user.address || "NA",
        "Business Location": user.business_location || "NA",
        Status: user.approve_status_label || "NA",
        "Product Approve Status":
          user.product_approve_status === 1 ? "Approved" : "Unapproved",
        "Change Password": "N/A", // Placeholder for button
        "Password Update Time": user.password_updatetime || "NA",
        "Create Date & Time": user.createtime || "NA",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Users");
    XLSX.writeFile(workbook, "Users.xlsx");
  };

  // PDF Export
  const handleExportPDFUsers = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.text("User Report", 14, 10);

    autoTable(doc, {
      startY: 20,
      head: [
        [
          "S No.",
          "Name",
          "Business Name",
          "Email",
          "Phone",
          "Alt. Number",
          "Business Type",
          "Dealing Categories",
          "Address",
          "Business Location",
          "Status",
          "Product Approve Status",
          "Create Date & Time",
        ],
      ],
      body: filteredUsers.map((user, idx) => [
        idx + 1,
        user.username || "NA",
        user.business_name || "NA",
        user.email || "NA",
        user.mobile || "NA",
        user.alternate_mobile || "NA",
        user.user_type_label || "NA",
        user.dealing_id || "NA",
        user.address || "NA",
        user.business_location || "NA",
        user.approve_status_label || "NA",
        user.product_approve_status === 1 ? "Approved" : "Unapproved",
        user.createtime || "NA",
      ]),
      styles: {
        fontSize: 7,
        overflow: "linebreak",
        cellPadding: 2,
        minCellHeight: 8,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        halign: "center",
      },
      bodyStyles: { valign: "top" },
      alternateRowStyles: { fillColor: [240, 240, 240] },
      tableWidth: "auto",
      columnStyles: {
        0: { cellWidth: 8 }, // S No.
        1: { cellWidth: 18 }, // Name
        2: { cellWidth: 22 }, // Business Name
        3: { cellWidth: 30 }, // Email
        4: { cellWidth: 18 }, // Phone
        5: { cellWidth: 18 }, // Alt. Number
        6: { cellWidth: 18 }, // Business Type
        7: { cellWidth: 22 }, // Dealing Categories
        8: { cellWidth: 30 }, // Address
        9: { cellWidth: 22 }, // Business Location
        10: { cellWidth: 15 }, // Status
        11: { cellWidth: 20 }, // Product Approve Status
        12: { cellWidth: 25 }, // Create Date & Time
      },
    });

    doc.save("Users.pdf");
  };

  const handleBulkApprove = async () => {
    if (selectedUserIds.length === 0) return;

    // ✅ Confirmation dialog
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "Do you want to approve all selected users?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, approve",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return; // if user cancels, exit

    const token = sessionStorage.getItem("token");

    try {
      const response = await axios.post(
        `${API_URL}/update_user_status_approve_all`,
        { user_id: selectedUserIds.join(","), status: 1 }, // 1 = approved
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.data.success) {
        // Update state and disable checkboxes for already approved users
        setUserData((prevData) =>
          prevData.map((user) =>
            selectedUserIds.includes(user.user_id)
              ? {
                  ...user,
                  approve_status: 1,
                  checkboxDisabled: true,
                  approve_status_label: "Approved",
                }
              : user
          )
        );

        setSelectedUserIds([]); // reset selection

        Swal.fire({
          icon: "success",
          title: "Success!",
          text: "Selected users approved successfully!",
          timer: 1500,
          showConfirmButton: false,
        });
      } else {
        Swal.fire({
          icon: "error",
          title: "Error!",
          text: response.data.msg || "Failed to approve users",
        });
      }
    } catch (error) {
      console.error("Error approving users:", error);
      Swal.fire({
        icon: "error",
        title: "Network Error!",
        text: error.message,
      });
    }
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title="All Users List" items={breadcrumbItems} />

      {/* Status Cards + Search */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex flex-wrap gap-3 mt-2">
          <div
            className={`status-card ${statusFilter === "All" ? "active" : ""}`}
            onClick={() => setStatusFilter("All")}
          >
            <h6>Total Users</h6>
            <p>{statusCounts.total}</p>
          </div>
          <div
            className={`status-card ${
              statusFilter === "Approved" ? "active" : ""
            }`}
            onClick={() => setStatusFilter("Approved")}
          >
            <h6>Approved</h6>
            <p>{statusCounts.approved}</p>
          </div>
          <div
            className={`status-card ${
              statusFilter === "Pending" ? "active" : ""
            }`}
            onClick={() => setStatusFilter("Pending")}
          >
            <h6>Pending</h6>
            <p>{statusCounts.pending}</p>
          </div>
          <div
            className={`status-card ${
              statusFilter === "Suspended" ? "active" : "" // Fixed: Changed from "Terminate" to "Terminated"
            }`}
            onClick={() => setStatusFilter("Suspended")} // Fixed: Changed from "Terminate" to "Terminated"
          >
            <h6>Suspended</h6>{" "}
            {/* Fixed: Changed from "Terminate" to "Terminated" */}
            <p>{statusCounts.suspended}</p>
          </div>
          <div
            className={`status-card ${
              statusFilter === "Rejected" ? "active" : "" // Fixed: Changed from "Terminate" to "Terminated"
            }`}
            onClick={() => setStatusFilter("Rejected")} // Fixed: Changed from "Terminate" to "Terminated"
          >
            <h6>Rejected</h6>{" "}
            {/* Fixed: Changed from "Terminate" to "Terminated" */}
            <p>{statusCounts.rejected}</p>
          </div>{" "}
          {/* </div> */}
        </div>
      </div>

      {error && (
        <div
          className="alert alert-warning alert-dismissible fade show"
          role="alert"
        >
          {error}
          <button
            type="button"
            className="btn-close"
            onClick={() => setError(null)}
          ></button>
        </div>
      )}

      <div className="mc-card">
        {/* <div className="row mb-4 mt-2">
          <div className="col-lg-3">
            <form className="header-search">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={handleSearch}
              />
            </form>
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

        {/* <div className="row mb-4 mt-2 align-items-center">
          <div className="col-lg-4 col-md-6 mb-2">
            <form className="header-search d-flex align-items-center border rounded px-2">
              <IoSearch className="me-2 text-muted" />
              <input
                type="text"
                className="form-control border-0 shadow-none"
                placeholder="Search Here..."
                onChange={handleSearch}
              />
            </form>
          </div>

          <div className="col-lg-8 col-md-6 d-flex justify-content-end gap-2">
            <button
              className="btn btn-success"
              onClick={handleExportExcelUsers}
            >
              Download Excel
            </button>
            <button className="btn btn-danger" onClick={handleExportPDFUsers}>
              Download PDF
            </button>
          </div>
        </div> */}

        <div className="row mb-4 mt-2 align-items-center">
          <div className="col-lg-6 col-md-12 mb-2">
            <form className="header-search d-flex align-items-center border rounded px-2">
              <IoSearch className="me-2 text-muted" />
              <input
                type="text"
                className="form-control border-0 shadow-none"
                placeholder="Search Here..."
                onChange={handleSearch}
              />
            </form>
          </div>

          {/* Add Bootstrap column here */}
          <div className="col-lg-6 col-md-12 d-flex justify-content-lg-end gap-2 buttons-wrapper">
            <button
              className="btn btn-success"
              disabled={selectedUserIds.length === 0}
              onClick={handleBulkApprove}
            >
              Approve Selected
            </button>

            <button
              className="btn btn-success"
              onClick={handleExportExcelUsers}
            >
              Download Excel
            </button>

            <button className="btn btn-danger" onClick={handleExportPDFUsers}>
              Download PDF
            </button>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className="table-head">
              <tr>
                <th>S No.</th>
                <th style={{ width: "160px" }}>Action</th>
                <th>Approve Check</th>
                <th>Name</th>
                <th>Business Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Alternate Number</th>
                <th>Business Type</th>
                <th>Dealing Categories</th>
                <th>Address</th>
                <th>Business Location</th>
                <th>Status</th>
                <th>Product Approve Status</th>
                <th>Change Password</th>
                <th>Password Update Time</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>

            <tbody>
              {paginationData.currentUsers.length > 0 ? (
                paginationData.currentUsers.map((user, index) => (
                  <tr key={user.user_id || index}>
                    <td>{(currentPage - 1) * usersPerPage + index + 1}.</td>
                    {/* <td>
                      <div className="action-icons d-flex gap-2">
                        <Link
                          to={`/${APP_PREFIX_PATH}/view-user/${base64_encode(user.user_id)}`}
                          title="View"
                          className="action-icon"
                        >
                          <BsEyeFill size={20} />
                        </Link>

                        {user.approve_status !== 1 && (
                          <button
                            className="action-icon"
                            title="Approve"
                            onClick={() => handleActionChange("Approve", user)}
                          >
                            <FaCheckCircle size={20} color="green" />
                          </button>
                        )}
                        {user.approve_status !== 3 && (
                          <button
                            className="action-icon"
                            title="Reject"
                            onClick={() => handleActionChange("Reject", user)}
                          >
                            <FaTimesCircle size={20} color="red" />
                          </button>
                        )}
                        {user.approve_status !== 5 && (
                          <button
                            className="action-icon"
                            title="Terminate"
                            onClick={() => handleActionChange("Terminate", user)}
                          >
                            <FaBan size={20} color="darkred" />
                          </button>
                        )}
                        {user.approve_status !== 4 && (
                          <button
                            className="action-icon"
                            title="Suspend"
                            onClick={() => handleActionChange("Suspend", user)}
                          >
                            <FaPauseCircle size={20} color="orange" />
                          </button>
                        )}
                      </div>
                    </td> */}
                    <td
                      style={{ textAlign: "center", verticalAlign: "middle" }}
                    >
                      <div className="action-icons d-flex gap-2 justify-content-center align-items-center">
                        {/* View */}
                        <Link
                          to={`/${APP_PREFIX_PATH}/view-user/${base64_encode(
                            user.user_id
                          )}`}
                          title="View"
                          className="action-icon view"
                        >
                          <BsEyeFill size={18} />
                        </Link>

                        {/* Approve */}
                        <button
                          className={`action-icon approve ${
                            user.approve_status === 1 ? "disabled" : ""
                          }`}
                          title="Approve"
                          onClick={() => handleActionChange("Approve", user)}
                          disabled={user.approve_status === 1}
                        >
                          <FaCheckCircle size={18} />
                        </button>

                        {/* Reject */}
                        <button
                          className={`action-icon reject ${
                            user.approve_status === 3 ? "disabled" : ""
                          }`}
                          title="Reject"
                          onClick={() => handleActionChange("Reject", user)}
                          disabled={user.approve_status === 3}
                        >
                          <FaTimesCircle size={18} />
                        </button>

                        {/* Terminate */}
                        <button
                          className={`action-icon terminate ${
                            user.approve_status === 5 ? "disabled" : ""
                          }`}
                          title="Terminate"
                          onClick={() => handleActionChange("Terminate", user)}
                          disabled={user.approve_status === 5}
                        >
                          <FaBan size={18} />
                        </button>

                        {/* Suspend */}
                        <button
                          className={`action-icon suspend ${
                            user.approve_status === 4 ? "disabled" : ""
                          }`}
                          title="Suspend"
                          onClick={() => handleActionChange("Suspend", user)}
                          disabled={user.approve_status === 4}
                        >
                          <FaPauseCircle size={18} />
                        </button>
                      </div>
                    </td>

                    <td>
                      <input
                        type="checkbox"
                        disabled={
                          user.approve_status == 1 || user.checkboxDisabled
                        }
                        checked={selectedUserIds.includes(user.user_id)}
                        onChange={(e) => {
                          const isChecked = e.target.checked;
                          if (isChecked) {
                            setSelectedUserIds((prev) => [
                              ...prev,
                              user.user_id,
                            ]);
                          } else {
                            setSelectedUserIds((prev) =>
                              prev.filter((id) => id !== user.user_id)
                            );
                          }
                        }}
                      />
                    </td>

                    <td>{user.username || "NA"}</td>
                    <td style={{ color: "green" }}>
                      {user.business_name || "NA"}
                    </td>
                    <td style={{ color: "#1a73e8" }}>{user.email || "NA"}</td>
                    <td style={{ color: "#FF0000" }}>{user.mobile || "NA"}</td>
                    <td style={{ color: "#B22222" }}>
                      {user.alternate_mobile || "NA"}
                    </td>
                    <td>{user.user_type_label || "NA"}</td>
                    <td
                      style={{
                        maxWidth: "150px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.dealing_id || "NA"}
                    </td>
                    <td
                      style={{
                        maxWidth: "150px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.address || "NA"}
                    </td>
                    <td
                      style={{
                        maxWidth: "150px",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {user.business_location || "NA"}
                    </td>
                    <td>
                      <span
                        className={`status-badge status-${user.approve_status}`}
                      >
                        {user.approve_status_label}
                      </span>
                    </td>
                    <td>
                      <label className="switch">
                        <input
                          type="checkbox"
                          checked={user.product_approve_status === 1}
                          onChange={() =>
                            handleActionChangeApproveProduct(
                              user.product_approve_status === 0
                                ? "Approve"
                                : "UnApprove",
                              user
                            )
                          }
                        />
                        <span className="slider round"></span>
                      </label>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() =>
                          navigate(
                            `/${APP_PREFIX_PATH}/change-password/${btoa(
                              user.user_id
                            )}`
                          )
                        }
                      >
                        Change Password
                      </button>
                    </td>
                    <td>{user.password_updatetime || "NA"}</td>
                    <td>{user.createtime || "NA"}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="16" className="text-center py-4">
                    <p className="text-muted mb-0">No users found</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <HiChevronLeft style={{ fontSize: "20px" }} />
          </button>
          {Array.from({ length: paginationData.totalPages }, (_, index) => (
            <button
              key={index + 1}
              onClick={() => handlePageChange(index + 1)}
              className={currentPage === index + 1 ? "active" : ""}
              aria-label={`Page ${index + 1}`}
              aria-current={currentPage === index + 1 ? "page" : undefined}
            >
              {index + 1}
            </button>
          ))}
          <button
            disabled={currentPage === paginationData.totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <HiChevronRight style={{ fontSize: "20px" }} />
          </button>
        </div>
        */}

        {/* Pagination Controls */}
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

      {/* Status Modal */}
      <Modal
        show={showStatusModal}
        onHide={() => setShowStatusModal(false)}
        centered
      >
        <Modal.Header closeButton style={{ width: "100%" }}>
          <Modal.Title style={{ fontSize: "20px" }}>
            {actionType} User Account
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="text-center">
          <div style={{ marginBottom: "20px" }}>
            <div
              style={{
                width: "80px",
                height: "80px",
                background:
                  actionType === "Approve"
                    ? "#28a745"
                    : actionType === "Verified"
                    ? "#17a2b8"
                    : actionType === "Reject"
                    ? "#dc3545"
                    : actionType === "Suspend"
                    ? "#ffc107"
                    : actionType === "Terminate"
                    ? "#6c757d"
                    : "#6c757d",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 15px",
                fontSize: "2rem",
                color: "white",
              }}
            >
              {actionType === "Approve"
                ? "✓"
                : actionType === "Verified"
                ? "✓"
                : actionType === "Reject"
                ? "✗"
                : actionType === "Suspend"
                ? "⚠"
                : actionType === "Terminate"
                ? "✗"
                : "?"}
            </div>
          </div>
          <p className="fs-5">
            Are you sure you want to <strong>{actionType}</strong> this user
            account?
          </p>
        </Modal.Body>
        <Modal.Footer className="justify-content-center">
          <Button
            variant={
              actionType === "Approve"
                ? "success"
                : actionType === "Verified"
                ? "info"
                : actionType === "Reject"
                ? "danger"
                : actionType === "Suspend"
                ? "warning"
                : actionType === "Terminate"
                ? "secondary"
                : "secondary"
            }
            onClick={handleStatusUpdate}
          >
            {actionType} Account
          </Button>
        </Modal.Footer>
      </Modal>

      {showProductStatusModal && (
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
              {actionTypeProduct} User
            </h3>
            <p style={{ marginBottom: "1.5rem", color: "#666" }}>
              Are you sure you want to {actionTypeProduct.toLowerCase()} the
              User "{selectedUser?.username}"?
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
                    actionTypeProduct === "Approve" ? "#28a745" : "#dc3545",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                {actionTypeProduct}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersList;
