
/* eslint-disable no-unused-expressions */
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { IoSearch } from "react-icons/io5";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { IoMdAdd } from "react-icons/io";
import { Modal } from 'react-bootstrap';
import '../assets/css/variables.scss';
import { MdModeEdit, MdDelete } from "react-icons/md";
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ManageCategories = () => {

  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [category_data, setCategoryData] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [usersPerPage, setUsersPerPage] = useState(15);


  // Add category states
  const [categoryName, setCategoryName] = useState('');
  const [categoryImage, setCategoryImage] = useState(null);
  const [categoryNameError, setCategoryNameError] = useState('');

  // Edit category states
  const [editCategoryName, setEditCategoryName] = useState('');
  const [editCategoryImage, setEditCategoryImage] = useState(null);
  const [editCategoryNameError, setEditCategoryNameError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [classToDelete, setCategoryDelete] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const token = sessionStorage.getItem('token');
  const navigate = useNavigate();

  const dropdownRefs = useRef([]);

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
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [selectedIndex]);

  useEffect(() => {
    fetchCategoryData();
  }, []);

  const fetchCategoryData = async () => {
    try {
      const response = await axios.get(`${API_URL}/get_category?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategoryData(response.data.categories_arr != "NA" ? response.data.categories_arr : []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };


  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const filteredUsers = category_data.filter(user => {
    const lowercasedTerm = searchQuery.toLowerCase();
    const classNameMatch = user.category_name ? String(user.category_name).toLowerCase().includes(lowercasedTerm) : false;
    const dateMatch = user.createtime ? String(user.createtime).toLowerCase().includes(lowercasedTerm) : false;
    return classNameMatch || dateMatch;
  });

  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
    const totalUsers = filteredUsers.length;
    const totalPages = Math.ceil(totalUsers / usersPerPage);

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredUsers, usersPerPage]);


  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const breadcrumbItems = [
    { label: "Manage Categories", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Categories", path: `/${APP_PREFIX_PATH}/categories` },
  ];

  // Add Category
  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => {
    setShowModal(false);
    setCategoryName('');
    setCategoryNameError('');
    setCategoryImage(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryName) {
      setCategoryNameError('Please Enter category Name');
      return;
    }
    const formData = new FormData();
    formData.append('category_name', categoryName);
    if (categoryImage) formData.append('category_image', categoryImage);

    try {
      const response = await axios.post(`${API_URL}/add_category`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.key === 'authenticateFailed') {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + '/');
      } else if (response.data.key === 'classExists') {
        setCategoryNameError('Category Already Exists');
      } else {
        handleCloseModal();
        fetchCategoryData();
      }
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  // Edit Category
  const handleEditModal = () => setShowEditModal(true);
  const handleEditCloseModal = () => {
    setShowEditModal(false);
    setEditCategoryName('');
    setEditCategoryNameError('');
    setEditCategoryImage(null);
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    if (!editCategoryName.trim()) {
      setEditCategoryNameError('Please Enter Category Name');
      return;
    }

    const formData = new FormData();
    formData.append('category_id', classToDelete);
    formData.append('category_name', editCategoryName);
    if (editCategoryImage) formData.append('category_image', editCategoryImage);

    try {
      const response = await axios.post(`${API_URL}/edit_category`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.key === 'authenticateFailed') {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + '/');
      } else if (response.data.key === 'classExists') {
        setEditCategoryNameError('Category Already Exists');
      } else {
        handleEditCloseModal();
        fetchCategoryData();
      }
    } catch (error) {
      console.error('Error updating category:', error);
    }
  };

  // Delete Category
  const deleteCategory = async () => {
    setDeleteError('');
    try {
      const response = await axios.post(`${API_URL}/delete_category`, { category_id: classToDelete }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.key === 'authenticateFailed') {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + '/');
      } else if (response.data.success) {
        setShowDeleteModal(false);
        setCategoryDelete('');
        fetchCategoryData();
      } else {
        setDeleteError(response.data.msg || 'Failed to delete class');
      }
    } catch (error) {
      setDeleteError(error.response?.data?.msg || 'An error occurred while deleting the class');
      console.error('Error deleting class:', error);
    }
  };

  // Dropdown action handler
  const handleClick = (index) => {
    setSelectedIndex(index === selectedIndex ? null : index);
  };

  const handleAction = (action, category) => {
    if (action === 'Edit') {
      setSelectedIndex(null);
      setCategoryDelete(category.category_id);
      setEditCategoryName(category.category_name);
      setEditCategoryImage(null);
      setShowEditModal(true);
    } else if (action === 'Delete') {
      setSelectedIndex(null);
      setCategoryDelete(category.category_id);
      setShowDeleteModal(true);
    }
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title=" Manage Categories" items={breadcrumbItems} />
      <div className="mc-card">
        <div className="row mb-4 mt-2 flex-wrap">
          <div className="col-lg-3">
            <form className="header-search">
              <IoSearch className="ms-3" />
              <input type="text" placeholder="Search Here..." onChange={handleSearch} />
            </form>
          </div>
          <div className="col-lg-9" style={{ textAlign: 'right' }}>
            <button className='send-btn btn-primary' onClick={handleShowModal}>
              <IoMdAdd style={{ fontSize: '20px', marginRight: '3px' }} />
              Add Categories
            </button>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className='table-head'>
              <tr>
                <th>S No.</th>
                <th>Action</th>
                <th>Image</th>
                <th>Categories</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody className="scrollable-tbody">
              {currentUsers.length > 0 ? (
                currentUsers.map((user, index) => (
                  <tr key={user.s_no || user.category_id}>
                    <td>{index + 1}</td>
                    {/* <td>
                      <div
                        className="dropdown custom-dropup"
                        style={{ position: 'relative' }}
                        ref={el => dropdownRefs.current[index] = el}
                      >
                        <button
                          className="btn-primary dropdown-toggle"
                          type="button"
                          onClick={() => handleClick(index)}
                        >
                          Action
                        </button>
                        <ul
                          className="dropdown-menu"
                          style={{
                            display: selectedIndex === index ? 'block' : 'none',
                            position: 'absolute',
                            zIndex: 9999,
                            left: 0,
                            top: '100%',
                          }}
                        >
                          <li>
                            <button className="dropdown-item" onClick={() => handleAction('Edit', user)}>
                              <MdModeEdit className="mr-2" /> Edit
                            </button>
                          </li>
                          <li>
                            <button className="dropdown-item" onClick={() => handleAction('Delete', user)}>
                              <MdDelete className="mr-2" /> Delete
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
                      </div>
                    </td>


                    <td>
                      {user.image ? (
                        <img
                          src={`${API_URL}/images/${user.image}`}
                          alt="Category"
                          style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                        />
                      ) : (
                        'No Image'
                      )}
                    </td>
                    <td>{user.category_name}</td>
                    <td>{user.createtime}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    No Data Found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {/* <div className="pagination">
          <button disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>
            <HiChevronLeft style={{ fontSize: '20px' }} />
          </button>
          {[...Array(totalPages)].map((_, index) => (
            <button
              key={index + 1}
              onClick={() => handlePageChange(index + 1)}
              className={currentPage === index + 1 ? 'active' : ''}
            >
              {index + 1}
            </button>
          ))}
          <button disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>
            <HiChevronRight style={{ fontSize: '20px' }} />
          </button>
        </div> */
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
                      {num === paginationData.totalUsers ? "All" : num}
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
        }
      </div>

      {/* Add Category Modal */}
      <Modal show={showModal} onHide={handleCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontWeight: 600, fontSize: '20px' }}>Add Category</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="className" className="form-label">Category</label>
              <input
                value={categoryName}
                type="text"
                className="form-control"
                id="className"
                placeholder="Enter Category Name"
                onChange={(e) => {
                  setCategoryName(e.target.value);
                  setCategoryNameError('');
                }}
              />
              {categoryNameError && (
                <span style={{ fontSize: "10px" }} className="text-danger">
                  {categoryNameError}
                </span>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="categoryImage" className="form-label">Image</label>
              <input
                type="file"
                className="form-control"
                id="categoryImage"
                accept="image/*"
                onChange={(e) => setCategoryImage(e.target.files[0])}
              />
            </div>

            <button type="submit" className="btn btn-primary ">Add</button>
          </form>
        </Modal.Body>
      </Modal>

      {/* Edit Category Modal */}
      <Modal show={showEditModal} onHide={handleEditCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontWeight: 600, fontSize: '20px' }}>Edit Category</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleEdit}>
            <div className="mb-3">
              <label htmlFor="editCategoryName" className="form-label">Category Name</label>
              <input
                value={editCategoryName}
                type="text"
                className="form-control"
                id="editCategoryName"
                placeholder="Enter Category Name"
                onChange={(e) => {
                  setEditCategoryName(e.target.value);
                  setEditCategoryNameError('');
                }}
              />
              {editCategoryNameError && (
                <span style={{ fontSize: '10px' }} className="text-danger">
                  {editCategoryNameError}
                </span>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="editCategoryImage" className="form-label">Image</label>
              <input
                type="file"
                className="form-control"
                id="editCategoryImage"
                accept="image/*"
                onChange={(e) => setEditCategoryImage(e.target.files[0])}
              />
            </div>

            <button type="submit" className="btn btn-primary">Update</button>
          </form>
        </Modal.Body>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete Confirmation</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this category?
          {deleteError && <p className="text-danger mt-2">{deleteError}</p>}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={deleteCategory}>Delete</button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageCategories;
