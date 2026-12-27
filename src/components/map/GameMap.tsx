import { useState, useRef, useCallback, useEffect} from 'react';
import { Map, Popup, GeolocateControl, type MapRef } from 'react-map-gl/maplibre';
import { type MapStyleImageMissingEvent, Marker } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { GamePage } from '../../pages/GamePage';
import { PlayerIcons, OtherIcons, Color } from '../../assets/types';
import { useWorld } from '../../context';
import { QuestLayer, MainCharacterLayer, OtherPlayersLayer, GetGameTypeLayer } from './pins/PinsSourceLayers';
import { RotatingPin, PulsingPin } from './pins/PinAnimations';
import ScoreAnim from '../ScoreAnim';
import { LoadPin as LoadPin } from './pins/MapLoader';
import { Notification } from '../helpers/Notification';
import GameInformation from '../GameInformation';

const MAP_ZOOM = 16.5; 

export function GameMap() {
    const {world, setWorld} = useWorld(); 
    const [points, setPoints] = useState<number>(0);
    const [openAlert, setOpenAlert] = useState<boolean>(false); 
    const [popupCoord, setPopupCoord] = useState<{lat: number, lng: number} | undefined>(undefined); 
    
    const loadingImages = new Set<string>(); 
    const mapRef = useRef<MapRef>(null);
    const geolocateRef = useRef<any>(null); 
    const myLayers = ['scavenger-mc-layer', 'scavenger-players-layer', 'scavenger-trial-layer', 'scavenger-game-layer']; 
    
    const onPinFocus = useCallback((lng: number, lat: number) => {
        mapRef.current?.flyTo({
            center: [lng, lat] ,
            zoom: MAP_ZOOM,
            essential: true
        });
    }, []); 

    function onClickGamePin(id: number, lng: number, lat: number){
        onPinFocus(lng, lat);
        setPopupCoord({lat: lat, lng: lng}); 
        setWorld(pre => ({
            ...pre, 
           selected: {
                mode: 'game',
                index: id,
                lock: undefined
           }
        })); 
    }; 
    
    function onClickTrialPin(id: number, path: number, lock: boolean, lng: number, lat: number){
        onPinFocus(lng, lat);
        setPopupCoord({lat: lat, lng: lng}); 
        setWorld(pre => ({
            ...pre, 
            selected: {
                mode: 'trial',
                index: id,
                path: path,
                lock: lock
            }
        })); 
        
        setOpenAlert(!lock); 
    }; 

    // ----------------------------------------------
    const creationModeRef = useRef(world.creationMode); 

    // check if we should start game 
    useEffect(() => {
        if(world.page === 'game' && world.urlGameId && world.games.length > 0){
            const id: number = world.games.findIndex((g) => g.uuid == world.urlGameId); 

            if(id >= 0){
                const l = world.games[id].location; 
                onClickGamePin(id, l.longitude, l.latitude);
            }; 
        }; 
    }, [world.urlGameId, world.games])

    // Edit
    useEffect(() => {
        if (world.creationMode.edit !== undefined){
            const v = world.creationMode
            .data[world.creationMode.edit].coordinates; 

            if (v) {
                onPinFocus(v.longitude, v.latitude)
                setPopupCoord({lat: v.latitude, lng: v.longitude})
            }
        };
    }, [world.creationMode.edit]); 

    useEffect(() => {
        creationModeRef.current = world.creationMode; 
    }, [world.creationMode]);


    function onCreationSelect(map: any, lng: number, lat: number) {
        const _marker = creationModeRef.current.location.marker; 

        if (creationModeRef.current.active && !_marker && !creationModeRef.current.edit) {
            const marker = new Marker({ color: '#1c2ef3' })
                .setLngLat([lng, lat])
                .addTo(map); 
            
            // creationModeRef.current.location.marker = marker;
            setWorld(pre => ({
                ...pre,
                creationMode: {
                    ...pre.creationMode,
                    location: {
                        active: false,
                        LatLng: {
                            latitude: lat,
                            longitude: lng
                        },
                        marker: marker
                    }
                },
                selected: {
                    mode: 'creation',
                    index: 0,
                    path: 0
                }
            }));

            onPinFocus(lng, lat);
            setPopupCoord({ lat: lat, lng: lng }); 
        }
        else if (_marker){
            _marker.remove();
            creationModeRef.current.location.marker = undefined; 
            
            setWorld(pre => ({
                ...pre,
                creationMode: {
                    ...pre.creationMode,
                    location: {
                        ...pre.creationMode.location,
                        marker: undefined
                    }
                },
            }));
        }
    };


    // ---------------------------------------------------
    const handleMissingIcon = async (e: MapStyleImageMissingEvent) => {
        const map = e.target; 
        const iconName = e.id;

        if(PlayerIcons.includes(iconName.replace('user-', '')) || OtherIcons.includes(iconName)){
            if(map.hasImage(iconName) || loadingImages.has(iconName)){
                return; 
            };

            loadingImages.add(iconName); 

            try {
                if(iconName == 'search'){
                    map.addImage(
                        iconName, 
                        RotatingPin(300, map, `other_icons/${iconName}.png`)
                    );
                }
                else if(iconName.includes('user-')){
                    map.addImage(
                        iconName, 
                        PulsingPin(300, map, `player_icons/${iconName.replace('user-', '')}.png`)
                    );
                }
                else{
                    const image = await map.loadImage(`player_icons/${iconName.replace('user-', '')}.png`)
                    map.addImage(iconName, image.data);
                }
                
            } catch (error) {
                console.error(`Failed to load map icon:`, error);
            }
        }
    };
    
    return (
        <>
            <Notification
                open={openAlert}
                setOpen={setOpenAlert}
                msg={'You are not in range'}
                variant={'filled'}
                severity={'error'}
            />

            <GameInformation onClick={onClickGamePin}/>
            <ScoreAnim score={world.player.score} earn={points} />

            <Map
                ref={mapRef}
                attributionControl={false}
                onLoad={(e) => {
                    const map = e.target; 

                    // Load main icons 
                    LoadPin(map, 'scavenger_hunt', Color.blue, 'base');
                    LoadPin(map, 'treasure_hunt', Color.blue, 'base');
                    LoadPin(map, 'murder_mystery', Color.blue, 'base');
                    LoadPin(map, 'search', Color.gold, 'black box');
                    LoadPin(map, 'done', Color.green, 'black box');
                    LoadPin(map, 'locked', Color.red, 'black box');

                    // in creation mode
                    map.on('click', (e) => {onCreationSelect(map, e.lngLat.lng, e.lngLat.lat)}); 
                    map.on('styleimagemissing', handleMissingIcon)
                    map.on('click', 'scavenger-game-layer', (e) => {
                        const features = e.features;

                        if(features){
                            onClickGamePin(features[0].properties.id as number, e.lngLat.lng, e.lngLat.lat)
                        }
                    }); 
                    // map.setPaintProperty('ctracts', 'fill-color', ["step", ["number", ["feature-state", "lmi"], 0], "#FFFFFF", 1, "#FFB6C1", 3, "#FAFAD2"])
                    map.on('click', 'scavenger-trial-layer', (e) => {
                        const features = e.features; 
                        if(features){
                            const prop = features[0].properties; 
                            onClickTrialPin(
                                prop.id as number,
                                prop.path as number, 
                                prop.locked as boolean,
                                e.lngLat.lng, e.lngLat.lat
                            )
                        }
                    });

                    ['scavenger-game-layer','scavenger-trial-layer'].forEach( l => {
                        map.on('mouseenter', l, () => {map.getCanvas().style.cursor = 'pointer'})
                        map.on('mouseleave', l, () => {map.getCanvas().style.cursor = ''})
                    })
                    
                    // Remove other symbols 
                    const layers = map.getStyle().layers; 

                    layers.forEach((layer) => {
                        if(layer.type === 'symbol' && !myLayers.includes(layer.id) ){
                            // Remove the default icons
                            if (map.getLayoutProperty(layer.id, 'icon-image')) {
                                map.setLayoutProperty(layer.id, 'icon-image', '');
                            }
                            /*
                            // Optional: Remove default text labels (like city/street names)
                            if (map.getLayoutProperty(layer.id, 'text-field')) {
                                map.setLayoutProperty(layer.id, 'text-field', '');
                            }
                            */
                        }
                    });
                    geolocateRef.current?.trigger(); 
                }}
                
                // Start zoom
                initialViewState={{
                    longitude: -117.161087,
                    latitude: 32.715736, 
                    zoom: 12
                }}
                // Disable all interactions
                doubleClickZoom={true}
                dragPan={true}
                dragRotate={true}
                touchZoomRotate={true}
                scrollZoom={true}
                maxZoom={20}
                minZoom={5}
                pitch={30}
                mapStyle={'https://tiles.openfreemap.org/styles/liberty'}
                style={{
                    height: '95dvh', 
                    width: '95dvw',
                    borderRadius: '5px',
                }}
                
            >
                {/* Custom Popup Styles */}
                <style>
                    {`
                        .maplibregl-popup-content {
                            background: transparent !important;
                            box-shadow: none !important;
                            padding: 0 !important;
                        }
                        .maplibregl-popup-tip {
                            display: none !important;
                        }
                    `}
                </style>

                {/*User Location*/}
                <GeolocateControl
                    ref={geolocateRef}
                    positionOptions={{
                        enableHighAccuracy: false,
                        maximumAge: 0,
                        timeout: 10000 /* 10 sec */
                    }}
                    fitBoundsOptions={{
                        maxZoom: MAP_ZOOM
                    }}
                    trackUserLocation={false}
                    showAccuracyCircle={false}
                    showUserLocation={false}
                    onGeolocate={(e) => {
                        setWorld(pre => ({
                            ...pre, 
                            player: {
                                ...world.player,
                                location: {
                                    latitude: e.coords.latitude,
                                    longitude: e.coords.longitude,
                                    accuracy: e.coords.accuracy
                                },
                            }
                        })); 
                    }}
                />

                {
                    world.creationMode.active 
                    ? null
                    : <>
                        <MainCharacterLayer />
                        
                        {world.selected?.mode == 'trial' ? <GetGameTypeLayer/> : <QuestLayer/>}
                        
                        <OtherPlayersLayer />
                    </>
                }


                {
                    popupCoord !== undefined && (
                        <Popup 
                            anchor='center'
                            latitude={popupCoord.lat}
                            longitude={popupCoord.lng}
                            closeButton={false}
                            style={{padding: 0, margin: 0, zIndex: 3}}
                            onClose={() => {
                                setPopupCoord(undefined); 
                                setWorld(pre => ({
                                    ...pre,
                                    creationMode: {
                                        ...pre.creationMode,
                                        edit: undefined,
                                        location: {
                                            ...pre.creationMode.location,
                                            marker: undefined
                                        }
                                    }
                                }));
                            }}
                        >
                            {
                                world.selected?.lock ?? true
                                    ? <GamePage FocusOnPin={onPinFocus} setPopupCoord={setPopupCoord} setPoints={setPoints}/>
                                    :  <></>

                            }
                        </Popup>
                    )
                }
            </Map>
        </>
    );
}; 

export default GameMap;