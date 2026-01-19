import React, { useContext } from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import CardMedia from "@mui/material/CardMedia";
import { Typography, Box } from "@mui/material";
import { usePage } from "@inertiajs/react";

import { useSales as useCart } from "@/Context/SalesContext";
import { SharedContext } from "@/Context/SharedContext";
import productplaceholder from "@/Pages/Product/product-placeholder.webp";
import { useCurrencyFormatter } from "@/lib/currencyFormatter";

export default function ProductItem({ product }) {
    const return_sale = usePage().props.return_sale;
    const formatCurrency = useCurrencyFormatter();

    const { name, price, image_url, quantity } = product;
    const { addToCart, cartState } = useCart();
    const { setCartItemModalOpen, setSelectedCartItem } = useContext(SharedContext);

    const isOutOfStock = product.is_stock_managed && product.quantity <= 0;

    return (
        <Card
            onClick={() => {
                if (isOutOfStock && !return_sale) {
                    Swal.fire({
                        title: "Out of Stock",
                        text: `Sorry, ${name} is currently out of stock.`,
                        icon: "warning",
                        timer: 2000,
                        showConfirmButton: false,
                    });
                    return;
                }

                if (return_sale) {
                    product.quantity = -1
                }
                else product.quantity = 1;

                if (product.discount_percentage && Number(product.discount_percentage) !== 0) {
                    const discount = (product.price * product.discount_percentage) / 100;
                    product.discount = discount;
                }
                addToCart(product, product.quantity);

                if (product.product_type === "reload") {
                    const lastAddedIndex = cartState.length > 0 ? cartState.length : 0;
                    product.cart_index = lastAddedIndex;
                }

                setSelectedCartItem(product);
                setCartItemModalOpen(true);
            }}
            sx={{
                height: '100%',
                position: 'relative',
                opacity: (isOutOfStock && !return_sale) ? 0.6 : 1,
                filter: (isOutOfStock && !return_sale) ? 'grayscale(0.5)' : 'none',
                cursor: (isOutOfStock && !return_sale) ? 'not-allowed' : 'pointer',
            }}
            elevation={1}
        >
            {isOutOfStock && !return_sale && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) rotate(-15deg)',
                        backgroundColor: 'rgba(211, 47, 47, 0.9)',
                        color: 'white',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        zIndex: 2,
                        fontWeight: 'bold',
                        fontSize: '0.75rem',
                        border: '2px solid white',
                        boxShadow: 3,
                        pointerEvents: 'none',
                        textAlign: 'center',
                    }}
                >
                    OUT OF STOCK
                </Box>
            )}
            <CardMedia
                sx={{ height: {xs:70, sm:100} }}
                image={image_url ? image_url : productplaceholder}
                title={name}
            />
            <CardContent sx={{ paddingBottom: "10px!important", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
                <Typography
                    variant="p"
                    component="div"
                    className="text-center"
                    sx={{ lineHeight: "1.2rem" }}
                >
                    {name}
                </Typography>
                {product.is_stock_managed && (
                    <Typography variant="caption" color={product.quantity <= 0 ? 'error' : 'textSecondary'}>
                        Stock: {product.quantity}
                    </Typography>
                )}
            </CardContent>
            {price > 0 && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        color: 'white',
                        padding: '2px 8px',
                        borderRadius: '4px',
                    }}
                >
                    {formatCurrency(price, false)}
                </Box>
            )}
        </Card>
    );
}
