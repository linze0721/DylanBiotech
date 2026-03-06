import { Component, ErrorInfo, ReactNode } from "react";
import { Box, Button, Typography, Container, Paper } from "@mui/material";
import { Refresh as RefreshIcon, Home as HomeIcon } from "@mui/icons-material";

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error: Error | null;
    errorInfo: ErrorInfo | null;
}

class GlobalErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false,
        error: null,
        errorInfo: null,
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error, errorInfo: null };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error("Uncaught error:", error, errorInfo);
        this.setState({ errorInfo });
    }

    private handleReload = () => {
        window.location.reload();
    };

    private handleGoHome = () => {
        window.location.href = "/";
    };

    public render() {
        if (this.state.hasError) {
            return (
                <Container maxWidth="md" sx={{ mt: 8, mb: 4 }}>
                    <Paper
                        elevation={3}
                        sx={{
                            p: 5,
                            textAlign: "center",
                            borderRadius: 2,
                            bgcolor: "background.paper",
                        }}
                    >
                        <Typography variant="h2" color="error" gutterBottom fontWeight="bold">
                            Oops!
                        </Typography>
                        <Typography variant="h5" color="text.secondary" gutterBottom>
                            Something went wrong.
                        </Typography>
                        <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 4 }}>
                            We're sorry, but an unexpected error has occurred. Please try refreshing the page.
                        </Typography>

                        {process.env.NODE_ENV === "development" && this.state.error && (
                            <Box
                                sx={{
                                    mt: 2,
                                    mb: 4,
                                    p: 2,
                                    bgcolor: "grey.100",
                                    borderRadius: 1,
                                    textAlign: "left",
                                    overflowX: "auto",
                                    fontFamily: "monospace",
                                    fontSize: "0.875rem",
                                }}
                            >
                                <Typography variant="subtitle2" color="error" fontWeight="bold">
                                    {this.state.error.toString()}
                                </Typography>
                                <pre style={{ margin: 0 }}>{this.state.errorInfo?.componentStack}</pre>
                            </Box>
                        )}

                        <Box display="flex" justifyContent="center" gap={2}>
                            <Button
                                variant="contained"
                                startIcon={<RefreshIcon />}
                                onClick={this.handleReload}
                                size="large"
                            >
                                Reload Page
                            </Button>
                            <Button
                                variant="outlined"
                                startIcon={<HomeIcon />}
                                onClick={this.handleGoHome}
                                size="large"
                            >
                                Go to Home
                            </Button>
                        </Box>
                    </Paper>
                </Container>
            );
        }

        return this.props.children;
    }
}

export default GlobalErrorBoundary;
