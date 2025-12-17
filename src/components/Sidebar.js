import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { APP_PREFIX_PATH } from "../config/AppConfig";
import { MdDashboard } from "react-icons/md";
import { FaUsers } from "react-icons/fa";
import { BiCategory } from "react-icons/bi";
import { MdContentCopy } from "react-icons/md";
import { MdReviews } from "react-icons/md";
import { MdAttachMoney } from "react-icons/md";
import { BiSolidWatchAlt } from "react-icons/bi";
import Swal from "sweetalert2";
import { IoLogOutOutline } from "react-icons/io5";
import { FaChevronRight } from "react-icons/fa";
import { FaUserTie } from "react-icons/fa";
import { FaStore, FaImage } from "react-icons/fa";
import { BiBarChartAlt2 } from 'react-icons/bi';
import { FaBroadcastTower } from "react-icons/fa";
import { FaTrademark, FaRegistered } from "react-icons/fa";
import { MdWorkspacePremium } from "react-icons/md";
import { RiVipCrownFill } from "react-icons/ri";
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";
import { MdPendingActions } from "react-icons/md";
import { HiOutlineCheckCircle } from "react-icons/hi"; 
import { HiOutlineXCircle } from "react-icons/hi"; 
import { HiArrowNarrowDown } from "react-icons/hi";
import { HiXCircle } from "react-icons/hi";
const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isUsersDropdownOpen, setIsUsersDropdownOpen] = useState(false);
  // Add new states for dropdowns
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] =
    useState(false);
  const [isBrandsDropdownOpen, setIsBrandsDropdownOpen] = useState(false);

  // Toggle functions
  const toggleCategoriesDropdown = () =>
    setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen);
  const toggleBrandsDropdown = () =>
    setIsBrandsDropdownOpen(!isBrandsDropdownOpen);

  // Check active routes
  const isCategoriesRouteActive =
    location.pathname.includes("/categories") ||
    location.pathname.includes("/user-categories");
  const isBrandsRouteActive =
    location.pathname.includes("/manage_brand") ||
    location.pathname.includes("/sub-brands");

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

  const toggleUsersDropdown = () => {
    setIsUsersDropdownOpen(!isUsersDropdownOpen);
  };

  // Check if any users route is active
  const isUsersRouteActive =
    location.pathname.includes("/users") ||
    location.pathname.includes("/exporters") ||
    location.pathname.includes("/traders");

  // Auto-open dropdown when on users-related pages
  useEffect(() => {
    if (isUsersRouteActive) {
      setIsUsersDropdownOpen(true);
    }
  }, [isUsersRouteActive]);

  return (
    <div className="sidebar-container border-right">
      {/* Navigation List */}
      <ul className="navbar">
        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/dashboard`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/dashboard`
              ? "active"
              : ""
              }`}
          >
            <MdDashboard />
            Dashboard
          </Link>
        </li>
        <li className="mc-sidebar-menu-item" style={{ position: "relative" }}>
          <div
            className={`nav-link ${isUsersRouteActive ? "active" : ""}`}
            onClick={toggleUsersDropdown}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              transition: "all 0.3s ease",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                color: "#5e5d72",
              }}
            >
              <FaUsers style={{ marginRight: "10px", fontSize: "16px" }} />
              Manage Users
            </div>
            <div
              style={{
                transition: "transform 0.3s ease",
                transform: isUsersDropdownOpen
                  ? "rotate(90deg)"
                  : "rotate(0deg)",
              }}
            >
              <FaChevronRight style={{ fontSize: "12px" }} />
            </div>
          </div>
          {isUsersDropdownOpen && (
            <div
              style={{
                background: "#f8f9fa",
                borderLeft: "3px solid #f47b1e",
                marginLeft: "10px",
                borderRadius: "0 8px 8px 0",
                overflow: "hidden",
                animation: "slideDown 0.3s ease",
                color: "#5e5d72",
              }}
            >
              <div style={{ padding: "8px 0" }}>
                <Link
                  to={`/${APP_PREFIX_PATH}/users`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/users`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                    color:
                      location.pathname === `/${APP_PREFIX_PATH}/users`
                        ? "#f47b1e"
                        : "#6c757d",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    borderLeft:
                      location.pathname === `/${APP_PREFIX_PATH}/users`
                        ? "3px solid #f47b1e"
                        : "3px solid transparent",
                    background:
                      location.pathname === `/${APP_PREFIX_PATH}/users`
                        ? "rgba(0, 123, 255, 0.1)"
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/users`) {
                      e.target.style.background = "rgba(0, 123, 255, 0.05)";
                      e.target.style.color = "#f47b1e";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/users`) {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#6c757d";
                    }
                  }}
                >
                  <FaUsers style={{ marginRight: "10px", fontSize: "14px" }} />
                  All Users List
                </Link>
                <Link
                  to={`/${APP_PREFIX_PATH}/exporters`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/exporters`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                    color:
                      location.pathname === `/${APP_PREFIX_PATH}/exporters`
                        ? "#f47b1e"
                        : "#6c757d",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    borderLeft:
                      location.pathname === `/${APP_PREFIX_PATH}/exporters`
                        ? "3px solid #f47b1e"
                        : "3px solid transparent",
                    background:
                      location.pathname === `/${APP_PREFIX_PATH}/exporters`
                        ? "rgba(0, 123, 255, 0.1)"
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/exporters`) {
                      e.target.style.background = "rgba(0, 123, 255, 0.05)";
                      e.target.style.color = "#f47b1e";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/exporters`) {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#6c757d";
                    }
                  }}
                >
                  <FaUserTie
                    style={{ marginRight: "10px", fontSize: "14px" }}
                  />
                  Importers List
                </Link>
                <Link
                  to={`/${APP_PREFIX_PATH}/traders`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/traders`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                    color:
                      location.pathname === `/${APP_PREFIX_PATH}/traders`
                        ? "#f47b1e"
                        : "#6c757d",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    borderLeft:
                      location.pathname === `/${APP_PREFIX_PATH}/traders`
                        ? "3px solid #f47b1e"
                        : "3px solid transparent",
                    background:
                      location.pathname === `/${APP_PREFIX_PATH}/traders`
                        ? "rgba(0, 123, 255, 0.1)"
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/traders`) {
                      e.target.style.background = "rgba(0, 123, 255, 0.05)";
                      e.target.style.color = "#f47b1e";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/traders`) {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#6c757d";
                    }
                  }}
                >
                  <FaStore style={{ marginRight: "10px", fontSize: "14px" }} />
                  Traders List
                </Link>
                <Link
                  to={`/${APP_PREFIX_PATH}/retailers`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/retailers`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                    color:
                      location.pathname === `/${APP_PREFIX_PATH}/retailers`
                        ? "#f47b1e"
                        : "#6c757d",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    borderLeft:
                      location.pathname === `/${APP_PREFIX_PATH}/retailers`
                        ? "3px solid #f47b1e"
                        : "3px solid transparent",
                    background:
                      location.pathname === `/${APP_PREFIX_PATH}/retailers`
                        ? "rgba(0, 123, 255, 0.1)"
                        : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/retailers`) {
                      e.target.style.background = "rgba(0, 123, 255, 0.05)";
                      e.target.style.color = "#f47b1e";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (location.pathname !== `/${APP_PREFIX_PATH}/retailers`) {
                      e.target.style.background = "transparent";
                      e.target.style.color = "#6c757d";
                    }
                  }}
                >
                  <FaStore style={{ marginRight: "10px", fontSize: "14px" }} />
                  Retailers List
                </Link>
              </div>
            </div>
          )}
        </li>

        {/* <li className="mc-sidebar-menu-item">
                    <Link
                        to={`/${APP_PREFIX_PATH}/categories`}
                        className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/categories` ? 'active' : ''}`}
                    >
                        <BiCategory />
                        Manage Categories
                    </Link>
                </li>

                 <li className="mc-sidebar-menu-item">
                    <Link
                        to={`/${APP_PREFIX_PATH}/manage_brand`}
                        className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage_brand` ? 'active' : ''}`}
                    >
                        <BiCategory />
                        Manage Brands
                    </Link>
                </li> */}
        {/* Manage Categories Dropdown */}

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-pending-user`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-pending-user`
              ? "active"
              : ""
              }`}
          >
            <MdPendingActions />
            Pending Users List
          </Link>
        </li>
        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-approved-user`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-approved-user`
              ? "active"
              : ""
              }`}
          >
            <HiOutlineCheckCircle />
            Approved Users List
          </Link>
        </li>
        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-rejected-user`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-rejected-user`
                ? "active"
                : ""
              }`}
          >
            <HiOutlineXCircle />
            Rejected Users List
          </Link>
        </li>
        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-suspend-user`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-suspend-user`
                ? "active"
                : ""
              }`}
          >
            <HiArrowNarrowDown />
            Suspend Users List
          </Link>
        </li>
        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-terminate-user`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-terminate-user`
                ? "active"
                : ""
              }`}
          >
            <HiXCircle />
            Terminate Users List
          </Link>
        </li>
        <li className="mc-sidebar-menu-item" style={{ position: "relative" }}>
          <div
            className={`nav-link ${isCategoriesRouteActive ? "active" : ""}`}
            onClick={toggleCategoriesDropdown}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              color: "#5e5d72",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <BiCategory style={{ marginRight: "10px", fontSize: "16px" }} />
              Manage Categories
            </div>
            <div
              style={{
                transition: "transform 0.3s ease",
                transform: isCategoriesDropdownOpen
                  ? "rotate(90deg)"
                  : "rotate(0deg)",
              }}
            >
              <FaChevronRight style={{ fontSize: "12px" }} />
            </div>
          </div>
          {isCategoriesDropdownOpen && (
            <div
              style={{
                background: "#f8f9fa",
                borderLeft: "3px solid #f47b1e",
                marginLeft: "10px",
                borderRadius: "0 8px 8px 0",
              }}
            >
              <div style={{ padding: "8px 0" }}>
                <Link
                  to={`/${APP_PREFIX_PATH}/categories`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/categories`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                  }}
                >
                  <BiCategory style={{ marginRight: "10px" }} />
                  Category List
                </Link>
                <Link
                  to={`/${APP_PREFIX_PATH}/user-categories`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/user-categories`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                  }}
                >
                  <FaUsers style={{ marginRight: "10px" }} />
                  User Categories
                </Link>
              </div>
            </div>
          )}
        </li>

        {/* Manage Brands Dropdown */}
        <li className="mc-sidebar-menu-item" style={{ position: "relative" }}>
          <div
            className={`nav-link ${isBrandsRouteActive ? "active" : ""}`}
            onClick={toggleBrandsDropdown}
            style={{
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 20px",
              color: "#5e5d72",
            }}
          >
            <div style={{ display: "flex", alignItems: "center" }}>
              <FaRegistered style={{ marginRight: "10px", fontSize: "16px" }} />
              Manage Brands
            </div>
            <div
              style={{
                transition: "transform 0.3s ease",
                transform: isBrandsDropdownOpen
                  ? "rotate(90deg)"
                  : "rotate(0deg)",
              }}
            >
              <FaChevronRight style={{ fontSize: "12px" }} />
            </div>
          </div>
          {isBrandsDropdownOpen && (
            <div
              style={{
                background: "#f8f9fa",
                borderLeft: "3px solid #f47b1e",
                marginLeft: "10px",
                borderRadius: "0 8px 8px 0",
              }}
            >
              <div style={{ padding: "8px 0" }}>
                <Link
                  to={`/${APP_PREFIX_PATH}/manage_brand`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage_brand`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                  }}
                >
                  <BiCategory style={{ marginRight: "10px" }} />
                  Brand List
                </Link>
                <Link
                  to={`/${APP_PREFIX_PATH}/sub-brands`}
                  className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/sub-brands`
                    ? "active"
                    : ""
                    }`}
                  style={{
                    padding: "10px 20px 10px 40px",
                    display: "flex",
                    alignItems: "center",
                    fontSize: "14px",
                  }}
                >
                  <MdContentCopy style={{ marginRight: "10px" }} />
                  User Brands
                </Link>
              </div>
            </div>
          )}
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-products`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-products`
              ? "active"
              : ""
              }`}
          >
            <HiOutlineClipboardDocumentList />
            Manage Products
          </Link>
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-subscription`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-subscription`
              ? "active"
              : ""
              }`}
          >
            <RiVipCrownFill />
            Manage Plans
          </Link>
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-user-subscription`}
            className={`nav-link ${location.pathname ===
              `/${APP_PREFIX_PATH}/manage-user-subscription`
              ? "active"
              : ""
              }`}
          >
            <MdWorkspacePremium />
            Manage User Plans
          </Link>
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-content`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-content`
              ? "active"
              : ""
              }`}
          >
            <BiSolidWatchAlt />
            Manage Content
          </Link>
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-banner`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-banner`
              ? "active"
              : ""
              }`}
          >
            <FaImage />
            Manage Banner
          </Link>
        </li>

        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/manage-contact`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/manage-contact`
              ? "active"
              : ""
              }`}
          >
            <MdReviews />
            Manage Contact us
          </Link>
        </li>

        {/* <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/product-analytics`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/product-analytics`
              ? "active"
              : ""
              }`}
          >
            <BiBarChartAlt2 />
            Manage Product Analytics
          </Link>
        </li> */}


        <li className="mc-sidebar-menu-item">
          <Link
            to={`/${APP_PREFIX_PATH}/broadcast`}
            className={`nav-link ${location.pathname === `/${APP_PREFIX_PATH}/broadcast`
              ? "active"
              : ""
              }`}
          >
            <FaBroadcastTower />
            Manage Broadcast
          </Link>
        </li>

        <li className="mc-sidebar-menu-item " style={{ color: "red" }}>
          <Link onClick={handleLogout}>
            <IoLogOutOutline />
            Logout
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default Sidebar;
