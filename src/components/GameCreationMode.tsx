import { DoneAll, ChevronLeft, ChevronRight } from '@mui/icons-material';
import {Box, IconButton, Button} from "@mui/material";
import { useWorld } from "../context";
import { type GameData, type GameType, type InputTypes, type ObjectiveData, Color } from '../assets/types';
import { Notification } from './helpers/Notification';
import { useState } from 'react';
import { PostGame } from '../handlers/ApiHandler';
//--------------------------------------------------------------------------------//

function GameCreationMode() {
    const { world, setWorld } = useWorld();

    if (!world) return;
    const [openAlert, setOpenAlert] = useState<boolean>(false); 

    const handleDone = () => {
        // convert to game
        const data = world.creationMode.data[0]; 
        const game: GameData = {
            uuid: 'none',
            location: data.coordinates!,
            description: data.description ?? 'none',
            title: data.value ?? 'none',
            type: data.type as GameType,
        }; 

        // Objective
        const objectives: ObjectiveData[] = []; 
        world.creationMode.data.slice(1).map((d, _) => {
            objectives.push(
                {
                    clue: [d.description ?? ''],
                    image: [d.photo ?? ''],
                    video: [d.video ?? ''],
                    hint: [''],
                    solution: [d.value ?? 'error'],
                    location: [d.coordinates!],
                    inputType: [d.type as InputTypes]

                }
            ); 
        }); 

        // clear map and creation data 
        world.creationMode.data.forEach(d => d.marker?.remove()); 

        setWorld((pre) => ({
            ...pre,
            creationMode: {
                active: false,
                location: {
                    LatLng: undefined,
                    marker: undefined,
                },
                data: [],
                edit: undefined,
            },
        }));
        // post then clear
        PostGame(game, objectives); 
    }; 


    const onNavigate = (i: number) => {
        let value: number = (world.creationMode.edit ?? 0) + i; 

        if (value < 0) value = world.creationMode.data.length - 1;
        else if (value > (world.creationMode.data.length - 1)) value = 0; 

        setWorld(pre => ({
            ...pre,
            creationMode: {
                ...pre.creationMode,
                edit: value
            }
        }));
    };

    return (
        <>
            {
                world.creationMode.active ? <>
                    <Notification 
                        open={openAlert} 
                        setOpen={setOpenAlert} 
                        msg={'select location on map to place pin'}
                        variant={'filled'}
                        severity={'error'}
                    />
                    
                    { // show navigation
                        world.creationMode.data.length > 0 
                            ?
                            <Box
                                sx={{
                                    position: 'absolute',
                                    top: '50%',
                                    left: 0,
                                    right: 0,
                                    transform: 'translateY(-50%)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    pointerEvents: 'none'
                                }}
                            >
                                {/*Left Button*/}
                                <IconButton
                                    onClick={() => {onNavigate(-1); }}
                                    sx={{
                                        color: 'white',
                                        bgcolor: Color.blue,
                                        borderRadius: '1px',
                                        pointerEvents: 'auto',
                                        width: '35px'
                                    }}
                                >
                                    <ChevronLeft fontSize="large" />
                                </IconButton>

                                {/*Right Button*/}
                                <IconButton
                                    onClick={() => { onNavigate(1); }}
                                    sx={{
                                        color: 'white',
                                        bgcolor: Color.blue,
                                        borderRadius: '1px',
                                        pointerEvents: 'auto',
                                        width: '35px'
                                    }}
                                >
                                    <ChevronRight fontSize="large" />
                                </IconButton>
                            </Box>
                        : <></>
                    }

                    <Box sx={{ position: 'absolute', right: '5px', bottom: '6px' }}>
                        <Button
                            variant="contained"
                            startIcon={<DoneAll/>}
                            color="success"
                            onClick={handleDone}
                            size='small'
                            disabled={
                                world.creationMode.data.length < 3
                            }
                        >
                            Save & Upload
                        </Button>
                    </Box>
                </> : <></>
            }
        </>
    ); 
};

export default GameCreationMode;