/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable eqeqeq */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-sequences */
import React, { useState, useRef, useEffect, useMemo } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { Modal } from "react-bootstrap";
import "../assets/css/variables.scss";
import { MdModeEdit, MdDelete } from "react-icons/md";
import axios from "axios";
import { IoSearch } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { FaCheckCircle } from "react-icons/fa";
const ManageUserBrand = () => {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [brandData, setAllBrandData] = React.useState([]);
  const [category_data, setAllCategory] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [usersPerPage, setUsersPerPage] = useState(15);
  // Modals
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // IDs
  const [subjectToDelete, setBrandDeleteId] = useState("");
  const [approveBrandId, setApproveBrandId] = useState(null);
  const [editBrandId, setEditBrandId] = useState(null);

  // Form states
  const [brandName, setBrandName] = useState("");
  const [brandNameError, setBrandNameError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCategoryError, setSelectedCategoryError] = useState("");

  var token = sessionStorage.getItem("token");
  var navigate = useNavigate();

  const dropdownRefs = useRef([]);

  // ----------------- Fetch Data -----------------
  var fetchData = () => {
    axios
      .get(`${API_URL}/get_unapprovedbrand?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        if (response.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else {
          setAllBrandData(response.data.brand_arr != "NA" ? response.data.brand_arr : []);
        }
      })
      .catch((error) => {
        console.error("Error fetching brands:", error);
      });
  };

  var fetchClassData = () => {
    axios
      .get(`${API_URL}/get_category?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((response) => {
        if (response.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else {
          setAllCategory(response.data.categories_arr != "NA" ? response.data.categories_arr : []);
        }
      })
      .catch((error) => {
        console.error("Error fetching categories:", error);
      });
  };

  React.useEffect(() => {
    fetchData();
    fetchClassData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------- Approve Brand -----------------
  const approveBrand = () => {
    axios
      .post(
        `${API_URL}/approve_brand`,
        { brand_id: approveBrandId },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .then((response) => {
        if (response.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else if (response.data.success) {
          Swal.fire({ text: "Brand Approved successfully", icon: "success" });
          fetchData();
          setShowApproveModal(false);
          setApproveBrandId(null);
        } else {
          Swal.fire({
            text: response.data.msg || "Failed to approve brand",
            icon: "error",
          });
        }
      })
      .catch((error) => {
        console.error("Error approving brand:", error);
        Swal.fire({
          text: "Something went wrong while approving brand",
          icon: "error",
        });
      });
  };

  // ----------------- Delete Brand -----------------
  const deleteSubject = () => {
    axios
      .post(
        `${API_URL}/delete_admin_brand`,
        { brand_id: subjectToDelete },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      )
      .then((response) => {
        if (response.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else if (response.data.success) {
          fetchData();
          setShowDeleteModal(false);
          setBrandDeleteId("");
        }
      })
      .catch((error) => {
        console.error("Error deleting brand:", error);
      });
  };

  // ----------------- Update Brand -----------------
  const handleEdit = () => {
    if (!selectedCategory) {
      setSelectedCategoryError("Please select a category");
      return;
    }
    if (!brandName) {
      setBrandNameError("Please enter brand name");
      return;
    }

    axios
      .post(
        `${API_URL}/edit_admin_brand`,
        {
          brand_id: editBrandId,
          brand_name: brandName,
          category_id: selectedCategory,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then((response) => {
        if (response.data.key === "authenticateFailed") {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + "/");
        } else if (response.data.success) {
          Swal.fire({ text: "Brand updated successfully", icon: "success" });
          fetchData();
          setShowEditModal(false);
        } else {
          Swal.fire({
            text: response.data.msg || "Failed to update brand",
            icon: "error",
          });
        }
      })
      .catch((error) => {
        console.error("Error updating brand:", error);
        Swal.fire({
          text: "Something went wrong while updating brand",
          icon: "error",
        });
      });
  };

  const handleEditCloseModal = () => {
    setShowEditModal(false);
    setEditBrandId(null);
    setBrandName("");
    setSelectedCategory("");
    setBrandNameError("");
    setSelectedCategoryError("");
  };

  // ----------------- Action Handler -----------------
  const handleAction = (action, data) => {
    if (action === "Edit") {
      setSelectedIndex(null);
      setEditBrandId(data.brand_id);
      setBrandName(data.brand_name);
      setSelectedCategory(data.category_id);
      setShowEditModal(true);
    } else if (action === "Delete") {
      setSelectedIndex(null);
      setShowDeleteModal(true);
      setBrandDeleteId(data.brand_id);
    } else if (action === "Approve") {
      setSelectedIndex(null);
      setApproveBrandId(data.brand_id);
      setShowApproveModal(true);
    }
  };

  // ----------------- UI -----------------
  const filteredSubjects = brandData.filter((subject) => {
    const lowercasedTerm = searchQuery.toLowerCase();
    const subjectNameMatch = subject.brand_name ? String(subject.brand_name).toLowerCase().includes(lowercasedTerm) : false;
    const categoryNameMatch = subject.category_name ? String(subject.category_name).toLowerCase().includes(lowercasedTerm) : false;
    const dateMatch = subject.createtime ? String(subject.createtime).toLowerCase().includes(lowercasedTerm) : false;
    return subjectNameMatch || categoryNameMatch || dateMatch;
  });

  // Memoized pagination data based on current page and filtered subjects
  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredSubjects.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredSubjects.length / usersPerPage);
    const totalUsers = filteredSubjects.length;

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredSubjects, usersPerPage]);

  return (
    <div className="container mt-5">
      <Breadcrumbs
        title="Manage Brand"
        items={[
          { label: "Manage Brand", path: `/${APP_PREFIX_PATH}/dashboard` },
          { label: "Brand", path: `/${APP_PREFIX_PATH}/manage_brand` },
        ]}
      />

      <div className="mc-card">
        <div className="row mb-4 mt-2 flex-wrap">
          <div className="col-lg-3">
            <form className="header-search">
              <IoSearch className="ms-3" />
              <input
                type="text"
                placeholder="Search Here..."
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className="table-head">
              <tr>
                <th>S No.</th>
                <th>Action</th>
                <th>Brand Name</th>
                <th>Category</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {paginationData.currentUsers.length > 0 ? (
                paginationData.currentUsers.map((user, index) => (
                  <tr key={user.brand_id}>
                    <td>{index + 1}</td>
                    {/* <td>
                      <div
                        className="dropdown custom-dropup"
                        style={{ position: "relative" }}
                        ref={(el) => (dropdownRefs.current[index] = el)}
                      >
                        <button
                          className="btn-primary dropdown-toggle"
                          type="button"
                          onClick={() =>
                            setSelectedIndex(
                              index === selectedIndex ? null : index
                            )
                          }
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
                            <button
                              className="dropdown-item"
                              onClick={() => handleAction("Edit", user)}
                            >
                              <MdModeEdit className="me-2" /> Edit
                            </button>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() => handleAction("Delete", user)}
                            >
                              <MdDelete className="me-2" /> Delete
                            </button>
                          </li>
                          <li>
                            <button
                              className="dropdown-item"
                              onClick={() => handleAction("Approve", user)}
                            >
                              ✅ Approve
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
                          onClick={() => handleAction("Edit", user)}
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
                          onClick={() => handleAction("Delete", user)}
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

                        <button
                          onClick={() => handleAction("Approve", user)}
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
                          <FaCheckCircle size={18} color="#e84545" />
                        </button>
                      </div>
                    </td>
                    <td>{user.brand_name}</td>
                    <td>{user.category_name}</td>
                    <td>{user.createtime}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">No Data Found</td>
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
            <HiChevronLeft style={{ fontSize: "20px" }} />
          </button>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i + 1}
              onClick={() => setCurrentPage(i + 1)}
              className={currentPage === i + 1 ? "active" : ""}
            >
              {i + 1}
            </button>
          ))}
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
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

      {/* Approve Modal */}
      <Modal
        show={showApproveModal}
        onHide={() => setShowApproveModal(false)}
        centered
      >
        <Modal.Header>
          <Modal.Title>Confirm Approval</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <h6>Are you sure you want to approve this Brand?</h6>
            <p className="text-muted mb-0">This will make the brand active.</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-secondary"
            onClick={() => setShowApproveModal(false)}
          >
            Cancel
          </button>
          <button className="btn btn-success px-4" onClick={approveBrand}>
            Yes, Approve
          </button>
        </Modal.Footer>
      </Modal>

      {/* Delete Modal */}
      <Modal
        show={showDeleteModal}
        onHide={() => setShowDeleteModal(false)}
        centered
      >
        <Modal.Header>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <h6>Are you sure you want to delete this Brand?</h6>
            <p className="text-muted mb-0">This action cannot be undone.</p>
          </div>
        </Modal.Body>
        <Modal.Footer>
          <button
            className="btn btn-secondary"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </button>
          <button className="btn btn-danger px-4" onClick={deleteSubject}>
            <MdDelete className="me-2" /> Delete Brand
          </button>
        </Modal.Footer>
      </Modal>

      {/* Edit Modal */}
      <Modal
        show={showEditModal}
        onHide={handleEditCloseModal}
        style={{ zIndex: "99999", width: "100%" }}
      >
        <Modal.Header closeButton style={{ width: "100%" }}>
          <Modal.Title style={{ fontSize: "17px" }}>Edit Brand</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: "100%" }}>
          <form>
            <div className="mb-3">
              <label className="form-label">Select Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(e.target.value);
                  setSelectedCategoryError("");
                }}
                className="form-control"
              >
                <option value="" disabled>
                  Select Category
                </option>
                {category_data.map((result) => (
                  <option key={result.category_id} value={result.category_id}>
                    {result.category_name}
                  </option>
                ))}
              </select>
              {selectedCategoryError && (
                <p style={{ color: "red" }}>{selectedCategoryError}</p>
              )}
            </div>
            <div className="mb-3">
              <label className="form-label">Brand Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Brand Name"
                value={brandName}
                onChange={(e) => {
                  setBrandName(e.target.value);
                  setBrandNameError("");
                }}
              />
              {brandNameError && <p style={{ color: "red" }}>{brandNameError}</p>}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-danger" onClick={handleEdit}>
            Update Brand
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageUserBrand;
