"use client";
import { useState, useEffect } from "react";
import {
  Typography,
  Container,
  Card,
  CardContent,
  Avatar,
  Grid,
  CardActionArea,
  Pagination,
  Box,
  Skeleton
} from "@mui/material";
import { Navbar } from "./components/Navbar";

interface PokemonResult {
  name: string;
  url: string;
}

interface PokemonResponse {
  count: number;
  results: PokemonResult[];
}

export default function Home() {
  const [pokemonData, setPokemonData] = useState<PokemonResponse | null>(null);
  const [page, setPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  
  const ITEMS_PER_PAGE = 24; // กำหนดให้แสดงหน้าละ 24 ตัวเพื่อความสวยงามตาราง Grid

  useEffect(() => {
    setLoading(true);
    const offset = (page - 1) * ITEMS_PER_PAGE;
    
    // ดึงข้อมูลตามตำแหน่งหน้า (offset) และจำนวนที่กำหนด (limit)
    fetch(`https://pokeapi.co/api/v2/pokemon/?limit=${ITEMS_PER_PAGE}&offset=${offset}`)
      .then((response) => response.json())
      .then((data) => {
        setPokemonData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching Pokemon data:", error);
        setLoading(false);
      });
  }, [page]);

  const handlePageChange = (event: React.ChangeEvent<unknown>, value: number) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'smooth' }); // เลื่อนหน้าจอกลับขึ้นไปบนสุดแบบนุ่มนวล
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="lg" sx={{ pb: 6 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 4, textAlign: 'center', color: '#2c3e50' }}>
          คลังข้อมูลโปเกม่อนทั้งหมด ({pokemonData?.count || 1351} ตัว)
        </Typography>

        <Grid container spacing={2}>
          {loading ? (
            // แสดง Skeleton UI จำนวน 24 ช่อง ระหว่างรอโหลดข้อมูลจาก API
            Array.from(new Array(ITEMS_PER_PAGE)).map((_, index) => (
              <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={index}>
                <Card sx={{ my: 1, p: 2, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <Skeleton variant="circular" width={64} height={64} sx={{ mb: 1 }} />
                  <Skeleton variant="text" width="70%" height={20} />
                </Card>
              </Grid>
            ))
          ) : (
            // แสดงข้อมูลจริงเมื่อโหลดเสร็จแล้ว
            pokemonData?.results.map((pokemon) => {
              const pokemonId = pokemon.url.split("/")[6];
              return (
                <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={pokemon.name}>
                  <Card sx={{ 
                    my: 1, 
                    transition: 'transform 0.2s, box-shadow 0.2s', 
                    '&:hover': { transform: 'scale(1.05)', boxShadow: 4 } 
                  }}>
                    <CardActionArea href={`/pokemon/${pokemon.name}`}>
                      <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', pt: 3 }}>
                        <Avatar
                          alt={pokemon.name}
                          sx={{ width: 72, height: 72, bgcolor: '#f5f7fa', p: 0.5, mb: 1 }}
                          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonId}.png`}
                        />
                        <Typography variant="subtitle1" sx={{ textTransform: 'capitalize', fontWeight: 'bold', color: '#34495e' }}>
                          {pokemon.name}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })
          )}
        </Grid>

        {/* แถบกดเปลี่ยนหน้า Pagination */}
        {pokemonData && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}>
            <Pagination 
              count={Math.ceil(pokemonData.count / ITEMS_PER_PAGE)} 
              page={page} 
              onChange={handlePageChange} 
              color="primary"
              size="large"
              sx={{ p: 2, bgcolor: '#fff', borderRadius: 2, boxShadow: 1 }}
            />
          </Box>
        )}
      </Container>
    </>
  );
}