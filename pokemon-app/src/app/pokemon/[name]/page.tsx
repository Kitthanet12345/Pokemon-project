"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import {
  Typography,
  Container,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Chip,
  Box,
  Button,
  Skeleton,
  Paper,
  Avatar
} from "@mui/material";
import {Navbar }from "../../components/Navbar";

interface EvolutionStep {
  name: string;
  id: string;
}

export default function PokemonDetail() {
  const params = useParams();
  const pokemonName = typeof params.name === 'string' ? params.name : '';

  const [pokemonDetail, setPokemonDetail] = useState<any>(null);
  const [evolutionChain, setEvolutionChain] = useState<EvolutionStep[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!pokemonName) return;
    setLoading(true);

    // 1. ดึงข้อมูลสเตตัสพื้นฐาน ประเภท และเสียงร้อง
    fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`)
      .then((res) => res.json())
      .then((detailData) => {
        setPokemonDetail(detailData);

        // 2. ดึงข้อมูล Species เพื่อเอา URL ไปหาลำดับสายวิวัฒนาการ
        return fetch(detailData.species.url)
          .then((res) => res.json())
          .then((speciesData) => {
            // 3. ดึงข้อมูลสายวิวัฒนาการ (Evolution Chain)
            return fetch(speciesData.evolution_chain.url);
          })
          .then((res) => res.json())
          .then((evoData) => {
            // ลูปแกะข้อมูลชื่อและ ID เพื่อทำแผนภาพสายวิวัฒนาการ
            const chain: EvolutionStep[] = [];
            let currentLevel = evoData.chain;

            while (currentLevel) {
              const pokemonId = currentLevel.species.url.split("/")[6];
              chain.push({
                name: currentLevel.species.name,
                id: pokemonId,
              });
              currentLevel = currentLevel.evolves_to[0];
            }

            setEvolutionChain(chain);
            setLoading(false);
          });
      })
      .catch((err) => {
        console.error("Error fetching data:", err);
        setLoading(false);
      });
  }, [pokemonName]);

  // ฟังก์ชันกดเพื่อเล่นเสียงร้องของโปเกม่อน
  const playCry = () => {
    if (pokemonDetail?.cries?.latest) {
      const audio = new Audio(pokemonDetail.cries.latest);
      audio.volume = 0.3; // ปรับความดังระดับ 30%
      audio.play();
    }
  };

  return (
    <>
      <Navbar />
      <Container maxWidth="md" sx={{ pb: 6 }}>
        <Button href="/" variant="outlined" sx={{ mb: 3, fontWeight: 'bold' }}>
          ⬅️ กลับไปหน้าหลัก
        </Button>

        {loading ? (
          // แสดงหน้าตาจำลอง Skeleton ระหว่างดาวน์โหลดข้อมูลลึกๆ
          <Card sx={{ p: 4, borderRadius: 3 }}>
            <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 2, mb: 3 }} />
            <Skeleton variant="text" width="60%" height={40} sx={{ mx: 'auto', mb: 2 }} />
            <Skeleton variant="text" width="90%" height={25} sx={{ mx: 'auto' }} />
          </Card>
        ) : (
          pokemonDetail && (
            <Grid container spacing={3}>
              {/* ส่วนแสดงผลด้านซ้าย: รูปภาพความละเอียดสูง และ ปุ่มฟังเสียง */}
              <Grid size={{ xs: 12, md: 5 }}>
                <Card sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'center', borderRadius: 3 }}>
                  <CardMedia
                    component="img"
                    image={pokemonDetail.sprites.other['official-artwork'].front_default || `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonDetail.id}.png`}
                    alt={pokemonDetail.name}
                    sx={{ width: '90%', objectFit: 'contain' }}
                  />
                  {pokemonDetail.cries?.latest && (
                    <Button 
                      variant="contained" 
                      color="error" 
                      onClick={playCry}
                      sx={{ mt: 3, borderRadius: 5, fontWeight: 'bold', px: 3 }}
                    >
                      🎵 ฟังเสียงร้อง
                    </Button>
                  )}
                </Card>
              </Grid>

              {/* ส่วนแสดงผลด้านขวา: ข้อมูลทั่วไป และ Base Stats */}
              <Grid size={{ xs: 12, md: 7 }}>
                <Card sx={{ p: 3, height: '100%', borderRadius: 3 }}>
                  <Typography variant="h4" sx={{ textTransform: 'capitalize', fontWeight: 'bold', mb: 1, color: '#2c3e50' }}>
                    {pokemonDetail.name} #{String(pokemonDetail.id).padStart(3, '0')}
                  </Typography>

                  {/* แสดงธาตุ/ประเภทโปเกม่อน (Types) */}
                  <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
                    {pokemonDetail.types.map((t: any) => (
                      <Chip 
                        key={t.type.name} 
                        label={t.type.name} 
                        color="primary" 
                        sx={{ textTransform: 'capitalize', fontWeight: 'bold', px: 1 }} 
                      />
                    ))}
                  </Box>

                  {/* สัดส่วนน้ำหนัก/ส่วนสูง */}
                  <Grid container spacing={2} sx={{ mb: 3 }}>
                    <Grid size={{ xs: 6 }}>
                      <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center', bgcolor: '#fafbfc' }}>
                        <Typography variant="body2" color="textSecondary">น้ำหนัก</Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{pokemonDetail.weight / 10} kg</Typography>
                      </Paper>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Paper variant="outlined" sx={{ p: 1.5, textAlign: 'center', bgcolor: '#fafbfc' }}>
                        <Typography variant="body2" color="textSecondary">ส่วนสูง</Typography>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{pokemonDetail.height / 10} m</Typography>
                      </Paper>
                    </Grid>
                  </Grid>

                  {/* สถานะพลังพื้นฐาน (Base Stats) */}
                  <Typography variant="h6" sx={{ borderBottom: '2px solid #ecf0f1', pb: 1, mb: 2, fontWeight: 'bold', color: '#34495e' }}>
                    พลังพื้นฐาน (Base Stats)
                  </Typography>
                  {pokemonDetail.stats.map((s: any) => (
                    <Box key={s.stat.name} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.6, borderBottom: '1px dashed #f2f4f4' }}>
                      <Typography sx={{ textTransform: 'capitalize', color: '#7f8c8d' }}>
                        {s.stat.name.replace('-', ' ')}
                      </Typography>
                      <Typography sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
                        {s.base_stat}
                      </Typography>
                    </Box>
                  ))}
                </Card>
              </Grid>

              {/* ส่วนด้านล่างสุด: แผนภาพสายวิวัฒนาการ (Evolution Chain) */}
              <Grid size={{ xs: 12 }}>
                <Card sx={{ p: 3, mt: 1, borderRadius: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 3, color: '#2c3e50' }}>
                    🧬 สายวิวัฒนาการ (Evolution Chain)
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3 }}>
                    {evolutionChain.map((evo, idx) => (
                      <Box key={evo.name} sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <Box 
                          sx={{ textAlign: 'center', cursor: 'pointer', p: 1, borderRadius: 2, '&:hover': { bgcolor: '#f8f9fa' } }}
                          onClick={() => window.location.href = `/pokemon/${evo.name}`}
                        >
                          <Avatar
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${evo.id}.png`}
                            sx={{ 
                              width: 88, 
                              height: 88, 
                              bgcolor: '#f5f7fa', 
                              mx: 'auto', 
                              border: evo.name === pokemonName ? '3px solid #ef5350' : '1px solid #e0e0e0' 
                            }}
                          />
                          <Typography variant="body2" sx={{ textTransform: 'capitalize', mt: 1, fontWeight: evo.name === pokemonName ? 'bold' : 'normal', color: evo.name === pokemonName ? '#ef5350' : '#34495e' }}>
                            {evo.name} {evo.name === pokemonName ? '(ร่างปัจจุบัน)' : ''}
                          </Typography>
                        </Box>
                        {idx < evolutionChain.length - 1 && (
                          <Typography variant="h5" color="textSecondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                            ➔
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                </Card>
              </Grid>
            </Grid>
          )
        )}
      </Container>
    </>
  );
}