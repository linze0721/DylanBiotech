import React from "react";
import { useEffect, useState } from "react";
import { apiFetch } from "@/utils/apiFetch";
import { Box, List, ListItem, Divider, CircularProgress, Typography, Chip, Button } from "@mui/material";
import { ShoppingCart, ChevronRight } from "@mui/icons-material";
import { EmptyState } from "./EmptyState";
import { useNavigate } from "react-router-dom";

export const OrdersTab = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await apiFetch("/orders");
        const data = await res.json();
        setOrders(data.orders || []);
      } catch (err) {
        console.error("Failed to fetch orders", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered': return 'success';
      case 'Shipped': return 'info';
      case 'Processing': return 'warning';
      case 'Cancelled': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingCart sx={{ fontSize: 60, color: "text.secondary", mb: 2 }} />}
        title="No orders yet"
        description="Your orders will appear here once you make a purchase."
      />
    );
  }

  return (
    <List sx={{ p: 0 }}>
      {orders.map((order) => (
        <React.Fragment key={order._id}>
          <ListItem
            alignItems="flex-start"
            sx={{
              py: 3,
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2
            }}
          >
            <Box sx={{ flex: 1, width: '100%' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                  {order.orderNumber || `Order #${order._id.slice(-6)}`}
                </Typography>
                <Chip
                  label={order.status}
                  color={getStatusColor(order.status) as any}
                  size="small"
                  variant="outlined"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" gutterBottom>
                Placed on {new Date(order.createdAt).toLocaleDateString()}
              </Typography>

              <Box sx={{ mt: 2 }}>
                {order.items.slice(0, 2).map((item: any, idx: number) => (
                  <Typography key={idx} variant="body2" noWrap>
                    • {item.quantity}x {item.productName}
                  </Typography>
                ))}
                {order.items.length > 2 && (
                  <Typography variant="caption" color="text.secondary">
                    +{order.items.length - 2} more items
                  </Typography>
                )}
              </Box>
            </Box>

            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'row', sm: 'column' },
              alignItems: { xs: 'center', sm: 'flex-end' },
              justifyContent: 'space-between',
              width: { xs: '100%', sm: 'auto' },
              gap: 2
            }}>
              <Typography variant="h6" fontWeight="bold" color="primary">
                ₹{order.total?.toFixed(2)}
              </Typography>

              <Button
                variant="outlined"
                size="small"
                endIcon={<ChevronRight />}
                onClick={() => navigate(`/order-confirmation/${order._id}`)}
              >
                Details
              </Button>
            </Box>
          </ListItem>
          <Divider component="li" />
        </React.Fragment>
      ))}
    </List>
  );
};