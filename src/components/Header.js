// import React, { useEffect, useState } from "react";
// import { MdMenuOpen, MdOutlineMenu } from "react-icons/md";
// import { FaUser } from "react-icons/fa";
// import { IoLogOutOutline } from "react-icons/io5";
// import { API_URL, APP_LOGO, APP_PREFIX_PATH, IMAGE_PATH } from "../config/AppConfig";
// import  {Link, useNavigate} from 'react-router-dom';
// // import SearcBar from "./SearchBar";
// import '../assets/css/header.scss';
// import axios from "axios";
// const Swal = require('sweetalert2')

// const Header = ({ onToggleSidebar, username }) => {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const [isDropdownOpen, setIsDropdownOpen] = useState(false);
//   const [admin,setAllAdminData] = useState([]);
//   const navigate = useNavigate();

//   const handleToggleSidebar = () => {
//     setIsSidebarOpen(!isSidebarOpen);
//     onToggleSidebar();
//   };
//   const handleProfileClick = () => {
//     setIsDropdownOpen(!isDropdownOpen);
//   };

//   const fetchData = () => {
//     axios
//       .get(`${API_URL}/get_admin_data`)
//       .then((response) => {
//         setAllAdminData(response.data.info[0]);
//       })
//       .catch((error) => {
//         console.error('Error fetching data :', error);
//       });
//   };

//   useEffect(() =>{
//     fetchData()
//   },[])

//   const handleLogout = () => {
//     Swal.fire({
//       text: "Are you sure you want to logout?",
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonText: "Yes, logout",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         sessionStorage.clear();
//         navigate(`${APP_PREFIX_PATH}/`);
//       }
//     });
//   };
//   return (
//     <div className="header">
//       <div className="container-fluid">
//         <div className="row topbar">
//           <div className="col-lg-3">
//             <div className="d-flex justify-content-between align-items-center part1">
//               <Link to="#">
//                 <img src={APP_LOGO} alt="User" className="logo" height={72} width={2}/>
//               </Link>
//               <div className="mc-group">
//                 <div className="mc-header-left">
//                   <button
//                     className="rounded-circle"
//                     onClick={handleToggleSidebar}
//                   >
//                     {isSidebarOpen ? <MdOutlineMenu /> : <MdMenuOpen />}
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//           <div className="col-lg-3">
//           </div>
//           <div className="col-lg-6">
//             <div className="mc-header-user dropdown">
//               <button className="dropdown-toggle" onClick={handleProfileClick}>
//                 <Link to="#">
//                   <img  src={admin.image != null ? `${IMAGE_PATH}${admin.image}` : `${IMAGE_PATH}placeholder.png`} alt="Profile" />
//                 </Link>
//               </button>
//               {isDropdownOpen && (
//                 <div className="dropdown-menu">
//                   <span onClick={(e) => {setIsDropdownOpen(false)}}>
//                   <Link to={`/${APP_PREFIX_PATH}/profile`} className="dropdown-item">
//                   <FaUser  className="me-2"/> Profile
//                   </Link>
//                   </span>
//                   <span  onClick={handleLogout} className="dropdown-item">
//                   <IoLogOutOutline  className="me-2" style={{fontSize:'22px'}}/> Logout
//                   </span>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Header;
import React, { useEffect, useState } from "react";
import { MdMenuOpen, MdOutlineMenu } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { IoLogOutOutline, IoNotificationsOutline } from "react-icons/io5";
import { API_URL, APP_LOGO, APP_PREFIX_PATH, IMAGE_PATH } from "../config/AppConfig";
import { Link, useNavigate } from "react-router-dom";
import "../assets/css/header.scss";
import axios from "axios";
const Swal = require("sweetalert2");

