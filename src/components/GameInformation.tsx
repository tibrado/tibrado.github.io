import { Avatar, Box, Button, IconButton, Typography} from "@mui/material";
import { useState } from "react";
import {Color} from "../assets/types";
import { useWorld } from "../context";

//--------------------------------------------------------------------------------//
type props = {
    onClick: (id: number, lng: number, lat: number) => void;
}; 

const GameInformation: React.FC<props> = ({onClick}) => {
    const { world } = useWorld();

    if (!world) return;

    const [open, setOpen] = useState<boolean>(false);
    const inGameMode = world.selected?.mode == 'game'; 

    // Get active game types 
    const data = () => {
        if(inGameMode && open){
            return world.games.filter(g => !g.private).map( g => ({
                'title': g.title,
                'icon': g.type,
                'location': g.location
            }));
        };
        
        return [];
    };

    return (
        <>
            <Box
                sx={{
                    zIndex: 1,
                    position: 'absolute', // Locks it relative to the container
                    maxWidth: '100%',
                    pointerEvents: 'pointer',
                    top: '55px',
                    display: 'flex',
                }}
            >
                <Box>
                    <IconButton
                        disabled={!inGameMode}
                        onClick={() => setOpen(!open)}
                        sx={{
                            pointerEvents: 'auto',
                            m: 0, p: 0, ml: '4px',
                            background: 'linear-gradient(180deg, rgba(60, 167, 245, 0.2) 0%, rgba(60, 167, 245, 0.8) 100%)', 
                            borderRadius: '2px',
                            '&:hover': {
                                boxShadow: '6px 10px 18px rgba(0, 0, 0, 0.22)',
                            },
                        }}
                    >

                        {/*Game Status*/}
                        {
                            !inGameMode ?
                                <Box
                                    sx={{
                                        position: 'absolute',
                                        zIndex: 1,
                                        fontWeight: 'bold',
                                        height: '15px',
                                        fontSize: '10px', // Changed from textSize
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        m: 0,
                                        px: '2px',
                                        py: '0px',
                                        top: '37px',
                                        fontFamily: 'system-ui',
                                        color: '#0000007d',
                                        bgcolor: '#fdfdfd80',
                                        borderRadius: '3px',
                                        boxShadow: '2px 2px 5px #00000023',
                                        p: '2px'
                                    }}
                                >
                                    {
                                        world.creationMode.active 
                                            ? `${world.creationMode.edit ?? 0}/${world.creationMode.data.length - 1}`
                                            : `${world.objectives.filter(o => o.done).length}/${world.objectives.length}`
                                        
                                    }
                                </Box>
                            : <></>

                        }

                        {/*Current Option Icon*/}
                        <Avatar
                            alt=""
                            src={
                                world.creationMode.active
                                    ? `/other_icons/${ world.creationMode.data.length > 0 ? 
                                        world.creationMode.data[0].type : 'scavenger_hunt'
                                    }.png`
                                    :`/other_icons/${ inGameMode ? "trials" :'scavenger_hunt'}.png`
                            
                            }
                            sx={{
                                width: { xs: 40, md: 40, lg: 40 },
                                height: { xs: 40, md: 40, lg: 40 },
                                p: "5px", // Padding to keep the image away from the circle edge
                                "& img": {
                                    objectFit: "contain", // Ensures the full PNG is visible
                                    width: "100%",        // Forces image to respect container width
                                    height: "100%",        // Forces image to respect container height
                                    filter: `drop-shadow(1px 1px 1px ${open && inGameMode ? Color.red : (
                                        world.selected?.mode == 'trial' ? Color.gold : Color.blue
                                    )})` // Shadow follows PNG shape
                                },
                            }}
                        />
                    </IconButton>
                </Box>
            </Box>

            {/*Background*/}
            <Box
                sx={{
                    zIndex: 1,
                    display: 'flex',
                    position: 'absolute', // Locks it relative to the container
                    maxHeight: '80%',
                    maxWidth: '80%',
                    pointerEvents: 'auto',
                    top: '100px',
                    ml: '10px',
                    mb: '5px',
                    borderRadius: '2px',
                    overflowY: 'auto',
                    // --- Cross-Browser Scrollbar Hiding ---
                    scrollbarWidth: 'none',          // Firefox
                    '&::-webkit-scrollbar': {
                        display: 'none',             // DuckDuckGo, Chrome, Safari, Opera
                        width: 0,                    // Fallback force-hide
                        height: 0,
                    },
                }}
            >

                <Box>
                    {
                        data().map((d, i) => (
                            <Box key={i}
                                sx={{
                                }}
                            >
                                <Box>
                                    <Button
                                        key={`button_${i}`}
                                        sx={{
                                            p: 0, m: 0,
                                            '&:focus': {
                                                outline: '1px solid #00000000',
                                                borderRadius: 0
                                            },
                                            '&.Mui-focusVisible': {
                                                outline: '1px solid #00000000',
                                                borderRadius: 0,
                                                boxShadow: 'none',
                                            },
                                            display: 'flex',
                                            alignContent: 'left',
                                            alignItems: 'left',
                                            justifyContent: 'left',
                                            minWidth: '10px',
                                            width: '100%',
                                            borderRadius: 0,

                                        }}
                                        onClick={() => onClick(i, d.location.longitude, d.location.latitude)}
                                    >
                                        <Avatar
                                            alt="UK"
                                            src={`/other_icons/${d.icon}.png`}
                                            sx={{
                                                width: '30px',
                                                height: '30px',
                                                p: '5px',
                                                m: '3px',
                                                boxShadow: `1px 2px 5px ${Color.blue}`,
                                                bgcolor: `${Color.blue}`


                                            }}
                                        />
                                        <Typography
                                            variant={'caption'}
                                            fontWeight={'bold'}
                                            color={Color.blue}
                                            bgcolor={'#fefdfdb1'}
                                            px={'5px'}
                                            boxShadow={`2px 2px 3px #000`}
                                            borderRadius='5px'
                                        >
                                            {d.title}
                                        </Typography>
                                    </Button>
                                </Box>
                            </Box>
                        ))
                    }
                </Box>
            </Box>

        </>
    );

};

export default GameInformation;