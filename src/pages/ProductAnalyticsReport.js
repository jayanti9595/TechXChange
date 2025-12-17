import React, { useEffect, useState } from 'react';
import {
    Card,
    Grid,
    Typography,
    useTheme
} from '@mui/material';
import { gridSpacing } from './config.js';
import Chart from 'react-apexcharts';
import axios from 'axios';
import Authentication from '../pages/auth/authentication';
import { API_URL, APP_PREFIX_PATH } from '../config/AppConfig';
import Breadcrumbs from "../components/Breadcrumbs";
const UserAnaReport = () => {
    const [monthlyDetails, setMonthlyDetails] = useState([]);
    const [yearlyDetails, setYearlyDetails] = useState([]);

    const fetchManageUserDetails = async () => {
        try {
            const response = await axios.get(`${API_URL}/get_product_analytical_report?action=get_product_analytical_report`);

            const monDetail = response.data.data.month_report_arr;
            const yearDetail = response.data.data.year_report_arr;

            const monthly = monDetail.map(obj => obj['month_user_arr']);
            const yearly = yearDetail.map(obj => obj['year_user_arr']);

            setMonthlyDetails(monthly);
            setYearlyDetails(yearly);
        } catch (error) {
            console.error('Error fetching analytical data:', error);
        }
    };

    useEffect(() => {
        fetchManageUserDetails();
    }, []);

    const seriesMonthly = [
        {
            name: 'Total Products',
            data: monthlyDetails
        }
    ];

    const seriesYearly = [
        {
            name: 'Total Products',
            data: yearlyDetails
        }
    ];

    const breadcrumbItems = [
        { label: "Dashboard", path: `/${APP_PREFIX_PATH}/dashboard` },
        { label: "Product Analytical Report" },
    ];


    const commonChartOptions = {
        chart: {
            type: 'bar',
            toolbar: { show: false },
            zoom: { enabled: false }
        },
        plotOptions: {
            bar: {
                columnWidth: '45%',
                distributed: true,
                borderRadius: 6
            }
        },
        dataLabels: { enabled: false },
        yaxis: {
            title: {
                text: 'Products'
            }
        },
        fill: {
            colors: ['#f47b1e']
        },
        legend: { show: false },
        colors: ['#f47b1e']
    };

    const monthlyOptions = {
        ...commonChartOptions,
        xaxis: {
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        }
    };

    const yearlyOptions = {
        ...commonChartOptions,
        xaxis: {
            categories: ['2025', '2026', '2027', '2028', '2029', '2030']
        }
    };

    return (
        <>
            <div className="container mt-5">  <Breadcrumbs title="Product Analytical Report" items={breadcrumbItems} /></div>
            <Authentication />



            <Grid container spacing={gridSpacing} justifyContent="center" sx={{ padding: 3 }}>
                {/* Monthly Report */}
                <Grid item xs={12} md={10}>
                    <Card sx={{ padding: 3, boxShadow: 3, borderRadius: 2 }}>
                        <Typography
                            variant="h5"
                            sx={{
                                mb: 2,
                                fontWeight: 600,
                                textAlign: 'center',
                                color: '#333'
                            }}
                        >
                            Monthly Product Report - 2025
                        </Typography>
                        <Chart options={monthlyOptions} series={seriesMonthly} type="bar" height={350} />
                    </Card>
                </Grid>

                {/* Spacer */}
                <Grid item xs={12} sx={{ height: 30 }} />

                {/* Yearly Report */}
                <Grid item xs={12} md={10}>
                    <Card sx={{ padding: 3, boxShadow: 3, borderRadius: 2 }}>
                        <Typography
                            variant="h5"
                            sx={{
                                mb: 2,
                                fontWeight: 600,
                                textAlign: 'center',
                                color: '#333'
                            }}
                        >
                            Yearly Product Report (2025 - 2030)
                        </Typography>
                        <Chart options={yearlyOptions} series={seriesYearly} type="bar" height={350} />
                    </Card>
                </Grid>
            </Grid>
        </>
    );
};

export default UserAnaReport;
