/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable eqeqeq */
/* eslint-disable no-unused-expressions */
/* eslint-disable no-sequences */
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { API_URL, APP_PREFIX_PATH, IMAGE_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import { IoMdAdd } from "react-icons/io";
import { Modal } from 'react-bootstrap';
// import profileImages from "../assets/images/profile-img.jpg";
import '../assets/css/variables.scss';
// import SearchBar from '../components/SearchBar';
import { MdModeEdit } from "react-icons/md";
import { MdDelete } from "react-icons/md";
// import table from "../assets/images/table.jpg";
import axios from 'axios';
import { IoSearch } from "react-icons/io5";
import { useNavigate } from 'react-router-dom';

const ManageBrand = () => {
  const [showModal, setShowModal] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showEditModal, setShowEditModal] = useState(false);
  const [brandData, setAllBrandData] = React.useState([]);
  const [category_data, setAllCategory] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [subjectToDelete, setBrandDeleteId] = useState('');

  const [selectedCategory, setselectedCategory] = React.useState('');
  const [selectedCategoryError, setselectedCategoryError] = React.useState('');
  const [brand_name, setBrandName] = useState('');
  const [subjectNameError, setBrandNameError] = useState('');
  const [usersPerPage, setUsersPerPage] = useState(15);

  var token = sessionStorage.getItem('token');
  var navigate = useNavigate();

  const dropdownRefs = useRef([]);


  const handleAddBrand = (e) => {
    e.preventDefault();

    let hasError = false;

    if (!brand_name) {
      setBrandNameError('Please Enter Brand Name');
      hasError = true;
    } else {
      setBrandNameError('');
    }

    if (!selectedCategory) {
      setselectedCategoryError('Please Select Category');
      hasError = true;
    } else {
      setselectedCategoryError('');
    }


    if (hasError) {
      return;
    }

    const data = new FormData();
    data.append('brand_name', brand_name);
    data.append('category_id', selectedCategory);
    axios
      .post(`${API_URL}/add_admin_brand`, data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.key === 'authenticateFailed') {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + '/');
        }
        else if (response.data.key === 'brandExists') {
          setBrandNameError('Brand Name Already Exists');
        } else {
          fetchData();
          setShowModal(false);
          setBrandNameError('');
          setBrandName('');
          setselectedCategory('');
          setselectedCategoryError('');
        }
      })
      .catch((error) => {
        console.error('Error adding subject:', error);
      });
  };


  const handleClick = (index) => {
    setSelectedIndex(index === selectedIndex ? null : index);
  };

  var fetchData = () => {
    axios
      .get(`${API_URL}/get_admin_brand`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.key === 'authenticateFailed') {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + '/');
        } else {
          setAllBrandData(response.data.brand_arr != "NA" ? response.data.brand_arr : []);
        }
      })
      .catch((error) => {
        console.error('Error fetching subjects:', error);
      });
  };

  var fetchCategoryData = () => {
    axios
      .get(`${API_URL}/get_category?user_id=1`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.key === 'authenticateFailed') {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + '/');
        } else {
          setAllCategory(response.data.categories_arr != "NA" ? response.data.categories_arr : []);
        }
      })
      .catch((error) => {
        console.error('Error fetching classes:', error);
      });
  };

  const handleEdit = (e) => {
    e.preventDefault();

    let hasError = false;

    if (!brand_name) {
      setBrandNameError('Please Enter Brand Name');
      hasError = true;
    } else {
      setBrandNameError('');
    }

    if (!selectedCategory) {
      setselectedCategoryError('Please Select Category');
      hasError = true;
    } else {
      setselectedCategoryError('');
    }


    if (hasError) {
      return;
    }

    const data = new FormData();
    data.append('brand_id', subjectToDelete);
    data.append('brand_name', brand_name);
    data.append('category_id', selectedCategory);

    axios
      .post(`${API_URL}/edit_admin_brand`, data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.key === 'authenticateFailed') {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + '/');
        }
        else if (response.data.key === 'subjectExists') {
          setBrandNameError('Brand Name Already Exists');
        } else if (response.data.success) {
          fetchData();
          setShowEditModal(false);
          setBrandName('');
          setBrandNameError('');
          setselectedCategory('');
          setselectedCategoryError('');
        } else {
          console.log('Brand Updated Unsuccessfully');
        }
      })
      .catch((error) => {
        console.error('Error updating subject:', error);
      });
  };

  React.useEffect(() => {
    fetchData();
    fetchCategoryData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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


  const handleAction = (action, data) => {
    if (action === 'Edit') {
      setShowEditModal(true);
      setSelectedIndex(null);
      setselectedCategory(data.category_id);
      setBrandName(data.brand_name);
      setBrandDeleteId(data.brand_id);
    } else if (action === 'Delete') {
      setSelectedIndex(null);
      setShowDeleteModal(true);
      setBrandDeleteId(data.brand_id);
    }
  };

  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => {
    setShowModal(false);
    setBrandName('');
    setBrandNameError('');
    setselectedCategory('');
    setselectedCategoryError('');
  };

  const handleEditModal = (user) => {
    setSelectedIndex(null);
    setShowEditModal(true);
    setselectedCategory(user.category_id);
    setBrandName(user.brand_name);
    setBrandDeleteId(user.brand_id);
  };
  const handleEditCloseModal = () => {
    setShowEditModal(false);
    setselectedCategory('');
    setBrandName("");
    setBrandNameError("");
    setselectedCategoryError('');
  };


  const breadcrumbItems = [
    { label: "Dashboard /", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Manage Brand", path: `/${APP_PREFIX_PATH}/manage_brand` },
  ];

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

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


  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const deleteSubject = () => {
    axios
      .post(`${API_URL}/delete_admin_brand`, { brand_id: subjectToDelete }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.key === 'authenticateFailed') {
          sessionStorage.clear();
          navigate(APP_PREFIX_PATH + '/');
        }
        else if (response.data.success) {
          fetchData();
          setShowDeleteModal(false);
          setBrandDeleteId('');
        } else {
          console.error('Error deleting subject:', response.data.message);
        }
      })
      .catch((error) => {
        console.error('Error deleting subject:', error);
      });
  };


  return (
    <div className="container mt-5">
      <Breadcrumbs title="Manage Brand" items={breadcrumbItems} />
      <div className="mc-card">
        <div className="row mb-4 mt-2 flex-wrap">
          <div className="col-lg-3">
            <form className="header-search">
              <IoSearch className="ms-3" />
              <input type="text" placeholder="Search Here..." onChange={handleSearch} />
            </form>
          </div>
          <div className="col-lg-9" style={{ textAlign: 'right' }}>
            <div >
              <button className='send-btn btn-primary' onClick={handleShowModal}><IoMdAdd style={{ fontSize: '20px', marginRight: '3px' }} />Add Brand</button>
            </div>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className='table-head'>
              <tr>
                <th>S No.</th>
                <th>Action</th>
                <th>Brand Name</th>
                <th>Category</th>
                {/* <th>Course Type</th> */}
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {paginationData.currentUsers.length > 0 ? <> {paginationData.currentUsers.map((user, index) => (
                <tr key={user.s_no}>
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
                        id="long-menu"
                        style={{
                          display: selectedIndex === index ? 'block' : 'none',
                          position: 'absolute',
                          zIndex: 9999,
                          left: 0,
                          top: '100%',
                        }}
                      >
                        <li><a className="dropdown-item" href="#" onClick={() => { handleEditModal(user) }}><MdModeEdit className='me-2' /> Edit</a></li>
                        <li><button className="dropdown-item" onClick={(e) => { handleAction("Delete", user) }}>  <MdDelete className='me-2' />Delete</button></li>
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
                  <td>{user.brand_name}</td>
                  <td>{user.category_name}</td>
                  <td>{user.createtime}</td>
                </tr>
              ))}</> : <>
                <tr>
                  <td colSpan="6">
                    No Data Found
                  </td>
                </tr>
              </>}

            </tbody>
          </table>
        </div>

        {/* <div className="pagination">
          <button
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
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
          <button
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            <HiChevronRight style={{ fontSize: '20px' }} />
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

      <Modal show={showModal} onHide={handleCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Add Brand</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: '100%' }}>
          <form>
            <div className="mb-3">
              <label htmlFor="className" className="form-label">
                Select Category
              </label>
              <select
                id="className"
                value={selectedCategory}
                onChange={(e) => {
                  setselectedCategory(e.target.value);
                  setselectedCategoryError('');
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
              {selectedCategoryError && <p style={{ color: 'red' }}>{selectedCategoryError}</p>}
            </div>
            <div className="mb-3">
              <label htmlFor="subjectName" className="form-label">
                Barnd Name
              </label>
              <input
                type="text"
                className="form-control"
                id="subjectName"
                placeholder="Enter Brand Name"
                value={brand_name}
                onChange={(e) => {
                  setBrandName(e.target.value);
                  setBrandNameError('');
                }}
              />
              {subjectNameError && <p style={{ color: 'red' }}>{subjectNameError}</p>}
            </div>

          </form>
        </Modal.Body>
        <Modal.Footer>
          <button variant="primary" className='btn btn-danger ' onClick={handleAddBrand}>
            Add Brand
          </button>
        </Modal.Footer>
      </Modal>
      {/* edit modal start here */}

      <Modal show={showEditModal} onHide={handleEditCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Edit Brand</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: '100%' }}>
          <form>
            <div className="mb-3">
              <label htmlFor="className" className="form-label">
                Select Category
              </label>
              <select
                id="className"
                value={selectedCategory}
                onChange={(e) => {
                  setselectedCategory(e.target.value);
                  setselectedCategoryError('');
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
              {selectedCategoryError && <p style={{ color: 'red' }}>{selectedCategoryError}</p>}
            </div>
            <div className="mb-3">
              <label htmlFor="subjectName" className="form-label">
                Brand Name
              </label>
              <input
                type="text"
                className="form-control"
                id="subjectName"
                placeholder="Enter Brand Name"
                value={brand_name}
                onChange={(e) => {
                  setBrandName(e.target.value);
                  setBrandNameError('');
                }}
              />
              {subjectNameError && <p style={{ color: 'red' }}>{subjectNameError}</p>}
            </div>


          </form>
        </Modal.Body>
        <Modal.Footer>
          {/* <button variant="secondary" className='btn btn-outline-secondary' onClick={handleEditCloseModal}>
            Cancel
          </button> */}
          <button variant="primary" className='btn btn-danger' onClick={handleEdit}>
            Update Brand
          </button>
        </Modal.Footer>
      </Modal>


      {/* edit modal end*/}

      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} centered>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="text-center">
            <div className="mb-3">
              <i className="fas fa-exclamation-triangle text-warning" style={{ fontSize: '3rem' }}></i>
            </div>
            <h6>Are you sure you want to delete this Brand?</h6>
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
            onClick={deleteSubject}
          >
            <MdDelete className="me-2" />
            Delete Brand
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageBrand;
