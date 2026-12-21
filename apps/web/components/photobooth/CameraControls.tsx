'use client';

import React from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  SwitchCamera,
  Maximize2,
  Minimize2,
  LogOut,
  Sparkles,
  LayoutGrid,
  Move,

  Lock,
  Unlock,

} from 'lucide-react';

interface CameraControlsProps {
  isVideoEnabled: boolean;
  isAudioEnabled: boolean;
  isMirror: boolean;
  isFullscreen: boolean;
  isCountdownActive: boolean;
  hasMultipleCameras?: boolean;
  activeDrawer: 'env' | 'layout' | 'pos' | null;
  selectedShots: number;
  onSelectShots: (shots: number) => void;
  isHost?: boolean;
  canClickShutter?: boolean;
  onlyHostCanClick?: boolean;
  participantCount?: number;
  onToggleOnlyHostCanClick?: () => void;
  onToggleVideo: () => void;
  onToggleAudio: () => void;
  onToggleMirror: () => void;
  onSwitchCamera: () => void;
  onToggleFullscreen: () => void;
  onToggleDrawer: (drawer: 'env' | 'layout' | 'pos') => void;
  onTakePhoto: () => void;
  onLeaveRoom: () => void;
  onOpenShare: () => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  isVideoEnabled,
  isAudioEnabled,

  isFullscreen,
  isCountdownActive,
  hasMultipleCameras,
  activeDrawer,
  selectedShots,
  onSelectShots,
  isHost = true,
  canClickShutter = true,
  onlyHostCanClick = true,
  participantCount = 1,
  onToggleOnlyHostCanClick,
  onToggleVideo,
  onToggleAudio,

  onSwitchCamera,
  onToggleFullscreen,
  onToggleDrawer,
  onTakePhoto,
  onLeaveRoom,

}) => {

  const tools = [
    ['env', 'Theme', Sparkles], ['layout', 'Layout', LayoutGrid], ['pos', 'Pose', Move],
  ] as const;
  return (
    <div className="capture-deck">
      <div className="shot-settings">
        <div className="camera-shot-picker" role="group" aria-label="Number of shots">
          <span>Shots</span>
          {[1,2,3,4,6].map(count => (
            <button key={count} type="button" disabled={isCountdownActive} aria-pressed={selectedShots === count}
              onClick={() => onSelectShots(count)}>{count}</button>
          ))}
        </div>
        {participantCount > 1 && isHost && onToggleOnlyHostCanClick &&
          <button className="host-mode" disabled={isCountdownActive} onClick={onToggleOnlyHostCanClick}
            aria-pressed={onlyHostCanClick} title="Change who can take photos">
            {onlyHostCanClick ? <Lock /> : <Unlock />}{onlyHostCanClick ? 'Host only' : 'Anyone'}
          </button>}
      </div>
      <div className="camera-toolbar">
        <div className="toolbar-tools">
          {tools.map(([id, name, Icon]) => (
            <button key={id} onClick={() => onToggleDrawer(id)} aria-expanded={activeDrawer === id} title={name}>
              <Icon /><span>{name}</span>
            </button>
          ))}
        </div>
        <div className="toolbar-shutter">
          <button onClick={onTakePhoto} disabled={!canClickShutter || isCountdownActive}>
            {canClickShutter ? <Camera /> : <Lock />}
            {!canClickShutter ? 'Host only' : isCountdownActive ? 'Capturing...' : selectedShots === 1 ? 'Take photo' : 'Take photos'}
          </button>
        </div>
        <div className="toolbar-hardware">
          <button onClick={onToggleVideo} data-off={!isVideoEnabled} title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}>
            {isVideoEnabled ? <Camera /> : <CameraOff />}
          </button>
          <button onClick={onToggleAudio} data-off={!isAudioEnabled} title={isAudioEnabled ? 'Mute microphone' : 'Unmute microphone'}>
            {isAudioEnabled ? <Mic /> : <MicOff />}
          </button>
          {hasMultipleCameras && <button onClick={onSwitchCamera} title="Switch camera"><SwitchCamera /></button>}
          <button onClick={onToggleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            {isFullscreen ? <Minimize2 /> : <Maximize2 />}
          </button>
          <button onClick={onLeaveRoom} title="Leave photobooth"><LogOut /></button>
        </div>
      </div>
    </div>
  );
};
