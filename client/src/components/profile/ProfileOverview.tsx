import React from "react";
import {
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Grid,
    Typography,
} from "@mui/material";
import {
    Edit,
    Email,
    Phone,
    VerifiedUser,
} from "@mui/icons-material";

interface ProfileOverviewProps {
    profileData: {
        name: string;
        email: string;
        phone: string;
        avatar?: string;
        role?: string;
        createdAt?: string;
    };
    onEditClick: () => void;
}

export const ProfileOverview: React.FC<ProfileOverviewProps> = ({
    profileData,
    onEditClick,
}) => {
    return (
        <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
                My Profile
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Manage your personal information and account details.
            </Typography>

            <Card
                elevation={0}
                sx={{
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    mb: 4,
                }}
            >
                <CardContent sx={{ p: 4 }}>
                    <Grid container spacing={4} alignItems="center">
                        {/* User Avatar Section */}
                        <Grid>
                            <Avatar
                                src={profileData.avatar}
                                alt={profileData.name}
                                sx={{
                                    width: 120,
                                    height: 120,
                                    fontSize: "3rem",
                                    bgcolor: "primary.main",
                                    boxShadow: 2,
                                }}
                            >
                                {profileData.name?.charAt(0)?.toUpperCase()}
                            </Avatar>
                        </Grid>

                        {/* User Info Section */}
                        <Grid size="grow">
                            <Box display="flex" alignItems="center" gap={2} mb={1}>
                                <Typography variant="h4" fontWeight="bold">
                                    {profileData.name}
                                </Typography>
                                {profileData.role && (
                                    <Chip
                                        label={profileData.role}
                                        color="primary"
                                        size="small"
                                        variant="outlined"
                                        sx={{ textTransform: "capitalize" }}
                                    />
                                )}
                            </Box>

                            <Box display="flex" flexDirection="column" gap={1}>
                                <Box display="flex" alignItems="center" gap={1} color="text.secondary">
                                    <Email fontSize="small" />
                                    <Typography variant="body1">{profileData.email}</Typography>
                                </Box>
                                {profileData.phone && (
                                    <Box display="flex" alignItems="center" gap={1} color="text.secondary">
                                        <Phone fontSize="small" />
                                        <Typography variant="body1">{profileData.phone}</Typography>
                                    </Box>
                                )}
                            </Box>
                        </Grid>

                        {/* Edit Action */}
                        <Grid>
                            <Button
                                variant="outlined"
                                startIcon={<Edit />}
                                onClick={onEditClick}
                                sx={{ borderRadius: 2, textTransform: "none" }}
                            >
                                Edit Profile
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                    <Card
                        elevation={0}
                        sx={{
                            height: "100%",
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                        }}
                    >
                        <CardContent>
                            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                                Account Status
                            </Typography>
                            <Box display="flex" alignItems="center" gap={2} mt={2}>
                                <VerifiedUser color="success" fontSize="large" />
                                <Box>
                                    <Typography variant="body1" fontWeight="medium">
                                        Active User
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        Your account is fully verified and active.
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};
