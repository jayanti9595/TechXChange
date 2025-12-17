// /* eslint-disable react-hooks/exhaustive-deps */
// import React, { useEffect, useState } from "react";
// import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
// import Breadcrumbs from "../components/Breadcrumbs";
// import axios from "axios";
// import { useNavigate, useParams } from "react-router-dom";
// import { decode as base64_decode } from "base-64";
// import Swal from "sweetalert2";

// const EditProduct = () => {
//   const { product_id } = useParams();
//   const pro_id = base64_decode(product_id);

//   const [categories, setCategoryData] = useState([]);
//   const [selectedCategory, setSelectedCategory] = useState("");

//   const [productName, setProductName] = useState("");
//   const [brand, setBrand] = useState("");
//   const [price, setPrice] = useState("");
//   const [minOrderQty, setMinOrderQty] = useState("");
//   const [availableQty, setAvailableQty] = useState("");
//   const [description, setDescription] = useState("");
//   const [brandData, setBrandData] = useState([]);
//   var token = sessionStorage.getItem("token");
//   const [selectedImages, setSelectedImages] = useState([]);


//   const navigate = useNavigate();

//   const breadcrumbItems = [
//     { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
//     { label: "Edit Product", path: `/${APP_PREFIX_PATH}/edit-product` },
//   ];

//   const user_id = localStorage.getItem("id");

//   // ✅ Fetch product details
//   useEffect(() => {
//     axios
//       .get(
//         `${API_URL}/get_product_details?user_id=${user_id}&product_id=${pro_id}`,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         }
//       )
//       .then((response) => {
//         if (response.data.success) {
//           const prod = response.data.product;
//           setProductName(prod.product_name || "");
//           setBrand(prod.brand_id || ""); // ✅ brand_id store karna
//           setPrice(prod.price || "");
//           setMinOrderQty(prod.quantity || "");
//           setAvailableQty(prod.available_quantity || "");
//           setDescription(prod.description || "");
//           setSelectedCategory(prod.category_id || "");
//         }
//       })
//       .catch((error) => {
//         console.log("Error : ", error);
//       });
//   }, []);

//   // ✅ Fetch categories
//   useEffect(() => {
//     axios
//       .get(API_URL + "/get_category?user_id=1")
//       .then((response) => {
//         if (response.data.success) {
//           setCategoryData(response.data.categories_arr);
//         }
//       })
//       .catch((error) => {
//         console.error("Error fetching category data:", error);
//       });
//   }, []);

//   // ✅ Fetch brands based on selectedCategory
//   useEffect(() => {
//     if (selectedCategory) {
//       axios
//         .get(`${API_URL}/get_brand?user_id=1&category_id=${selectedCategory}`, {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "application/json",
//           },
//         })
//         .then((response) => {
//           if (response.data.success) {
//             setBrandData(response.data.brand_arr);
//           }
//         })
//         .catch((error) => {
//           console.error("Error fetching brand data:", error);
//         });
//     } else {
//       setBrandData([]); // category empty → brand reset
//       setBrand("");
//     }
//   }, [selectedCategory]);


//   const HandleSubmit = async (e) => {
//     e.preventDefault();

//     const formData = new FormData();
//     formData.append("product_id", pro_id);
//     formData.append("product_name", productName);
//     formData.append("brand_id", brand);
//     formData.append("price", price);
//     formData.append("min_order_qty", minOrderQty);
//     formData.append("available_qty", availableQty);
//     formData.append("product_description", description);
//     formData.append("category_id", selectedCategory);

//     selectedImages.forEach((image, index) => {
//       formData.append("images", image); // backend should handle multiple files via `images`
//     });

//     try {
//       const res = await axios.post(`${API_URL}/edit_product`, formData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       if (res.data.success) {
//         Swal.fire({
//           text: "Product Updated Successfully ✅",
//           icon: "success",
//         });
//         navigate(`/${APP_PREFIX_PATH}/manage-products`);
//       } else {
//         Swal.fire({
//           text: res.data.msg || "Failed to update product",
//           icon: "error",
//         });
//       }
//     } catch (error) {
//       console.error("Error while editing product:", error);
//       Swal.fire({
//         text: "Something went wrong while updating",
//         icon: "error",
//       });
//     }
//   };


//   return (
//     <div className="container mt-5">
//       <Breadcrumbs title="Edit Product" items={breadcrumbItems} />
//       <div className="mc-card">
//         <form onSubmit={HandleSubmit}>
//           <div className="row mb-4 mt-2 flex-wrap">
//             {/* Product Name */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Product Name</label>
//               <input
//                 type="text"
//                 value={productName}
//                 className="form-control"
//                 onChange={(e) => setProductName(e.target.value)}
//               />
//             </div>

