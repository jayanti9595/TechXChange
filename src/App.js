/* eslint-disable eqeqeq */
import { useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import "./assets/css/App.scss";
import { APP_PREFIX_PATH } from "./config/AppConfig";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import UsersList from "./pages/UsersList";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Profile from "./pages/Profile";
import ManageBroadcast from "./pages/ManageBroadcast";
import ViewOrder from "./pages/ViewOrder";
import ViewUser from "./pages/ViewUser";
import ManageBanner from "./pages/ManageBanner";
import ManageContact from "./pages/ManageContact";
import ManageContent from "./pages/ManageContent";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import ViewProduct from "./pages/ViewProduct";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ManageSubscription from "./pages/ManageSubscription";
import ManageTeacherAttendance from "./pages/ManageAttendance";
import "./index.css";
import ManageCategories from "./pages/ManageCategories";
import ManageProducts from "./pages/ManageProducts";
import ManageExporters from "./pages/ManageExporters";
import ManageTraders from "./pages/ManageTraders";
import ManageRetailers from "./pages/ManageRetailers";
import ManageBrand from "./pages/ManageBrand";
import AddPlan from "./pages/AddPlan";
import EditPlan from "./pages/EditPlan";
import ManageUserCategories from "./pages/ManageUserCategory";
import ManageUserBrand from "./pages/ManageUserBrand";
import ManageUserSubscription from "./pages/ManageUserSubscription";
import ProductAnalyticsReport from "./pages/ProductAnalyticsReport";
import ChangePassword from "./pages/ChangePassword";
import ManagePendingUsers from "./pages/ManagePendingUser";
import ManageApprovedUsers from "./pages/ManageApprovedUser";
import ManageRejectedUsers from "./pages/ManageRejectedUsers";
import ManagesuspendUsers from "./pages/ManageSuspend";
import ManageTerminateUsers from "./pages/ManageTerminate";
function App() {
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  const location = useLocation(); // Get current route location

  // Check if the current path is the login path
  const isLoginPage =
    location.pathname == `/${APP_PREFIX_PATH}` ||
    location.pathname == `/${APP_PREFIX_PATH}/` ||
    location.pathname == `/${APP_PREFIX_PATH}/forgot-password` ||
    location.pathname == `/${APP_PREFIX_PATH}/reset-password` ||
    location.pathname == `/${APP_PREFIX_PATH}/forgot-password/` ||
    location.pathname == `/${APP_PREFIX_PATH}/reset-password/`;

  // Toggle sidebar visibility
  const toggleSidebar = () => {
    setIsSidebarVisible(!isSidebarVisible);
  };
  console.log(
    "isLoginPage : ",
    isLoginPage,
    "location.pathname : ",
    location.pathname,
    "APP_PREFIX_PATH : ",
    APP_PREFIX_PATH
  );

  return (
    <>
      {/* Render Header only if not on the login page */}
      {!isLoginPage && (
        <Header onToggleSidebar={toggleSidebar} username="John Doe" />
      )}
      <div className="main" style={{ marginTop: isLoginPage ? "0" : "110px" }}>
        {/* Render Sidebar only if not on the login page and it is visible */}
        {!isLoginPage ? (
          <>
            {" "}
            {!isLoginPage && isSidebarVisible && (
              <div className="sidebarWrapper">
                <div className="sidebar">
                  <Sidebar />
                </div>
              </div>
            )}
          </>
        ) : (
          <></>
        )}

        {/* Main Content: full width if on the login page, otherwise adjust */}
        <div
          className={
            isSidebarVisible && !isLoginPage
              ? "main-content"
              : "main-content w-100 ms-0"
          }
        >
          <div className="content">
            <Routes>
              {/* Define Routes */}
              <Route path={`${APP_PREFIX_PATH}/`} element={<Login />} />
              <Route
                path={`${APP_PREFIX_PATH}/forgot-password`}
                element={<ForgotPassword />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/reset-password`}
                element={<ResetPassword />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/dashboard`}
                element={<Dashboard />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/teacher_attendance`}
                element={<ManageTeacherAttendance />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/users`}
                element={<UsersList />}
              />
               <Route
                path={`${APP_PREFIX_PATH}/manage-pending-user`}
                element={<ManagePendingUsers />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-terminate-user`}
                element={<ManageTerminateUsers />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-suspend-user`}
                element={<ManagesuspendUsers />}
              />
               <Route
                path={`${APP_PREFIX_PATH}/manage-rejected-user`}
                element={<ManageRejectedUsers />}
              />
               <Route
                path={`${APP_PREFIX_PATH}/manage-approved-user`}
                element={<ManageApprovedUsers />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/exporters`}
                element={<ManageExporters />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/traders`}
                element={<ManageTraders />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/retailers`}
                element={<ManageRetailers />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/categories`}
                element={<ManageCategories />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/user-categories`}
                element={<ManageUserCategories />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage_brand`}
                element={<ManageBrand />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/sub-brands`}
                element={<ManageUserBrand />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/broadcast`}
                element={<ManageBroadcast />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/profile`}
                element={<Profile />}
              />

              <Route
                path={`${APP_PREFIX_PATH}/view-order/:order_id`}
                element={<ViewOrder />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/view-user/:user_id`}
                element={<ViewUser />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-banner`}
                element={<ManageBanner />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-contact`}
                element={<ManageContact />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-content`}
                element={<ManageContent />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-subscription`}
                element={<ManageSubscription />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/manage-user-subscription`}
                element={<ManageUserSubscription />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/add-subscription`}
                element={<AddPlan />}
              />

              <Route
                path={`${APP_PREFIX_PATH}/edit-subscription/:subscription_id`}
                element={<EditPlan />}
              />

              <Route
                path={`${APP_PREFIX_PATH}/change-password/:user_id`}
                element={<ChangePassword />}
              />


              <Route
                path={`${APP_PREFIX_PATH}/add-product`}
                element={<AddProduct />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/product-analytics`}
                element={<ProductAnalyticsReport />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/edit-product/:product_id`}
                element={<EditProduct />}
              />
              <Route
                path={`${APP_PREFIX_PATH}/view-product/:product_id`}
                element={<ViewProduct />}
              />

              <Route
                path={`${APP_PREFIX_PATH}/manage-products`}
                element={<ManageProducts />}
              />

            </Routes>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
