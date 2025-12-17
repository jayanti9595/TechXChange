/* eslint-disable jsx-a11y/img-redundant-alt */
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { API_URL, APP_PREFIX_PATH, IMAGE_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { HiChevronLeft } from "react-icons/hi";
import { HiChevronRight } from "react-icons/hi";
import { IoMdAdd } from "react-icons/io";
import { Modal, Form } from 'react-bootstrap';
import table from "../assets/images/table.jpg";
import '../assets/css/variables.scss';
import { MdModeEdit, MdVisibility, MdDelete } from "react-icons/md";
import axios from 'axios';
import { IoSearch } from "react-icons/io5";

const ManageBanner = () => {
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [selectedIndex, setSelectedIndex] = React.useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [banner_data, setBannerData] = useState([]);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [addImage, setAddImage] = useState('');
  const [addTitle, setAddTitle] = useState('');
  const [addDescription, setAddDescription] = useState('');
  const [addImageError, setAddImageError] = useState('');
  const [addTitleError, setAddTitleError] = useState('');
  const [addDescriptionError, setAddDescriptionError] = useState('');
  const [deleteId, setDeleteId] = useState('');
  const [deleteModel, setDeleteModel] = useState(false);
  const [editImage, setEditImage] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageError, setEditImageError] = useState('');
  const [editTitleError, setEditTitleError] = useState('');
  const [editDescriptionError, setEditDescriptionError] = useState('');
  var token = sessionStorage.getItem("token");
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewData, setViewData] = useState(null);
  const [usersPerPage, setUsersPerPage] = useState(15);
  const handleClick = (index) => {
    setSelectedIndex(index === selectedIndex ? null : index);
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleViewModal = (user) => {
    setShowViewModal(true);
    setViewData(user);
    setSelectedIndex(null);
  };

  const handleCloseViewModal = () => {
    setShowViewModal(false);
    setViewData(null);
  };

  var fetchBannerData = async () => {
    axios
      .get(`${API_URL}/get_banner`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        setBannerData(response.data.banners || []);
      })
      .catch((error) => {
        console.log('Error Banner : ', error);
      });
  };

  useEffect(() => {
    fetchBannerData()
  }, [])

  const handleShowModal = () => {
    setShowModal(true);
    setAddTitle('');
    setAddDescription('');
    setAddImage('');
    setAddImageError('');
    setAddTitleError('');
    setAddDescriptionError('');
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setAddTitle('');
    setAddDescription('');
    setAddImage('');
    setAddImageError('');
    setAddTitleError('');
    setAddDescriptionError('');
  };

  const handleEditModal = (user) => {
    setShowEditModal(true);
    setSelectedIndex(null);
    setEditImage(user.image);
    setEditTitle(user.title || '');
    setEditDescription(user.description || '');
    setDeleteId(user.banner_id);
    setEditImageError('');
    setEditTitleError('');
    setEditDescriptionError('');
  };

  const handleEditCloseModal = () => {
    setShowEditModal(false);
    setEditImage('');
    setEditTitle('');
    setEditDescription('');
    setEditImageError('');
    setEditTitleError('');
    setEditDescriptionError('');
  };

  const filteredBanner = banner_data.filter((user) => {
    const lowercasedTerm = searchQuery.toLowerCase();
    const titleMatch = user.title ? String(user.title).toLowerCase().includes(lowercasedTerm) : false;
    const descriptionMatch = user.description ? String(user.description).toLowerCase().includes(lowercasedTerm) : false;
    const dateMatch = user.createtime ? String(user.createtime).toLowerCase().includes(lowercasedTerm) : false;
    return titleMatch || descriptionMatch || dateMatch;
  });


  const paginationData = useMemo(() => {
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredBanner.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredBanner.length / usersPerPage);
    const totalUsers = filteredBanner.length;

    return { currentUsers, totalPages, totalUsers };
  }, [currentPage, filteredBanner, usersPerPage]);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    console.log(file);

    if (file) {
      const fileType = file.type;
      if (fileType.startsWith('image/')) {
        setAddImage(file);
        setAddImageError('');
      } else {
        setAddImageError('Please upload valid image format');
        e.target.value = null;
      }
    }
  };

  const handleFileEditChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const fileType = file.type;
      if (fileType.startsWith('image/')) {
        setEditImage(file);
        setEditImageError('');
      } else {
        setEditImageError('Please upload a valid image format');
        e.target.value = null;
      }
    }
  };


  const breadcrumbItems = [
    { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Manage Banner", path: `/${APP_PREFIX_PATH}/manage-banner` },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    let hasError = false;

    if (!addTitle) {
      setAddTitleError("Please enter a title");
      hasError = true;
    } else {
      setAddTitleError('');
    }

    if (!addDescription) {
      setAddDescriptionError("Please enter a description");
      hasError = true;
    } else {
      setAddDescriptionError('');
    }

    if (!addImage) {
      setAddImageError("Please Select Banner Image");
      hasError = true;
    } else {
      setAddImageError('');
    }

    if (hasError) return;

    const data = new FormData();
    data.append('image', addImage);
    data.append('title', addTitle);
    data.append('description', addDescription);

    const res = await axios.post(`${API_URL}/add_banner`, data, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (res.data.success) {
      setShowModal(false);
      setAddTitle('');
      setAddDescription('');
      setAddImage('');
      setAddImageError('');
      setAddTitleError('');
      setAddDescriptionError('');
      fetchBannerData();
    } else {
      setAddImageError('Error Adding Banner');
    }
  }

  const DeleteModel = async (banner_id) => {
    setSelectedIndex(null);
    setDeleteId(banner_id);
    setDeleteModel(true);
  };


  const deleteBanner = () => {
    axios
      .post(`${API_URL}/delete_banner`, { banner_id: deleteId }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then((response) => {
        if (response.data.success) {
          fetchBannerData();
          setDeleteModel(false);
        } else {
          console.error('Error deleting Banner:', response.data.message);
        }
      })
      .catch((error) => {
        console.error('Error deleting prodcut:', error);
      });
  };

  const handleEditBanner = async (e) => {
    e.preventDefault();

    let hasError = false;

    if (!editTitle) {
      setEditTitleError("Please enter a title");
      hasError = true;
    } else {
      setEditTitleError('');
    }

    if (!editDescription) {
      setEditDescriptionError("Please enter a description");
      hasError = true;
    } else {
      setEditDescriptionError('');
    }

    if (!editImage) {
      setEditImageError("Please Select Banner Image");
      hasError = true;
    } else {
      setEditImageError('');
    }

    if (hasError) return;

    const data = new FormData();
    data.append('image', editImage);
    data.append('title', editTitle);
    data.append('description', editDescription);
    data.append('banner_id', deleteId);

    try {
      const res = await axios.post(`${API_URL}/edit_banner`, data, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (res.data.success) {
        setShowEditModal(false);
        setEditImage('');
        setEditTitle('');
        setEditDescription('');
        setEditImageError('');
        setEditTitleError('');
        setEditDescriptionError('');
        fetchBannerData();
      } else {
        setEditImageError('Error Editing Banner');
      }
    } catch (error) {
      console.error("Error Editing Banner:", error);
      setEditImageError('Error Editing Banner');
    }
  };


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

  return (
    <div className="container mt-5">
      <Breadcrumbs title=" Manage Banner" items={breadcrumbItems} />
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
              <button className='send-btn btn-primary' onClick={handleShowModal}><IoMdAdd style={{ fontSize: '20px', marginRight: '3px' }} />Add Banner</button>
            </div>
          </div>
        </div>

        <div className="mc-table-responsive">
          <table className="table">
            <thead className='table-head'>
              <tr>
                <th>S No.</th>
                <th>Action</th>
                <th>Banner Image</th>
                <th>Title</th>
                <th>Description</th>
                <th>Create Date & Time</th>
              </tr>
            </thead>
            <tbody className="scrollable-tbody">
              {paginationData.currentUsers.length > 0 ? <>{paginationData.currentUsers.map((user, index) => (
                <tr key={user.s_no}>
                  <td>{(currentPage - 1) * usersPerPage + index + 1}</td>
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
                        <li><a className="dropdown-item" onClick={(e) => { handleEditModal(user) }}>
                          <MdModeEdit className='mr-2' /> Edit</a></li>
                        <li>
                          <a className="dropdown-item" onClick={() => handleViewModal(user)}>
                            <MdVisibility className='mr-2' /> View
                          </a>
                        </li>
                        <li>
                          <button
                            className="dropdown-item"
                            onClick={() => DeleteModel(user.banner_id)}
                          >
                            <MdDelete className='mr-2' /> Delete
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
                      {/* View Icon */}
                      <button
                        onClick={() => handleViewModal(user)}
                        title="View"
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
                        <MdVisibility size={18} color="#1a73e8" />
                      </button>

                      <button
                        onClick={(e) => { handleEditModal(user) }}
                        title="View"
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
                        onClick={() => DeleteModel(user.banner_id)}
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
                  <td><img alt="user image" src={user.image && user.image != null ? `${IMAGE_PATH}${user.image}` : `${IMAGE_PATH}placeholderVillage.png`} style={{ width: '70px', height: '70px', borderRadius: '50%' }} /></td>
                  <td style={{
                    maxWidth: "100px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>{user.title || 'N/A'}</td>
                  <td style={{
                    maxWidth: "100px",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}>{user.description || 'N/A'}</td>
                  <td>{user.createtime}</td>
                </tr>
              ))}</> : <>
                <tr>
                  <td colSpan="6" className="text-center">
                    No Data Found
                  </td>
                </tr>
              </>}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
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

      {/* Add Banner Modal */}
      <Modal show={showModal} onHide={handleCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Add Banner</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: '100%' }}>
          <form>
            <div className="mb-3">
              <label htmlFor="bannerTitle" className="form-label">
                Title *
              </label>
              <Form.Control
                type="text"
                id="bannerTitle"
                value={addTitle}
                onChange={(e) => setAddTitle(e.target.value)}
                placeholder="Enter banner title"
              />
              {addTitleError && <span className="text-danger">{addTitleError}</span>}
            </div>

            <div className="mb-3">
              <label htmlFor="bannerDescription" className="form-label">
                Description *
              </label>
              <Form.Control
                as="textarea"
                rows={3}
                id="bannerDescription"
                value={addDescription}
                onChange={(e) => setAddDescription(e.target.value)}
                placeholder="Enter banner description"
              />
              {addDescriptionError && <span className="text-danger">{addDescriptionError}</span>}
            </div>

            <div className="mb-3">
              <label htmlFor="bannerImage" className="form-label">
                Banner Image *
              </label>
              <Form.Control type="file" onChange={handleFileChange} />
              {addImageError && <span className="text-danger">{addImageError}</span>}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={handleCloseModal}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSubmit}>
            Add Banner
          </button>
        </Modal.Footer>
      </Modal>

      {/* Edit Banner Modal */}
      <Modal show={showEditModal} onHide={handleEditCloseModal} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Edit Banner</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: '100%' }}>
          <form>
            <div className="mb-3">
              <label htmlFor="editBannerTitle" className="form-label">
                Title *
              </label>
              <Form.Control
                type="text"
                id="editBannerTitle"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Enter banner title"
              />
              {editTitleError && <span className="text-danger">{editTitleError}</span>}
            </div>

            <div className="mb-3">
              <label htmlFor="editBannerDescription" className="form-label">
                Description *
              </label>
              <Form.Control
                as="textarea"
                rows={3}
                id="editBannerDescription"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Enter banner description"
              />
              {editDescriptionError && <span className="text-danger">{editDescriptionError}</span>}
            </div>

            <div className="mb-3">
              <label htmlFor="editBannerImage" className="form-label">
                Banner Image *
              </label>
              <Form.Control type="file" onChange={handleFileEditChange} />
              {editImageError && <span className="text-danger">{editImageError}</span>}
              {editImage && typeof editImage === 'string' && (
                <div className="mt-2">
                  <p>Current Image:</p>
                  <img
                    src={`${IMAGE_PATH}${editImage}`}
                    alt="Current banner"
                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                  />
                </div>
              )}
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={handleEditCloseModal}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleEditBanner}>
            Update Banner
          </button>
        </Modal.Footer>
      </Modal>

      {/* Delete Banner Modal */}
      <Modal show={deleteModel} onHide={() => setDeleteModel(false)} style={{ zIndex: '99999', width: '100%' }}>
        <Modal.Header closeButton style={{ width: '100%' }}>
          <Modal.Title style={{ fontSize: '17px' }}>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body style={{ width: '100%' }}>Are you sure you want to delete this Banner?</Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setDeleteModel(false)}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={deleteBanner}>
            Delete Banner
          </button>
        </Modal.Footer>
      </Modal>

      <Modal show={showViewModal} onHide={handleCloseViewModal} style={{ zIndex: '99999', width: '100%' }}>
        {/* <Modal.Header>
          <Modal.Title style={{ fontSize: '17px' }}>View Banner</Modal.Title>
        </Modal.Header> */}
        <Modal.Body>
          {viewData && (
            <div>
              <div className="mb-3">
                <strong>Title:</strong>
                <p>{viewData.title || "N/A"}</p>
              </div>
              <div className="mb-3">
                <strong>Description:</strong>
                <p>{viewData.description || "N/A"}</p>
              </div>
              <div className="mb-3">
                <br />
                <img
                  src={viewData.image ? `${IMAGE_PATH}${viewData.image}` : `${IMAGE_PATH}placeholderVillage.png`}
                  alt="banner"
                  style={{ width: "200px", height: "200px", objectFit: "cover", borderRadius: "8px" }}
                />
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={handleCloseViewModal}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default ManageBanner;