import { Modal, Button, TextField, Box, CardMedia, FormControl, Select, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import { useState, type ReactElement } from "react";
import { Color, type InputTypes } from "../assets/types";
import { LocalSee, QrCodeScanner, QuestionAnswer } from "@mui/icons-material";
import QRScanner from "./inputs/QRScanner";

type ClueProps = {
    type: 'text' | 'photo' | 'video'
    text: string;
    video: string;
    photo: string; 
    setText: (value: string) => void;
    setPhoto: (photo: string) => void;
    setVideo: (video: string) => void;
}; 

export const ClueInput: React.FC<ClueProps> = ({type, text, video, photo, setText, setVideo, setPhoto}) => {
    const [open, setOpen] = useState<boolean>(false); 

    const preview = (hint: boolean = false) => {
        if(type === 'photo'){
            if(photo === "" && hint){
                return "SELECT HERE TO INPUT IMAGE CLUE."
            }; 

            return (
                <CardMedia
                    component="img"
                    title={'Image'}
                    image={photo} // Path to your video file
                    sx={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',      // Fits the entire image inside without cropping or distorting
                        objectPosition: 'center', // Keeps the image aligned top-left like your button settings
                        mb: 1
                    }}
                />
            );
        } else if (type === 'video' && hint) {
            if (video === "") {
                return "SELECT HERE TO INPUT VIDEO CLUE."
            };

            return (
                <Box
                    sx={{
                        bgcolor: 'green',
                        mb: 1
                    }}
                >
                    <CardMedia
                        component="iframe"
                        src={video} // e.g. "https://www.youtube.com/embed/4oHsrTUEu8I"
                        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        sx={{
                            aspectRatio: '16 / 9',
                            border: 0,
                            bgcolor: 'pink',
                        }}
                    />
                </Box>
            );
        };
        
        return text !== "" ? text : "SELECT HERE TO TYPE CLUE."; 
    };

    const inputs = () => {
        if (type === 'text') {
            return (
                <TextField
                    size='small'
                    label="TYPE CLUE HERE."
                    variant="outlined"
                    multiline rows={15} fullWidth onChange={(e) => setText(e.target.value.trim())}
                    defaultValue={text}
                    sx={{
                        pb: 1,
                        mt: 1
                    }}
                />
            );
        };


        return (<>
            <TextField
                size='small'
                label={type === 'photo' ? "INPUT IMAGE LINK HERE" : "INPUT VIDEO LINK HERE"}
                variant="outlined"
                fullWidth
                onChange={(e) => {
                    type === 'photo' ? setPhoto(e.target.value) : setVideo(e.target.value);
                }}
                defaultValue={type === 'photo' ? photo : video }
                sx={{
                    pb: 1,
                    mt: 1,
                }}
            />
            {preview()}
        </>);
    }; 

    
    return (
        <>
            <Button
                disableRipple
                onClick={() => setOpen(true)}
                sx={{
                    width: '100%',
                    height: '175px',
                    textTransform: 'none',
                    color: '#4b4b4b',
                    fontWeight: 'normal',
                    fontSize: '0.75rem',
                    justifyContent: 'flex-start', // Aligns horizontally to the left
                    alignItems: 'flex-start',     // Aligns vertically to the top
                    textAlign: 'left',            // Ensures multi-line text stays left-aligned
                    padding: '5px',
                    border: `1px solid ${Color.blue}`,
                    '&:hover': {
                        backgroundColor: 'transparent',
                    },
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                }}
            >
                {preview(true)}
            </Button>

            <Modal 
                open={open}
                onClose={() => setOpen(false)}
                onKeyDown={ (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        setOpen(false);
                    };
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)', // Centers the box on screen
                        width: '90%',
                        bgcolor: 'background.paper', // Solid white background (adapts to theme)
                        boxShadow: 24,
                        p: 1, // Adds inner padding around the TextField
                        borderRadius: 1, // Optional: slightly rounds the corners
                        outline: 'none' // Removes the default browser focus ring on the box
                    }}
                >
                    {inputs()}

                    <Button 
                        variant="contained" 
                        color="success"
                        fullWidth
                        onClick={() => setOpen(false)}
                    >
                        Enter
                    </Button>
                </Box>
            </Modal>
        </>
    );
};

