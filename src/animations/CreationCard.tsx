import { Close, Delete, Done } from "@mui/icons-material";
import { type GameType, type InputTypes as InputType, Color} from "../assets/types";
import BaseCard from "./BaseCard";
import {IconButton, Typography, Zoom, Box, Grid, TextField, FormControl, InputLabel, Select, MenuItem, Button } from "@mui/material";
import { useEffect, useState } from "react";
import { useWorld } from "../context";
import { ClueTypeSelector } from "../components/ClueTypeIconSelector";
import { ClueInput, ResponseInput} from "../components/CreationInputModals";

type Props = {
    transition: boolean;
    close: () => void;
};

const CreationCard: React.FC<Props> = ({ transition, close }) => {
    const {world, setWorld } = useWorld();
    const [value, setValue] = useState<string>('');
    const [gameTypeValue, setGameTypeValue] = useState<GameType>('scavenger_hunt');
    const [inputTypeValue, setInputTypeValue] = useState<InputType>('text');
    const [openInput, setOpenInput] = useState<boolean>(false);
    const [gameTypeSelect, setGameTypeSelect] = useState<number>(0);
    const [clueType, setClueType] = useState<'text' | 'video' | 'photo'>('text');

    const [description, setDescription] = useState<string | undefined>();
    const [video, setVideo] = useState<string>("");
    const [photo, setPhoto] = useState<string>("");

    const gameTypes: GameType[] = ["scavenger_hunt" , "murder_mystery" , "treasure_hunt"];
    const edit: boolean = world.creationMode.edit != undefined;

    const valid = (): boolean => {
        return value == '' || description == undefined;
    };

    const save = () => {
        if (valid()) return;

        const currentMarker = world.creationMode.location.marker;
        const editIndex = world.creationMode.edit;

        const nextData =
            edit && editIndex !== undefined
                ? world.creationMode.data.map((item, i) =>
                    i === editIndex
                        ? {
                            ...item,
                            value,
                            description,
                            type: i === 0 ? gameTypeValue : inputTypeValue,
                            photo,
                            video,
                        }
                        : item
                )
                : [
                    ...world.creationMode.data,
                    {
                        value,
                        description,
                        video,
                        photo,
                        type: world.creationMode.data.length === 0 ? gameTypeValue : inputTypeValue,
                        coordinates: world.creationMode.location.LatLng,
                        marker: currentMarker,
                    },
                ];

        setWorld((pre) => ({
            ...pre,
            creationMode: {
                ...pre.creationMode,
                data: nextData,
                edit: undefined,
                location: {
                    ...pre.creationMode.location,
                    marker: undefined,
                },
            },
        }));

        close();
    };

    const remove = () => {
        const editIndex = world.creationMode.edit;
        if (editIndex === undefined) return;

        world.creationMode.data[editIndex]?.marker?.remove();

        setWorld((pre) => ({
            ...pre,
            creationMode: {
                ...pre.creationMode,
                data: pre.creationMode.data.filter((_, i) => i !== editIndex),
                edit: undefined,
            },
        }));

        close();
    };

    const startContentForm = () => {
        return (
            <Box sx={{ flexFlow: 1, width: '100%' }}>
                <Grid container columnSpacing={3} sx={{ bgcolor: 'transparent' }}>
                    <Grid size={12} sx={{ m: '2px', pt: '10px'}}>
                        <TextField size="small" label="Game Title" variant="outlined" fullWidth onChange={(e) => setValue(e.target.value)}
                            value={value}    
                        />
                    </Grid>

                    {/*Clue input */}
                    <Grid size={12} sx={{ m: '2px', pt: '10px' }}>
                        <TextField size='small' label="Description" variant="outlined" multiline rows={4} fullWidth onChange={(e) => setDescription(e.target.value)} 
                            value={description}    
                        />
                    </Grid>
                    <Grid size={12} sx={{ m: '2px', height: '50px', pt: '10px' }}>
                        <FormControl size='small' fullWidth>
                            <InputLabel>Reward</InputLabel>
                            <Select
                                value={gameTypeSelect}
                                label="Reward"
                                onChange={(e) => {
                                    setGameTypeSelect(e.target.value); 
                                    setGameTypeValue(gameTypes[e.target.value]); 
                                }}
                            >
                                {
                                    gameTypes.map((io, i) => {
                                        return (
                                            <MenuItem value={i}>
                                                {io}
                                            </MenuItem>
                                        ); 
                                    })
                                }
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Box>
        );
    };

    const clueContentForm = () => {
        return (
            <Box sx={{ flexFlow: 1, width: '100%' }}>
                <Grid container sx={{ bgcolor: 'transparent' }}>
                    {/* Clue input type selector */}
                    <Grid size={12} sx={{ m: 0, p: 0 }}>
                        <ClueTypeSelector setValue={setClueType} value={clueType} photo={true} text={true} video={true} />
                    </Grid>

                    {/** Clue description section: Text, Video & Photo */}
                    <Grid size={12} sx={{ m: 0, p: 0 }}>
                        <ClueInput
                            type={clueType}
                            text={description ?? ""}
                            video={video}
                            photo={photo}
                            setText={setDescription}
                            setVideo={setVideo}
                            setPhoto={setPhoto}
                        />
                    </Grid>


                    {/*Solution Section*/}
                    <Grid container size={12} sx={{ m: '0', p: '0' }} >
                        <ResponseInput type={inputTypeValue} setType={setInputTypeValue} response={value} setResponse={setValue} />
                    </Grid>
                </Grid>
            </Box>
        );
    };

    const getForm = () => {
        if(!edit){
           return world.creationMode.data.length == 0
                ? startContentForm()
                : clueContentForm()
        }

        return world.creationMode.edit == 0
            ? startContentForm()
            : clueContentForm()
    };

    useEffect(() => {
        if (value != undefined) {
            setOpenInput(false)
        }
    }, [value]); 

    useEffect(() => {
        if(world.creationMode.edit != undefined){
            const data = world.creationMode.data[world.creationMode.edit]

            setValue(data.value ?? '');
            setDescription(data.description); 
            setPhoto(data.photo ?? '');
            setVideo(data.video ?? '');

            if(world.creationMode.edit == 0){
                setGameTypeSelect(gameTypes.indexOf(data.type as GameType));
                setGameTypeValue(data.type as GameType);
            }
            else {
                setInputTypeValue(data.type as InputType);
            }
        };
    }, [world.creationMode.edit])

    return (
        <Zoom in={transition} style={{ transitionDelay: transition ? '0s' : '5s' }}>
            <Box>
                <BaseCard
                    style={{
                        width: '250px',
                        height: '350px',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 1,
                        borderRadius: '5px',
                        // 1. Semi-transparent background
                        backgroundColor: 'rgba(255, 255, 255, 0.15)',
                        // 2. The "Frosted" effect
                        backdropFilter: 'blur(12px) saturate(180%)',
                        WebkitBackdropFilter: 'blur(12px) saturate(180%)', // Safari support
                        // 3. Subtle border to define the edges
                        border: '2px solid rgba(255, 255, 255, 0.1)',
                        // 4. Soft shadow for depth
                        boxShadow: `0 0px 10px ${Color.red}`,
                        color: '#000000ff',
                    }}

                    header={
                        <Typography
                            sx={{
                                color: '#000000ff',
                                alignContent: 'center',
                                fontFamily: 'system-ui',
                                fontSize: '15px',
                                fontWeight: 'bold',
                                textShadow: '1px 1px 3px rgba(25, 23, 23, 0.7)'
                            }}
                        >{'Game Information'}
                        </Typography>
                    }
                    headerAction={
                        openInput ? 
                            <IconButton
                                onClick={() => setOpenInput(false)}
                                color='error'
                                size='small'
                                children={<Close fontSize="small"/>}
                            /> : <></>
                    }
                    subheader={
                        <Typography
                            sx={{
                                color: 'rgb(82, 82, 82)',
                                alignContent: 'center',
                                fontFamily: 'system-ui',
                                fontSize: '10px',
                                pl: '10px'
                            }}
                        >{`please fill out hunt details`}</Typography>
                    }
                    content={getForm()}
                    actions={
                        <Box sx={{
                            width: '100%',
                            display: 'flex',
                            gap: 1,
                            justifyContent: 'space-between',
                        }}>
                            <Button 
                                variant="outlined" 
                                startIcon={<Delete />}
                                color="error"
                                size='small'
                                disabled={!edit || world.creationMode.edit == 0}
                                onClick={remove}
                                
                            >
                                Delete
                            </Button>
                            

                            <Button
                                variant="outlined"
                                startIcon={<Done/>}
                                color="success"
                                onClick={save}
                                size='small'
                                disabled={valid()}
                            >
                                Save
                            </Button>
                        </Box>
                    }
                />
            </Box>
        </Zoom>
    );
};

export default CreationCard; 