const Header = ({ onToggleSidebar }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [admin, setAdminData] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [notifCount, setNotifCount] = useState(0);

  const navigate = useNavigate();
  const token = sessionStorage.getItem("token");

  // ---------------- Sidebar Toggle ----------------
  const handleToggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
    onToggleSidebar();
  };

  // ---------------- Profile Dropdown ----------------
  const handleProfileClick = () => {
    setIsDropdownOpen(!isDropdownOpen);
    setIsNotifOpen(false);
  };

  // ---------------- Notification Dropdown ----------------
  const handleNotifClick = async () => {
    setIsNotifOpen(!isNotifOpen);
    setIsDropdownOpen(false);
    await fetchNotifications();
    await fetchNotifCount();
  };

  // ---------------- Fetch Admin Info ----------------
  const fetchAdminData = async () => {
    if (!token) return console.error("Token missing!");
    try {
      const res = await axios.get(`${API_URL}/get_admin_data`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.info && res.data.info.length > 0) {
        setAdminData(res.data.info[0]);
      }
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
  };

  // ---------------- Fetch Notifications ----------------
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/get_notification?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) {
        setNotifications(res.data.notification_arr !== "NA" ? res.data.notification_arr : []);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  // ---------------- Fetch Notification Count ----------------
  const fetchNotifCount = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API_URL}/get_notification_count?user_id=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data.success) setNotifCount(res.data.notificationCount || 0);
    } catch (err) {
      console.error("Error fetching notification count:", err);
    }
  };

  // ---------------- Delete Single Notification ----------------
  const deleteSingleNotification = async (id) => {
    if (!token) return;
    Swal.fire({
      text: "Are you sure you want to delete this notification?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
            `${API_URL}/delete_single_notification`,
            { user_id: 1, notification_message_id: id },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (res.data.success) {
            Swal.fire("Deleted!", "Notification deleted.", "success");
            fetchNotifications();
            fetchNotifCount();
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  // ---------------- Delete All Notifications ----------------
  const deleteAllNotifications = () => {
    Swal.fire({
      text: "Are you sure you want to delete all notifications?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete all",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await axios.post(
            `${API_URL}/delete_all_notification`,
            { user_id: 1 },
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (res.data.success) {
            Swal.fire("Deleted!", "All notifications deleted.", "success");
            setNotifications([]);
            setNotifCount(0);
          }
        } catch (err) {
          console.error(err);
        }
      }
    });
  };

  // ---------------- Logout ----------------
  const handleLogout = () => {
    Swal.fire({
      text: "Are you sure you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
    }).then((result) => {
      if (result.isConfirmed) {
        sessionStorage.clear();
        navigate(`${APP_PREFIX_PATH}/`);
      }
    });
  };

  // ---------------- Initial Load ----------------
  useEffect(() => {
    fetchAdminData();
    fetchNotifCount();

    // Poll notification count every 5 seconds
    const interval = setInterval(() => {
      fetchNotifCount();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="header">
      <div className="container-fluid">
        <div className="row topbar">
          {/* Left Section */}
          <div className="col-lg-3">
            <div className="d-flex justify-content-between align-items-center part1">
              <Link to="#">
                <img src={APP_LOGO} alt="Logo" className="logo" height={72} />
              </Link>
              <div className="mc-group">
                <div className="mc-header-left">
                  <button className="rounded-circle" onClick={handleToggleSidebar}>
                    {isSidebarOpen ? <MdOutlineMenu /> : <MdMenuOpen />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Section */}
          <div className="col-lg-3"></div>

          {/* Right Section */}
          <div className="col-lg-6 d-flex justify-content-end align-items-center">
            {/* Notifications */}
            <div className="mc-header-notification me-4" style={{ position: "relative" }}>
              <button className="notif-btn" onClick={handleNotifClick}>
                <IoNotificationsOutline size={24} />
                {notifCount > 0 && <span className="notif-count">{notifCount}</span>}
              </button>

              {isNotifOpen && (
                <div className="notification-menu" style={{
                  position: "absolute",
                  top: "36px",
                  right: "0",
                  width: "300px",
                  maxHeight: "300px",
                  overflowY: "auto",
                  background: "#fff",
                  border: "1px solid #ccc",
                  borderRadius: "5px",
                  zIndex: 9999,
                  boxShadow: "0px 2px 8px rgba(0,0,0,0.15)",
                  display: "block",
                }}>
                  <div className="d-flex justify-content-between align-items-center px-2">
                    <strong>Notifications</strong>
                    {notifications.length > 0 && (
                      <button onClick={deleteAllNotifications} className="btn btn-sm btn-link text-danger p-0">
                        Clear All
                      </button>
                    )}
                  </div>
                  <hr />
                  {notifications.length === 0 ? (
                    <p className="text-center text-muted m-2">No notifications</p>
                  ) : (
                    notifications.map((item) => (
                      <div key={item.notification_message_id} className="notification-item d-flex justify-content-between align-items-center px-2 py-1 gap-2">
                        <span>{item.message}</span>
                        <button onClick={() => deleteSingleNotification(item.notification_message_id)} className="btn btn-sm btn-outline-danger ms-2">x</button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="mc-header-user dropdown">
              <button className="dropdown-toggle" onClick={handleProfileClick}>
                <img
                  src={admin.image ? `${IMAGE_PATH}${admin.image}` : `${IMAGE_PATH}placeholder.png`}
                  alt="Profile"
                />
              </button>
              {isDropdownOpen && (
                <div className="dropdown-menu" style={{ display: "block" }}>
                  <span onClick={() => setIsDropdownOpen(false)}>
                    <Link to={`/${APP_PREFIX_PATH}/profile`} className="dropdown-item">
                      <FaUser className="me-2" /> Profile
                    </Link>
                  </span>
                  <span onClick={handleLogout} className="dropdown-item">
                    <IoLogOutOutline className="me-2" style={{ fontSize: "22px" }} /> Logout
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .notif-btn {
          background: none;
          border: none;
          position: relative;
          cursor: pointer;
        }
        .notif-count {
          position: absolute;
          top: -5px;
          right: -5px;
          background: red;
          color: white;
          font-size: 11px;
          border-radius: 50%;
          padding: 2px 6px;
        }
        .notification-item:hover {
          background: #f5f5f5;
          border-radius: 5px;
        }
      `}</style>
    </div>
  );
};

export default Header;