// -------------- Response Preview
type ResponseProps = {
    type: InputTypes; 
    response: string; 
    setType: (t: InputTypes) => void; 
    setResponse: (v: string) => void; 

}; 

export const ResponseInput: React.FC<ResponseProps> = ({type, response , setResponse, setType }) => {
    const [open, setOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<number>(0); 
    const arrInputTypes: InputTypes[] = ['text', 'scan', 'detect'];

    const inputs = () => {
        if(type === 'scan'){
            return (
                <Box
                    sx={{
                        p: 0.5
                    }}
                >
                    <Box>
                        Scan QR code
                    </Box>
                    <QRScanner getValue={(v: string) => {
                        setResponse(v); 
                        setOpen(false); 
                    }}/>
                </Box>
            )
        };

        return (
            <TextField
                size='small'
                label="TYPE SOLUTION TO CLUE HERE"
                variant="outlined"
                fullWidth onChange={(e) => setResponse(e.target.value)}
                defaultValue={response}
                sx={{
                    pb: 1,
                    mt: 1
                }}
            />
        );
    };

    // --- Option Selector 
    // ------------ Input Type selection 
    const selector = () => {
        const icons: Record<InputTypes, ReactElement> = {
            text: <QuestionAnswer fontSize="small"/>,
            scan: <QrCodeScanner fontSize="small"/>,
            detect: <LocalSee fontSize="small" />
        };

        return (
            <FormControl size="small" fullWidth variant="outlined"
                sx={{
                    '& .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent', // or '#fff' for a solid white outline
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent', // or '#fff'
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'transparent', // or '#fff'
                    },
                }}
            >
                <Select
                    value={selected}
                    label="Response Type"
                    renderValue={() => (
                        <Box sx={{ display: 'flex', alignItems: 'left' }}>
                            {icons[type]}
                        </Box>
                    )}
                    onChange={(e) => {
                        const index = e.target.value;
                        setSelected(index); 
                        setType(arrInputTypes[index] as InputTypes);
                        setResponse("");

                    }}
                >
                    {
                        arrInputTypes.map((o, i) => (
                            <MenuItem key={o} value={i}>
                                <ListItemIcon sx={{ minWidth: 32 }}>
                                    {icons[o as InputTypes]}
                                </ListItemIcon>
                                <ListItemText primary={o} />
                            </MenuItem>
                        ))
                    }
                </Select>
            </FormControl>
        );
    };
    
    return (
        <>
            <Button
                disableRipple
                onClick={() => setOpen(true)}
                sx={{
                    width: '100%',
                    height: '40px',
                    textTransform: 'none',
                    color: '#4b4b4b',
                    fontWeight: 'normal',
                    fontSize: '0.75rem',
                    justifyContent: 'flex-start', // Aligns horizontally to the left
                    alignItems: 'center',     // Aligns vertically to the top
                    textAlign: 'left',            // Ensures multi-line text stays left-aligned
                    '&:hover': {
                        backgroundColor: 'transparent',
                    },
                    borderRadius: `5px`,
                    border: `1px solid ${Color.blue}`,
                    m: 0, p: 0,
                    mt: '5px'
                }}
            >
                <Box 
                    sx={{
                        width: '60px',
                        borderRight: `1px solid ${Color.blue}`,
                        p: 0,
                        m: 0
                    }}
                >
                    { selector() }
                </Box>
                <Box 

                    sx={{
                        width: '100%',
                        minWidth: 0,
                        ml: 1,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {
                        response !== "" ? response : `Select to add ${type}`
                    }
                </Box>
            </Button>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        setOpen(false);
                    };
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)', // Centers the box on screen
                        width: '90%',
                        bgcolor: 'background.paper', // Solid white background (adapts to theme)
                        boxShadow: 24,
                        p: 1, // Adds inner padding around the TextField
                        borderRadius: 1, // Optional: slightly rounds the corners
                        outline: 'none' // Removes the default browser focus ring on the box
                    }}
                >
                    {inputs()}

                    <Button
                        variant="contained"
                        color="success"
                        fullWidth
                        onClick={() => setOpen(false)}
                    >
                        Enter
                    </Button>
                </Box>
            </Modal>
        </>
    );
};
