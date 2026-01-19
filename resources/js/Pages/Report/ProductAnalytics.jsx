import * as React from "react";
import { useState } from "react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import { Head, router } from "@inertiajs/react";
import Grid from "@mui/material/Grid";
import {
    Button,
    TextField,
    MenuItem,
    TableContainer,
    Paper,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Typography,
    Box,
    Card,
    CardContent,
    CardHeader,
    Tab,
    Tabs
} from "@mui/material";
import FindReplaceIcon from "@mui/icons-material/FindReplace";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import InventoryIcon from "@mui/icons-material/Inventory";
import dayjs from "dayjs";
import numeral from "numeral";

import CategoryIcon from "@mui/icons-material/Category";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

function TabPanel(props) {
    const { children, value, index, ...other } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`simple-tabpanel-${index}`}
            aria-labelledby={`simple-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box sx={{ p: 3 }}>
                    {children}
                </Box>
            )}
        </div>
    );
}

export default function ProductAnalytics({ stores, collections, data, filters }) {
    const [tabValue, setTabValue] = useState(0);
    const [searchTerms, setSearchTerms] = useState({
        start_date: filters.start_date,
        end_date: filters.end_date,
        store: filters.store,
        collection: filters.collection || 'All',
    });

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    const handleFieldChange = ({ target: { name, value } }) => {
        setSearchTerms({
            ...searchTerms,
            [name]: value,
        });
    };

    const refreshReport = () => {
        router.get(window.location.pathname, searchTerms, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const ProductTable = ({ items, type }) => (
        <TableContainer component={Paper} elevation={2}>
            <Table sx={{ minWidth: 650 }}>
                <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
                    <TableRow>
                        <TableCell><strong>Product Name</strong></TableCell>
                        <TableCell><strong>SKU</strong></TableCell>
                        <TableCell align="right"><strong>Qty Sold</strong></TableCell>
                        <TableCell align="right"><strong>Total Revenue</strong></TableCell>
                        {type === 'profit' && <TableCell align="right"><strong>Estimated Profit</strong></TableCell>}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {items.length > 0 ? items.map((row, index) => (
                        <TableRow key={index} hover>
                            <TableCell>{row.name}</TableCell>
                            <TableCell>{row.sku}</TableCell>
                            <TableCell align="right">{numeral(row.total_quantity).format('0,0')}</TableCell>
                            <TableCell align="right">{numeral(row.total_revenue).format('0,0.00')}</TableCell>
                            {type === 'profit' && (
                                <TableCell align="right" sx={{ color: 'success.main', fontWeight: 'bold' }}>
                                    {numeral(row.total_profit).format('0,0.00')}
                                </TableCell>
                            )}
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={type === 'profit' ? 5 : 4} align="center">No data available for this range</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );

    return (
        <AuthenticatedLayout>
            <Head title="Product Analytics" />

            <Box sx={{ mt: 3, mb: 4 }}>
                <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                    Product Sales Performance
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Analyze your best performing items, slow-moving products, and brand/category performance.
                </Typography>
            </Box>

            {/* Filters */}
            <Paper sx={{ p: 3, mb: 4 }} elevation={1}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                        <TextField
                            label="Store"
                            name="store"
                            fullWidth
                            select
                            size="small"
                            value={searchTerms.store}
                            onChange={handleFieldChange}
                        >
                            <MenuItem value={'All'}>All Stores</MenuItem>
                            {stores.map((store) => (
                                <MenuItem key={store.id} value={store.id}>
                                    {store.name}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={12} sm={3}>
                        <TextField
                            label="Filter by Brand / Category"
                            name="collection"
                            fullWidth
                            select
                            size="small"
                            value={searchTerms.collection}
                            onChange={handleFieldChange}
                            helperText="Focus on one category to compare brands"
                        >
                            <MenuItem value={'All'}>All Brands/Categories</MenuItem>
                            {collections.map((col) => (
                                <MenuItem key={col.id} value={col.id}>
                                    {col.name} <small style={{ marginLeft: '5px', color: 'gray' }}>({col.collection_type})</small>
                                </MenuItem>
                            ))}
                        </TextField>
                    </Grid>
                    <Grid item xs={6} sm={2}>
                        <TextField
                            label="Start Date"
                            name="start_date"
                            fullWidth
                            size="small"
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            value={searchTerms.start_date}
                            onChange={handleFieldChange}
                        />
                    </Grid>
                    <Grid item xs={6} sm={2}>
                        <TextField
                            label="End Date"
                            name="end_date"
                            fullWidth
                            size="small"
                            type="date"
                            InputLabelProps={{ shrink: true }}
                            value={searchTerms.end_date}
                            onChange={handleFieldChange}
                        />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                        <Button
                            variant="contained"
                            onClick={refreshReport}
                            startIcon={<FindReplaceIcon />}
                            sx={{ height: "40px" }}
                            fullWidth
                        >
                            Update
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Visual Charts Row */}
            {data.collection_performance.length > 0 && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} md={8}>
                        <Card elevation={3}>
                            <CardHeader title="Revenue by Brand/Category" subheader="Comparative performance analysis" />
                            <CardContent sx={{ height: 350 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.collection_performance.map(item => ({
                                        name: item.name,
                                        revenue: parseFloat(item.total_revenue),
                                        quantity: parseFloat(item.total_quantity)
                                    })).slice(0, 10)}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="name" />
                                        <YAxis />
                                        <Tooltip formatter={(value) => numeral(value).format('0,0.00')} />
                                        <Legend />
                                        <Bar dataKey="revenue" fill="#1976d2" name="Revenue" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} md={4}>
                        <Card elevation={3}>
                            <CardHeader title="Sales Share" subheader="Market share by quantity" />
                            <CardContent sx={{ height: 350 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={data.collection_performance.map(item => ({
                                                name: item.name,
                                                quantity: parseFloat(item.total_quantity)
                                            })).slice(0, 10)}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={80}
                                            fill="#8884d8"
                                            dataKey="quantity"
                                            nameKey="name"
                                            label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {data.collection_performance.slice(0, 10).map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Analytics Content */}
            <Card elevation={3}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        variant="scrollable"
                        scrollButtons="auto"
                        indicatorColor="primary"
                        textColor="primary"
                    >
                        <Tab icon={<TrendingUpIcon />} label="Top Sellers" />
                        <Tab icon={<AttachMoneyIcon />} label="Revenue" />
                        <Tab icon={<TrendingUpIcon />} label="Profitable" />
                        <Tab icon={<CategoryIcon />} label="Brands/Categories" />
                        <Tab icon={<TrendingDownIcon />} label="Slow Moving" />
                        <Tab
                            icon={
                                <Box sx={{ position: 'relative' }}>
                                    <InventoryIcon />
                                    {data.low_stock.length > 0 && (
                                        <Box
                                            sx={{
                                                position: 'absolute', top: -5, right: -10,
                                                bgcolor: 'error.main', color: 'white',
                                                borderRadius: '50%', width: 20, height: 20,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontSize: '0.7rem', fontWeight: 'bold'
                                            }}
                                        >
                                            {data.low_stock.length}
                                        </Box>
                                    )}
                                </Box>
                            }
                            label="Low Stock"
                        />
                    </Tabs>
                </Box>

                <TabPanel value={tabValue} index={0}>
                    <Typography variant="h6" gutterBottom>Best Selling Products (by Quantity)</Typography>
                    <ProductTable items={data.top_selling} type="selling" />
                </TabPanel>

                <TabPanel value={tabValue} index={1}>
                    <Typography variant="h6" gutterBottom>Highest Generating Revenue Products</Typography>
                    <ProductTable items={data.top_revenue} type="revenue" />
                </TabPanel>

                <TabPanel value={tabValue} index={2}>
                    <Typography variant="h6" gutterBottom>Most Profitable Products</Typography>
                    <ProductTable items={data.top_profit} type="profit" />
                </TabPanel>

                <TabPanel value={tabValue} index={3}>
                    <Typography variant="h6" gutterBottom>Performance by Brand / Category</Typography>
                    <TableContainer component={Paper} elevation={2}>
                        <Table sx={{ minWidth: 650 }}>
                            <TableHead sx={{ backgroundColor: '#e8f5e9' }}>
                                <TableRow>
                                    <TableCell><strong>Collection Name</strong></TableCell>
                                    <TableCell><strong>Type</strong></TableCell>
                                    <TableCell align="right"><strong>Qty Sold</strong></TableCell>
                                    <TableCell align="right"><strong>Total Revenue</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.collection_performance.length > 0 ? data.collection_performance.map((row, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.collection_type}</TableCell>
                                        <TableCell align="right">{numeral(row.total_quantity).format('0,0')}</TableCell>
                                        <TableCell align="right">{numeral(row.total_revenue).format('0,0.00')}</TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={4} align="center">No collection data available</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>

                <TabPanel value={tabValue} index={4}>
                    <Typography variant="h6" gutterBottom>Slow Moving Products (Active items with least sales)</Typography>
                    <TableContainer component={Paper} elevation={2}>
                        <Table sx={{ minWidth: 650 }}>
                            <TableHead sx={{ backgroundColor: '#fff3e0' }}>
                                <TableRow>
                                    <TableCell><strong>Product Name</strong></TableCell>
                                    <TableCell><strong>SKU</strong></TableCell>
                                    <TableCell align="right"><strong>Qty Sold</strong></TableCell>
                                    <TableCell align="right"><strong>Total Revenue</strong></TableCell>
                                    <TableCell align="center"><strong>Status</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.slow_moving.map((row, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.sku}</TableCell>
                                        <TableCell align="right">{numeral(row.total_quantity).format('0,0')}</TableCell>
                                        <TableCell align="right">{numeral(row.total_revenue).format('0,0.00')}</TableCell>
                                        <TableCell align="center">
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    backgroundColor: row.total_quantity === 0 ? '#ffebee' : '#fff3e0',
                                                    color: row.total_quantity === 0 ? '#c62828' : '#ef6c00',
                                                    px: 1, py: 0.5, borderRadius: 1, fontWeight: 'bold'
                                                }}
                                            >
                                                {row.total_quantity === 0 ? 'NO SALES' : 'LOW DEMAND'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>

                <TabPanel value={tabValue} index={5}>
                    <Typography variant="h6" gutterBottom color="error.main">Low Stock Warning (Current Levels)</Typography>
                    <TableContainer component={Paper} elevation={2}>
                        <Table sx={{ minWidth: 650 }}>
                            <TableHead sx={{ backgroundColor: '#ffebee' }}>
                                <TableRow>
                                    <TableCell><strong>Product Name</strong></TableCell>
                                    <TableCell><strong>SKU</strong></TableCell>
                                    <TableCell align="right"><strong>Current Stock</strong></TableCell>
                                    <TableCell align="right"><strong>Alert Level</strong></TableCell>
                                    <TableCell align="center"><strong>Status</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {data.low_stock.length > 0 ? data.low_stock.map((row, index) => (
                                    <TableRow key={index} hover>
                                        <TableCell>{row.name}</TableCell>
                                        <TableCell>{row.sku}</TableCell>
                                        <TableCell align="right" sx={{ color: row.quantity <= 0 ? 'error.main' : 'warning.main', fontWeight: 'bold' }}>
                                            {numeral(row.quantity).format('0,0')}
                                        </TableCell>
                                        <TableCell align="right">{numeral(row.alert_quantity).format('0,0')}</TableCell>
                                        <TableCell align="center">
                                            <Typography
                                                variant="caption"
                                                sx={{
                                                    backgroundColor: row.quantity <= 0 ? '#c62828' : '#ff9800',
                                                    color: 'white',
                                                    px: 1, py: 0.5, borderRadius: 1, fontWeight: 'bold'
                                                }}
                                            >
                                                {row.quantity <= 0 ? 'OUT OF STOCK' : 'LOW STOCK'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">All items are sufficiently stocked!</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </TabPanel>
            </Card>

            {/* Quick Actions/Insight Box */}
            <Grid container spacing={3} sx={{ mt: 2 }}>
                <Grid item xs={12} md={6}>
                    <Card sx={{ backgroundColor: '#e3f2fd', borderLeft: '5px solid #1976d2' }}>
                        <CardHeader
                            title="Owner Tip: Brand Strategy"
                            titleTypographyProps={{ variant: 'h6' }}
                        />
                        <CardContent>
                            <Typography variant="body2">
                                Use the <strong>"Brands/Categories"</strong> tab to see which manufacturers are driving your profit. If same products from different brands are performing differently, consider prioritizing the higher-margin brand.
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Card sx={{ backgroundColor: '#f1f8e9', borderLeft: '5px solid #388e3c' }}>
                        <CardHeader
                            title="Large Inventory Management"
                            titleTypographyProps={{ variant: 'h6' }}
                        />
                        <CardContent>
                            <Typography variant="body2">
                                For large inventories, use the <strong>Collection Filter</strong> at the top to focus on one category (e.g., "Sodas" or "Dairy") at a time. The charts will instantly update to show you the market share of each brand within that specific category.
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </AuthenticatedLayout>
    );
}