//             {/* Category */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Category</label>
//               <select
//                 className="form-control"
//                 value={selectedCategory}
//                 onChange={(e) => setSelectedCategory(e.target.value)}
//               >
//                 <option value="">Select Category</option>
//                 {categories.map((cat) => (
//                   <option key={cat.category_id} value={cat.category_id}>
//                     {cat.category_name}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Brand (depends on category) */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Brand</label>
//               <select
//                 className="form-control"
//                 value={brand}
//                 onChange={(e) => setBrand(e.target.value)}
//                 disabled={!selectedCategory} // ✅ disable until category selected
//               >
//                 <option value="">Select Brand</option>
//                 {brandData.map((b) => (
//                   <option key={b.brand_id} value={b.brand_id}>
//                     {b.brand_name}
//                   </option>
//                 ))}
//               </select>
//             </div>

//             {/* Price */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Price (AED)</label>
//               <input
//                 type="number"
//                 value={price}
//                 className="form-control"
//                 onChange={(e) => setPrice(e.target.value)}
//               />
//             </div>

//             {/* Minimum Order Quantity */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Minimum Order Quantity</label>
//               <input
//                 type="number"
//                 value={minOrderQty}
//                 className="form-control"
//                 onChange={(e) => setMinOrderQty(e.target.value)}
//               />
//             </div>

//             {/* Available Quantity */}
//             <div className="mb-3 form-group col-lg-6">
//               <label>Available Quantity</label>
//               <input
//                 type="number"
//                 value={availableQty}
//                 className="form-control"
//                 onChange={(e) => setAvailableQty(e.target.value)}
//               />
//             </div>

//             {/* Description */}
//             <div className="mb-3 col-lg-12">
//               <label>Description</label>
//               <textarea
//                 value={description}
//                 className="form-control"
//                 rows="3"
//                 onChange={(e) => setDescription(e.target.value)}
//               ></textarea>
//             </div>

//             {/* Upload Images */}
//             <div className="mb-3 col-lg-12">
//               <label>Upload Product Images</label>
//               <input
//                 type="file"
//                 className="form-control"
//                 multiple
//                 accept="image/*"
//                 onChange={(e) => setSelectedImages([...e.target.files])}
//               />
//             </div>

//             {selectedImages.length > 0 && (
//               <div className="mb-3 col-lg-12 d-flex flex-wrap gap-2">
//                 {Array.from(selectedImages).map((file, index) => (
//                   <img
//                     key={index}
//                     src={URL.createObjectURL(file)}
//                     alt={`preview-${index}`}
//                     style={{
//                       width: "100px",
//                       height: "100px",
//                       objectFit: "cover",
//                       borderRadius: "6px",
//                       border: "1px solid #ccc",
//                     }}
//                   />
//                 ))}
//               </div>
//             )}



//             <div className="col-lg-12">
//               <button type="submit" className="btn btn-primary">
//                 Save Changes
//               </button>
//             </div>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default EditProduct;
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from "react";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import Breadcrumbs from "../components/Breadcrumbs";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { decode as base64_decode } from "base-64";
import Swal from "sweetalert2";

