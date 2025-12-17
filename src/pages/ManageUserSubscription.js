/* eslint-disable eqeqeq */
import React, { useState, useEffect, useRef, useMemo } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { IoSearch } from "react-icons/io5";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// import './tablesCss.css'
const ManageUserSubscription = () => {
  const [subscriptionData, setSubscriptionData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [planFilter, setPlanFilter] = useState("All");
  const [usersPerPage, setUsersPerPage] = useState(15);
  const token = sessionStorage.getItem("token");
  const navigate = useNavigate();
  const dropdownRefs = useRef([]);

  const breadcrumbItems = [
    { label: "Manage User Plan", path: `/${APP_PREFIX_PATH}/dashboard` },
    {
      label: "User Plan",
      path: `/${APP_PREFIX_PATH}/manage-user-subscription`,
    },
  ];

  const fetchData = () => {
    axios
      .get(`${API_URL}/get_user_subscription`, {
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

  const handleSearch = (e) => setSearchQuery(e.target.value);
  const filteredSubscriptions = subscriptionData.filter((sub) => {
    const term = searchQuery.toLowerCase();
    const matchesSearch =
      (sub.plan_name && sub.plan_name.toLowerCase().includes(term)) ||
      (sub.username && sub.username.toLowerCase().includes(term)) ||
      (sub.email && sub.email.toLowerCase().includes(term)) ||
      (sub.mobile && sub.mobile.toLowerCase().includes(term)) ||
      (sub.payment_type_label &&
        sub.payment_type_label.toLowerCase().includes(term)) ||
      (sub.payment_status_label &&
        sub.payment_status_label.toLowerCase().includes(term)) ||
      (sub.type && sub.type.toLowerCase().includes(term)) ||
      (sub.amount && String(sub.amount).includes(term)) ||
      (sub.created_at && sub.created_at.toLowerCase().includes(term));

    const matchesFilter =
      planFilter === "All" ||
      (planFilter === "Free" && sub.type?.toLowerCase() === "free") ||
      (planFilter === "Paid" && sub.type?.toLowerCase() === "paid");

    return matchesSearch && matchesFilter;
  });

  // Memoized pagination data based on current page and filtered subjects
  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredSubscriptions.slice(
      indexOfFirstUser,
      indexOfLastUser
    );
    const totalPages = Math.ceil(filteredSubscriptions.length / usersPerPage);
    const totalUsers = filteredSubscriptions.length;

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredSubscriptions, usersPerPage]);

  // Excel Export
  const handleExportExcelSubs = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filteredSubscriptions.map((sub, idx) => ({
        "S No.": idx + 1,
        "Plan Name": sub.plan_name || "NA",
        Username: sub.username || "NA",
        Email: sub.email || "NA",
        Mobile: sub.mobile || "NA",
        "User Type": sub.user_type_label || "NA",
        Type: sub.type || "NA",
        Days: sub.days || 0,
        "Search Limit": sub.search_limit || 0,
        "Image Limit": sub.image_limit || 0,
        "Product Limit": sub.product_limit || 0,
        Amount: `${sub.amount || 0} AED`,
        "Start Date": sub.start_date || "NA",
        "End Date": sub.end_date || "NA",
        Status:
          sub.status === 0
            ? "Active"
            : sub.status === 1
            ? "Expired"
            : sub.status === 2
            ? "Cancel"
            : "NA",
        "Payment Type": sub.payment_type_label || "NA",
        "Payment Status": sub.payment_status_label || "NA",
        "Created At": sub.created_at || "NA",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Subscriptions");
    XLSX.writeFile(workbook, "Subscriptions.xlsx");
  };

  // PDF Export
  // PDF Export
  const handleExportPDFSubs = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.text("Subscription Report", 14, 10);

    autoTable(doc, {
      startY: 20,
      head: [
        [
          "S No.",
          "Plan Name",
          "Username",
          "Email",
          "Mobile",
          "User Type",
          "Type",
          "Days",
          "Search Limit",
          "Image Limit",
          "Product Limit",
          "Amount",
          "Start Date",
          "End Date",
          "Status",
          "Payment Type",
          "Payment Status",
          "Created At",
        ],
      ],
      body: filteredSubscriptions.map((sub, idx) => [
        idx + 1,
        sub.plan_name || "NA",
        sub.username || "NA",
        sub.email || "NA",
        sub.mobile || "NA",
        sub.user_type_label || "NA",
        sub.type || "NA",
        sub.days || 0,
        sub.search_limit || 0,
        sub.image_limit || 0,
        sub.product_limit || 0,
        `${sub.amount || 0} AED`,
        sub.start_date || "NA",
        sub.end_date || "NA",
        sub.status === 0
          ? "Active"
          : sub.status === 1
          ? "Expired"
          : sub.status === 2
          ? "Cancel"
          : "NA",
        sub.payment_type_label || "NA",
        sub.payment_status_label || "NA",
        sub.created_at || "NA",
      ]),
      styles: { fontSize: 8 },
    });

    doc.save("Subscriptions.pdf");
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title="Manage User Plan" items={breadcrumbItems} />

      <div className="mc-card">
        {/* <div className="d-flex align-items-center mb-4 mt-2 justify-content-between flex-wrap">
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
          <div className="d-flex justify-content-end gap-2 mb-3">
            <button className="btn btn-success" onClick={handleExportExcelSubs}>
              Download Excel
            </button>
            <button className="btn btn-danger" onClick={handleExportPDFSubs}>
              Download PDF
            </button>
          </div>

        </div> */}
        <div className="d-flex flex-wrap align-items-center mb-4 mt-2 justify-content-between">
          {/* Search + Select */}
          <div className="d-flex flex-wrap align-items-center me-3 gap-2">
            <form className="header-search d-flex align-items-center">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={handleSearch}
                className="form-control ms-2"
              />
            </form>

            <select
              className="form-select"
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              style={{ minWidth: "150px", maxWidth: "200px" }}
            >
              <option value="All">All Plans</option>
              <option value="Free">Free Plans</option>
              <option value="Paid">Paid Plans</option>
            </select>
          </div>

          {/* Buttons */}
          <div className="d-flex flex-wrap gap-2 mt-2 mt-lg-0">
            <button
              className="btn btn-success flex-grow-1 flex-lg-grow-0"
              onClick={handleExportExcelSubs}
            >
              Download Excel
            </button>
            <button
              className="btn btn-danger flex-grow-1 flex-lg-grow-0"
              onClick={handleExportPDFSubs}
            >
              Download PDF
            </button>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className="table-head">
              <tr>
                <th>S No.</th>
                <th>Plan Name</th>
                <th>User Name</th>
                <th>Email</th>

                <th>Mobile No.</th>
                <th>Business Type</th>
                <th>Plan Type</th>
                <th>No. of Days</th>
                <th>No. Of Search</th>
                <th>No. of Uploads</th>
                <th>No. Of Product Uploads</th>
                <th>Price</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Payment Type</th>
                <th>Payment Status</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody className="scrollable-tbody">
              {paginationData.currentUsers.length > 0 ? (
                paginationData.currentUsers.map((sub, idx) => (
                  <tr key={sub.subscription_id}>
                    <td>{idx + 1}</td>

                    <td>{sub.plan_name || "NA"}</td>
                    <td>{sub.username || "NA"}</td>
                    <td style={{ color: "#1a73e8" }}>{sub.email || "NA"}</td>
                    <td style={{ color: "#FF0000" }}>{sub.mobile || "NA"}</td>
                    <td>{sub.user_type_label || "NA"}</td>
                    <td>{sub.type || "NA"}</td>
                    <td>{sub.days || 0}</td>
                    <td>{sub.search_limit || 0}</td>
                    <td>{sub.image_limit || 0}</td>
                    <td>{sub.product_limit || 0}</td>
                    <td>{sub.amount || 0} AED</td>
                    <td>{sub.start_date || "NA"} </td>
                    <td>{sub.end_date || "NA"} </td>
                    <td
                      style={{
                        display: "flex", // Make td content flex
                        alignItems: "center", // Vertically center
                        justifyContent: "center", // Horizontally center
                        height: "100%", // Ensure it fills td height
                        padding: "8px", // Optional: tweak spacing
                      }}
                    >
                      <span
                        style={{
                          backgroundColor:
                            sub.status === 0
                              ? "#e0f7e9"
                              : sub.status === 1
                              ? "#fff3e0"
                              : sub.status === 2
                              ? "#ffebee"
                              : "#eceff1",
                          color:
                            sub.status === 0
                              ? "#1b5e20"
                              : sub.status === 1
                              ? "#e65100"
                              : sub.status === 2
                              ? "#b71c1c"
                              : "#607d8b",
                          fontWeight: "600",
                          padding: "4px 12px",
                          borderRadius: "6px",
                          display: "inline-block",
                          minWidth: "70px",
                          textAlign: "center",
                        }}
                      >
                        {sub.status === 0
                          ? "Active"
                          : sub.status === 1
                          ? "Expired"
                          : sub.status === 2
                          ? "Cancel"
                          : "NA"}
                      </span>
                    </td>

                    <td>{sub.payment_type_label || "NA"}</td>
                    <td>{sub.payment_status_label || "NA"}</td>
                    <td>{sub.created_at}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="15" className="text-center">
                    No Data Found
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
    </div>
  );
};

export default ManageUserSubscription;
