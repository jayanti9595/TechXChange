/* eslint-disable jsx-a11y/img-redundant-alt */
import React, { useEffect, useState } from "react";
import "../assets/css/users.scss";
import { API_URL, APP_PREFIX_PATH, IMAGE_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import Swal from 'sweetalert2';
import './rating.css'
import "./popup.css";
import { Modal } from "react-bootstrap";

const ViewProduct = () => {
  const [product_detail, setProductData] = useState({});
  const [enlargedImage, setEnlargedImage] = useState(null);
  const [showImagePopup, setShowImagePopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const { product_id } = useParams();
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Manage Products", path: `/${APP_PREFIX_PATH}/manage-products` },
    { label: "View Product", path: `/${APP_PREFIX_PATH}/view-product/${product_id}` },
  ];

  var token = sessionStorage.getItem('token');

  var fetchProductDetailData = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/get_product_details?product_id=${product_id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.key === 'authenticateFailed') {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + '/');
        return;
      }

      if (response.data.success) {
        setProductData(response.data.product);
      } else {
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: response.data.msg || 'Failed to fetch product details',
          confirmButtonText: 'OK'
        });
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: 'Failed to fetch product details. Please try again.',
        confirmButtonText: 'OK'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetailData();
  }, []);

  const handleImageClick = (imageUrl) => {
    setEnlargedImage(imageUrl);
    setShowImagePopup(true);
  };

  const handleCloseImage = () => {
    setEnlargedImage(null);
    setShowImagePopup(false);
  };


  if (loading) {
    return (
      <div className="container mt-5">
        <Breadcrumbs title="View Product" items={breadcrumbItems} />
        <div className="mc-card">
          <div className="text-center p-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Loading product details...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleDeleteImage = async (product_image_id) => {
    const confirmed = await Swal.fire({
      title: 'Are you sure?',
      text: "Do you really want to delete this image?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
    });

    if (confirmed.isConfirmed) {
      try {
        const response = await axios.post(`${API_URL}/delete_product_image`, {
          product_image_id
        }, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.data.success) {
          Swal.fire({
            title: 'Deleted!',
            text: 'Image has been deleted.',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false,
          });

          // 🔁 Refresh product data after deletion
          fetchProductDetailData();
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Failed!',
            text: response.data.msg || 'Could not delete image.'
          });
        }
      } catch (err) {
        console.error("Delete error:", err);
        Swal.fire({
          icon: 'error',
          title: 'Error!',
          text: 'Something went wrong while deleting.'
        });
      }
    }
  };


  return (
    <>
      {/* <div className="container mt-5">
        <Breadcrumbs title="View Product" items={breadcrumbItems} />
        <div className="mc-card">
          <div className="row mt-4 mb-4">
            <div className="col-lg-12">

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">User Name:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.username || "NA"}</p>
                </div>
              </div>
              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">User Mobile:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.mobile || "NA"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Product Name:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.product_name || "NA"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Product Category:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.category_name || "NA"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Product Brand:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.brand_name || "NA"}</p>
                </div>
              </div>
              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Minimum Order Quantity  :</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.quantity || 0}</p>
                </div>
              </div>
              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Available Quantity :</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.available_quantity || 0}</p>
                </div>
              </div>
              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Specification:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.Specification || "NA"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Description:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.description || "NA"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Price:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">₹ {product_detail.price || "0"}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-lg-4">
                  <h6 className="mb-2">Create Date & Time:</h6>
                </div>
                <div className="col-lg-8">
                  <p className="mb-2">{product_detail.createtime || "NA"}</p>
                </div>
              </div>


              {/* {(product_detail?.images && product_detail.images.length > 0) ? (
                <div className="row address" style={{ marginTop: "20px" }}>
                  <div className="col-lg-4">
                    <h6 className="mb-2">Product Images:</h6>
                  </div>
                  <div className="col-lg-8">
                    <div
                      style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}
                    >
                      {product_detail.images.map((imageObj, index) => {
                        const imageName = imageObj.image || "placeholder.png";
                        const imageUrl = `${IMAGE_PATH}${imageName}`;
                        return (
                          <div
                            key={imageObj.product_image_id || index}
                            style={{
                              position: "relative",
                              display: "inline-block",
                            }}
                          >
                            <img
                              src={imageUrl}
                              alt={`Product Image ${index + 1}`}
                              style={{
                                width: "100px",
                                height: "100px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                cursor: "pointer",
                                border: "1px solid #ddd"
                              }}
                              onClick={() => handleImageClick(imageUrl)}
                              onError={(e) => {
                                e.target.src = `${IMAGE_PATH}placeholder.png`;
                              }}
                            />
                           
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="row address" style={{ marginTop: "20px" }}>
                  <div className="col-lg-4">
                    <h6 className="mb-2">Product Images:</h6>
                  </div>
                  <div className="col-lg-8">
                    <p className="text-muted">No images available</p>
                  </div>
                </div>
              )} */}

      {/* {(product_detail?.images && product_detail.images.length > 0) ? (
                <div className="row address" style={{ marginTop: "20px" }}>
                  <div className="col-lg-4">
                    <h6 className="mb-2">Product Images:</h6>
                  </div>
                  <div className="col-lg-8">
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
                      {product_detail.images.map((imageObj, index) => {
                        const imageName = imageObj.image || "placeholder.png";
                        const imageUrl = `${IMAGE_PATH}${imageName}`;

                        return (
                          <div
                            key={imageObj.product_image_id || index}
                            style={{
                              position: "relative",
                              display: "inline-block",
                            }}
                          >
                            {/* ❌ DELETE BUTTON */}
      {/* <span
                              onClick={() => handleDeleteImage(imageObj.product_image_id)}
                              style={{
                                position: "absolute",
                                top: "-8px",
                                right: "-8px",
                                background: "#ff4d4f",
                                color: "white",
                                borderRadius: "50%",
                                width: "20px",
                                height: "20px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "14px",
                                cursor: "pointer",
                                zIndex: 2
                              }}
                              title="Delete Image"
                            >
                              ×
                            </span> */}

      {/* <img
                              src={imageUrl}
                              alt={`Product Image ${index + 1}`}
                              style={{
                                width: "100px",
                                height: "100px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                cursor: "pointer",
                                border: "1px solid #ddd"
                              }}
                              onClick={() => handleImageClick(imageUrl)}
                              onError={(e) => {
                                e.target.src = `${IMAGE_PATH}placeholder.png`;
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="row address" style={{ marginTop: "20px" }}>
                  <div className="col-lg-4">
                    <h6 className="mb-2">Product Images:</h6>
                  </div>
                  <div className="col-lg-8">
                    <p className="text-muted">No images available</p>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
        {showImagePopup && (
          <div
            className="enlarged-image-overlay"
            onClick={handleCloseImage}
            role="button"
            tabIndex={0}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              cursor: 'pointer'
            }}
          >
            <span
              className="close-button"
              onClick={handleCloseImage}
              role="button"
              tabIndex={0}
              style={{
                position: 'absolute',
                top: '20px',
                right: '30px',
                color: 'white',
                fontSize: '30px',
                cursor: 'pointer',
                zIndex: 10000
              }}
            >
              &times;
            </span>
            <img
              src={enlargedImage}
              alt="Enlarged Image"
              className="enlarged-image"
              style={{
                maxWidth: "80%",
                maxHeight: "80%",
                objectFit: "contain",
                borderRadius: "8px"
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>  */}

      <div className="container mt-5">
        <Breadcrumbs title="View Product" items={breadcrumbItems} />
        <div className="mc-card">
          <div className="row mt-4 mb-4">
            <div className="col-lg-12">
              <h4 className="mb-4">View Product Details</h4>

              <div className="table-responsive">
                <table className="table table-bordered">
                  <tbody>
                    <tr>
                      <th>User Name</th>
                      <td>{product_detail.username || "NA"}</td>
                      <th>User Mobile</th>
                      <td style={{ color: "#FF0000" }}>{product_detail.mobile || "NA"}</td>
                    </tr>
                     <tr>
                      <th>User Email</th>
                      <td style={{ color: "#1a73e8" }}>{product_detail.email || "NA"}</td>
                      <th>User Business Type</th>
                      <td >{product_detail.user_type_label || "NA"}</td>
                    </tr>
                    <tr>
                      <th>Product Name</th>
                      <td>{product_detail.product_name || "NA"}</td>
                      <th>Category</th>
                      <td>{product_detail.category_name || "NA"}</td>
                    </tr>
                    <tr>
                      <th>Brand</th>
                      <td>{product_detail.brand_name || "NA"}</td>
                      <th>Min Order Quantity</th>
                      <td>{product_detail.quantity || 0}</td>
                    </tr>
                    <tr>
                      <th>Available Quantity</th>
                      <td>{product_detail.available_quantity || 0}</td>
                      <th>Price</th>
                      <td> {product_detail.price || "0"} AED</td>
                    </tr>
                    <tr>
                      <th>Specification</th>
                      <td colSpan={3}>{product_detail.Specification || "NA"}</td>
                    </tr>
                    <tr>
                      <th>Description</th>
                      <td colSpan={3}>{product_detail.description || "NA"}</td>
                    </tr>
                    <tr>
                      <th>Create Date & Time</th>
                      <td colSpan={3}>{product_detail.createtime || "NA"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Product Images */}
              <div className="mt-4">
                <h6 className="mb-3">Product Images:</h6>
                {product_detail?.images && product_detail.images.length > 0 ? (
                  <div className="image-gallery">
                    {product_detail.images.map((imageObj, index) => {
                      const imageName = imageObj.image || "placeholder.png";
                      const imageUrl = `${IMAGE_PATH}${imageName}`;
                      return (
                        <div key={imageObj.product_image_id || index} className="image-wrapper">
                          <span
                            className="delete-btn"
                            onClick={() => handleDeleteImage(imageObj.product_image_id)}
                            title="Delete Image"
                          >
                            ×
                          </span>
                          <img
                            src={imageUrl}
                            alt={`Product Image ${index + 1}`}
                            onClick={() => handleImageClick(imageUrl)}
                            onError={(e) => { e.target.src = `${IMAGE_PATH}placeholder.png`; }}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-muted">No images available</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Enlarged Image Popup */}
        {showImagePopup && (
          <div
            className="enlarged-image-overlay"
            onClick={handleCloseImage}
            role="button"
            tabIndex={0}
          >
            <span
              className="close-button"
              onClick={handleCloseImage}
              role="button"
              tabIndex={0}
            >
              &times;
            </span>
            <img
              src={enlargedImage}
              alt="Enlarged"
              className="enlarged-image"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>

    </>
  );
};

export default ViewProduct;