const EditProduct = () => {
  const { product_id } = useParams();
  const pro_id = base64_decode(product_id);

  const [categories, setCategoryData] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  const [productName, setProductName] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [minOrderQty, setMinOrderQty] = useState("");
  const [availableQty, setAvailableQty] = useState("");
  const [description, setDescription] = useState("");
  const [brandData, setBrandData] = useState([]);
  const [userTypes, setUserTypes] = useState([]); // <-- Added userTypes state

  var token = sessionStorage.getItem("token");
  const [selectedImages, setSelectedImages] = useState([]);

  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
    { label: "Edit Product", path: `/${APP_PREFIX_PATH}/edit-product` },
  ];

  const user_id = localStorage.getItem("id");

  // Fetch product details
  useEffect(() => {
    axios
      .get(
        `${API_URL}/get_product_details?user_id=${user_id}&product_id=${pro_id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      )
      .then((response) => {
        if (response.data.success) {
          const prod = response.data.product;
          setProductName(prod.product_name || "");
          setBrand(prod.brand_id || "");
          setPrice(prod.price || "");
          setMinOrderQty(prod.quantity || "");
          setAvailableQty(prod.available_quantity || "");
          setDescription(prod.description || "");
          setSelectedCategory(prod.category_id || "");
          // Initialize userTypes if returned from API:
          if (prod.user_types) {
            // Assuming prod.user_types is array or comma separated string
            if (Array.isArray(prod.user_types)) {
              setUserTypes(prod.user_types);
            } else if (typeof prod.user_types === "string") {
              // Try to parse JSON or split by comma
              try {
                const parsed = JSON.parse(prod.user_types);
                if (Array.isArray(parsed)) setUserTypes(parsed);
                else setUserTypes(prod.user_types.split(","));
              } catch {
                setUserTypes(prod.user_types.split(","));
              }
            }
          }
        }
      })
      .catch((error) => {
        console.log("Error : ", error);
      });
  }, []);

  // Fetch categories
  useEffect(() => {
    axios
      .get(API_URL + "/get_category?user_id=1")
      .then((response) => {
        if (response.data.success) {
          setCategoryData(response.data.categories_arr);
        }
      })
      .catch((error) => {
        console.error("Error fetching category data:", error);
      });
  }, []);

  // Fetch brands based on selectedCategory
  useEffect(() => {
    if (selectedCategory) {
      axios
        .get(`${API_URL}/get_brand?user_id=1&category_id=${selectedCategory}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          if (response.data.success) {
            setBrandData(response.data.brand_arr);
          }
        })
        .catch((error) => {
          console.error("Error fetching brand data:", error);
        });
    } else {
      setBrandData([]);
      setBrand("");
    }
  }, [selectedCategory]);

  // Handle user types checkbox logic
  const handleUserTypesChange = (e) => {
    const { value, checked } = e.target;
    let updatedUserTypes = [...userTypes];

    if (value === "all") {
      if (checked) {
        updatedUserTypes = ["all"];
      } else {
        updatedUserTypes = [];
      }
    } else {
      if (checked) {
        updatedUserTypes = updatedUserTypes.filter((t) => t !== "all");
        updatedUserTypes.push(value);
      } else {
        updatedUserTypes = updatedUserTypes.filter((t) => t !== value);
      }
    }
    setUserTypes(updatedUserTypes);
  };

  const HandleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("product_id", pro_id);
    formData.append("product_name", productName);
    formData.append("brand_id", brand);
    formData.append("price", price);
    formData.append("min_order_qty", minOrderQty);
    formData.append("available_qty", availableQty);
    formData.append("product_description", description);
    formData.append("category_id", selectedCategory);

    // Append user_types as JSON string
    formData.append("user_types", JSON.stringify(userTypes));

    selectedImages.forEach((image) => {
      formData.append("images", image);
    });

    try {
      const res = await axios.post(`${API_URL}/edit_product_admin`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data.success) {
        Swal.fire({
          text: "Product Updated Successfully ✅",
          icon: "success",
        });
        navigate(`/${APP_PREFIX_PATH}/manage-products`);
      } else {
        Swal.fire({
          text: res.data.msg || "Failed to update product",
          icon: "error",
        });
      }
    } catch (error) {
      console.error("Error while editing product:", error);
      Swal.fire({
        text: "Something went wrong while updating",
        icon: "error",
      });
    }
  };

  return (
    <div className="container mt-5">
      <Breadcrumbs title="Edit Product" items={breadcrumbItems} />
      <div className="mc-card">
        <form onSubmit={HandleSubmit}>
          <div className="row mb-4 mt-2 flex-wrap">
            {/* Product Name */}
            <div className="mb-3 form-group col-lg-6">
              <label>Product Name</label>
              <input
                type="text"
                value={productName}
                className="form-control"
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>

            {/* Category */}
            <div className="mb-3 form-group col-lg-6">
              <label>Category</label>
              <select
                className="form-control"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.category_id} value={cat.category_id}>
                    {cat.category_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Brand (depends on category) */}
            <div className="mb-3 form-group col-lg-6">
              <label>Brand</label>
              <select
                className="form-control"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                disabled={!selectedCategory}
              >
                <option value="">Select Brand</option>
                {brandData.map((b) => (
                  <option key={b.brand_id} value={b.brand_id}>
                    {b.brand_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="mb-3 form-group col-lg-6">
              <label>Price (AED)</label>
              <input
                type="number"
                value={price}
                className="form-control"
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>

            {/* Minimum Order Quantity */}
            <div className="mb-3 form-group col-lg-6">
              <label>Minimum Order Quantity</label>
              <input
                type="number"
                value={minOrderQty}
                className="form-control"
                onChange={(e) => setMinOrderQty(e.target.value)}
              />
            </div>

            {/* Available Quantity */}
            <div className="mb-3 form-group col-lg-6">
              <label>Available Quantity</label>
              <input
                type="number"
                value={availableQty}
                className="form-control"
                onChange={(e) => setAvailableQty(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="mb-3 col-lg-12">
              <label>Description</label>
              <textarea
                value={description}
                className="form-control"
                rows="3"
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            {/* Available For - Checkbox group */}
            <div className="mb-3 col-lg-12">
              <label>Available For</label>
              <div className="row">
                {["All", "Importer", "Exporter", "Retailer"].map((type) => {
                  const lowerType = type.toLowerCase();
                  const isAllSelected = userTypes.includes("all");
                  const isChecked = userTypes.includes(lowerType);

                  const disabled =
                    type === "All"
                      ? userTypes.length > 0 && !isAllSelected
                      : isAllSelected;

                  return (
                    <div className="col-md-3" key={type}>
                      <div className="form-check">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          name="user_types"
                          value={lowerType}
                          checked={isChecked}
                          onChange={handleUserTypesChange}
                          id={`user-type-${type}`}
                          disabled={disabled}
                        />
                        <label
                          className="form-check-label"
                          htmlFor={`user-type-${type}`}
                        >
                          {type}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Upload Images */}
            <div className="mb-3 col-lg-12">
              <label>Upload Product Images</label>
              <input
                type="file"
                className="form-control"
                multiple
                onChange={(e) => setSelectedImages([...e.target.files])}
              />
            </div>

            {/* Submit Button */}
            <div className="col-lg-12">
              <button type="submit" className="btn btn-primary">
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProduct;
