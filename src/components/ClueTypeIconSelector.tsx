
import { Photo, TextSnippet, YouTube } from '@mui/icons-material';
import { Color } from '../assets/types';
import { Box, IconButton } from '@mui/material';

type Props = {
    setValue: (v: 'text' | 'video' | 'photo') => void;
    value: 'text' | 'video' | 'photo'; 
    video?: boolean;
    text?: boolean;
    photo?: boolean;
}; 

export const ClueTypeSelector: React.FC<Props> = ({setValue, value, video, text, photo}) => {

    const iconSx = { borderRadius: 0, p: 0, m: 0, ml: '0px' };

    return (
        <Box sx={{
            display: 'flex',
            flexDirection: 'row',
            justifyContent: 'right',
            alignItems: 'center',
            alignSelf: 'center',
            m: 0, p: 0

        }}>
            
            { // Text Icon 
                text ? (
                    <IconButton
                        size='small'
                        onClick={() => setValue('text')}
                        sx={{ ...iconSx, color: `${value == 'text' ? '#000000b0' : Color.blue}` }}
                    >
                        <TextSnippet />
                    </IconButton>
                ) : undefined
            }

            { // Photo Icon
                photo ? (
                    <IconButton
                        size='small'
                        onClick={() => setValue('photo')}
                        sx={{ ...iconSx, color: `${value == 'photo' ? '#000000b0' : Color.blue}` }}
                    >
                        <Photo />
                    </IconButton>
                ) : undefined
            }

            { // Video Icon
                video ? (
                    <IconButton
                        size='small'
                        onClick={() => setValue('video')}
                        sx={{ ...iconSx, color: `${value == 'video' ? '#000000b0' : Color.blue}` }}
                    >
                        <YouTube />
                    </IconButton>
                ) : undefined
            }
                
            
        </Box>
    );
}; 

export default ClueTypeSelector; 