// src/components/profile/WishlistTab.tsx
import { Grid, Card, CardMedia, CardContent, Typography, IconButton } from "@mui/material";
import { Favorite, DeleteOutline } from "@mui/icons-material";
import { EmptyState } from "./EmptyState";
import { useWishlistStore } from '@/modules/wishlist/store/useWishlistStore';
import { Link } from "react-router-dom";

export const WishlistTab = () => {
  const { items, removeFromWishlist } = useWishlistStore();

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Favorite sx={{ fontSize: 60, color: "text.secondary", mb: 2 }} />}
        title="Your wishlist is empty"
        description="Save items you love to your wishlist to find them easily later."
      />
    );
  }

  return (
    <Grid container spacing={3}>
      {items.map(({ product }) => (
        <Grid size={{ xs: 12, sm: 6, md: 4 }} key={product._id}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <IconButton
              onClick={() => removeFromWishlist(product._id)}
              sx={{
                position: 'absolute',
                top: 8,
                right: 8,
                bgcolor: 'rgba(255,255,255,0.8)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.9)', color: 'error.main' }
              }}
            >
              <DeleteOutline />
            </IconButton>
            <Link to={`/product/${product._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <CardMedia
                component="img"
                height="200"
                image={product.image || "/placeholder.jpg"}
                alt={product.name}
                sx={{ objectFit: 'cover' }}
              />
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="subtitle1" fontWeight="bold" noWrap>
                  {product.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {product.brand}
                </Typography>
                <Typography variant="h6" color="primary.main">
                  ₹{product.price?.toFixed(2)}
                </Typography>
              </CardContent>
            </Link>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};