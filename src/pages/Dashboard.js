import React, { useEffect, useState } from "react";
import Card from "../components/Card";
import { useNavigate } from "react-router-dom";
import { API_URL, APP_PREFIX_PATH } from "../config/AppConfig";
import "../assets/css/dashboard.scss";
import { IoIosTrendingUp ,} from "react-icons/io";
import { MdShoppingCart } from "react-icons/md";
import { IoMdTrendingDown } from "react-icons/io";
import { PiUserCircle } from "react-icons/pi";
import { FaDollarSign } from "react-icons/fa";
import Breadcrumbs from "../components/Breadcrumbs";
import axios from "axios";


const Dashboard = () => {
  const navigate = useNavigate(); 
  const [userCounts, setUserCounts] = useState({
    total_users: 0,
    total_exporters: 0,
    total_traders: 0
  });
  const [loading, setLoading] = useState(true);
  
  var token = sessionStorage.getItem('token');

  const handleCardClick = (path) => {
    navigate(path); 
  };

  const breadcrumbItems = [
    { label: "Home", path:`/${APP_PREFIX_PATH}/dashboard`},
    { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
  ]; 

  function fetchUserCounts(){
    axios.get(API_URL + "/get_user_counts", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }).then((response) => {
      if(response.data.key === 'authenticateFailed') {
        sessionStorage.clear();
        navigate(APP_PREFIX_PATH + '/');
      }
      else if(response.data.success) {
        setUserCounts({
          total_users: response.data.total_users,
          total_exporters: response.data.total_exporters,
          total_traders: response.data.total_traders,
          total_retailers: response.data.total_retailers
        });
      } else {
        console.log("Error fetching user counts:", response.data.msg);
      }
    }).catch((error) => {
      console.log("error : ",error);
    })
  }


  useEffect(() => {
    fetchUserCounts();
    setLoading(false);
  },[])

  if (loading) {
    return (
      <div className="container mt-5">
        <Breadcrumbs title="Dashboard" items={breadcrumbItems} />
        <div className="text-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="mt-3">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-5">
      <Breadcrumbs title="Dashboard" items={breadcrumbItems} />
      
      {/* Header Section */}
     

      <div className="row">
        {/* Total Users Card */}
        <div className="col-12 col-md-6 col-lg-4 mb-4">
          <Card
            title="Total Users"
            value={userCounts.total_users}
            onClick={() => handleCardClick(`/${APP_PREFIX_PATH}/users`)}
            icon={<IoIosTrendingUp/>}
            topicon={<PiUserCircle/>}
            backgroundColor="linear-gradient(270deg, #4eda89, #1a9f53)" 
            backIconColor="linear-gradient(270deg, #27bf68, #1a9f53)"
          />
        </div>

        {/* Total Exporters Card */}
        <div className="col-12 col-md-6 col-lg-4 mb-4">
          <Card
            title="Total Importers"
            value={userCounts.total_exporters}
            onClick={() => handleCardClick(`/${APP_PREFIX_PATH}/exporters`)}
            icon={<IoMdTrendingDown color="#2b77e5"/>}
            topicon={<MdShoppingCart color="#96cefa" />}
            backgroundColor="linear-gradient(270deg, #64b3f6, #2b77e5)"
            backIconColor="linear-gradient(#4094f1, #2b77e5)"
          />
        </div>

        {/* Total Traders Card */}
        <div className="col-12 col-md-6 col-lg-4 mb-4">
          <Card
            title="Total Traders"
            value={userCounts.total_traders}
            onClick={() => handleCardClick(`/${APP_PREFIX_PATH}/traders`)}
            icon={<IoMdTrendingDown color="#e1940e"/>}
            topicon={<FaDollarSign color="#f6e053" />}
            backgroundColor="linear-gradient(270deg, #f4d02b, #e1940e)"
            backIconColor="linear-gradient(#edb213, #e1940e)"
          />
        </div>

        <div className="col-12 col-md-6 col-lg-4 mb-4">
          <Card
            title="Total Retailers"
            value={userCounts.total_retailers || 0}
            onClick={() => handleCardClick(`/${APP_PREFIX_PATH}/retailers`)}
            icon={<IoMdTrendingDown color="#e1940e"/>}
            topicon={<FaDollarSign color="#f6e053" />}
            backgroundColor="linear-gradient(270deg, #f4d02b, #e1940e)"
            backIconColor="linear-gradient(#edb213, #e1940e)"
          />
        </div>

        {/* Total Classes Card */}
       
      </div>
    </div>
  );
};

export default Dashboard;
