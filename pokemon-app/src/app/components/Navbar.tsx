"use client";
import { AppBar, Toolbar, Typography, Button, Container, Box } from "@mui/material";

export function Navbar() {
  return (
    <AppBar position="static" sx={{ backgroundColor: "#ef5350", mb: 4, boxShadow: 2 }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Box 
            sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }} 
            onClick={() => window.location.href = '/'}
          >
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold', letterSpacing: 1 }}>
              🐙 PokéApp Pokedex
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button color="inherit" href="/" sx={{ fontWeight: 'bold' }}>หน้าหลัก</Button>
            <Button color="inherit" href="/about" sx={{ fontWeight: 'bold' }}>About Project</Button>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}