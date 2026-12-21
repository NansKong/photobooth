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
  Share2,
  Lock,
  Unlock,
  User,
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
  isMirror,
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
  onToggleMirror,
  onSwitchCamera,
  onToggleFullscreen,
  onToggleDrawer,
  onTakePhoto,
  onLeaveRoom,
  onOpenShare,
}) => {
  return (
    <div className="flex flex-col items-center gap-1.5 sm:gap-2 w-full max-w-3xl mx-auto px-1 sm:px-4 pointer-events-auto select-none">
      {/* Top Controls Bar: Shot Count & Clicker Mode */}
      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-center">
        {/* Shot Count Selection Pill Selector */}
        <div className="camera-shot-picker bg-[#F8F5EE] px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full flex items-center gap-1 sm:gap-2 border-2 border-[#24231F] shadow-retro-sm">
          <span className="text-[10px] sm:text-[11px] font-retro font-bold text-[#24231F] uppercase tracking-wider flex items-center gap-1">
            📸 <span className="hidden xs:inline">Shots:</span>
          </span>
          <div className="flex items-center gap-0.5 sm:gap-1">
            {[1, 2, 3, 4, 6].map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => onSelectShots(count)}
                disabled={isCountdownActive}
                className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-mono font-bold transition ${
                  selectedShots === count
                    ? 'bg-[#B84F3B] text-white shadow-sm'
                    : 'text-[#24231F]/70 hover:text-[#24231F] hover:bg-[#EEE8DC]'
                }`}
                title={`Take ${count} picture${count > 1 ? 's' : ''}`}
              >
                <span className="hidden xs:inline">{count} {count === 1 ? 'Shot' : 'Shots'}</span>
                <span className="xs:hidden">{count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Solo Badge or One Person Click Control */}
        {participantCount === 1 ? (
          <div className="bg-[#54756B] text-white px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full flex items-center gap-1 text-[10px] sm:text-[11px] font-retro uppercase tracking-wider border-2 border-[#24231F] shadow-retro-sm">
            <User className="w-3 h-3 text-[#BA985D]" />
            <span>Solo <span className="hidden xs:inline">Mode (1 Person)</span></span>
          </div>
        ) : (
          isHost && onToggleOnlyHostCanClick && (
            <button
              type="button"
              onClick={onToggleOnlyHostCanClick}
              disabled={isCountdownActive}
              className={`px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-[11px] font-retro uppercase tracking-wider border-2 border-[#24231F] shadow-retro-sm transition ${
                onlyHostCanClick
                  ? 'bg-[#BA985D] text-[#24231F]'
                  : 'bg-[#F8F5EE] text-[#24231F]/70 hover:bg-white'
              }`}
              title="Toggle whether only 1 person (the host) or anyone can click the shutter button"
            >
              {onlyHostCanClick ? (
                <>
                  <Lock className="w-3 h-3 text-[#24231F]" />
                  <span>Only Host<span className="hidden xs:inline"> Clicks</span></span>
                </>
              ) : (
                <>
                  <Unlock className="w-3 h-3 text-[#54756B]" />
                  <span>Anyone<span className="hidden xs:inline"> Can Click</span></span>
                </>
              )}
            </button>
          )
        )}
      </div>

      {/* Primary Floating Retro Action Bar */}
      <div className="camera-toolbar bg-[#F8F5EE] px-2 sm:px-4 py-1.5 sm:py-2 rounded-2xl flex flex-wrap items-center justify-between gap-1 sm:gap-3 shadow-retro border-2 border-[#24231F] w-full max-w-full">
        {/* Left Action Group: Customization Drawers */}
        <div className="toolbar-tools flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          <button
            onClick={() => onToggleDrawer('env')}
            className={`flex items-center gap-1 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-retro transition min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 justify-center ${
              activeDrawer === 'env'
                ? 'bg-[#54756B] text-white border-2 border-[#24231F] shadow-sm'
                : 'text-[#24231F] hover:bg-[#EEE8DC]'
            }`}
            title="Choose Environment"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#B84F3B]" />
            <span className="hidden sm:inline">Theme</span>
          </button>

          <button
            onClick={() => onToggleDrawer('layout')}
            className={`flex items-center gap-1 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-retro transition min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 justify-center ${
              activeDrawer === 'layout'
                ? 'bg-[#54756B] text-white border-2 border-[#24231F] shadow-sm'
                : 'text-[#24231F] hover:bg-[#EEE8DC]'
            }`}
            title="Change Layout"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#54756B]" />
            <span className="hidden sm:inline">Layout</span>
          </button>

          <button
            onClick={() => onToggleDrawer('pos')}
            className={`flex items-center gap-1 p-1.5 sm:px-3 sm:py-1.5 rounded-xl text-xs font-retro transition min-w-[34px] min-h-[34px] sm:min-w-0 sm:min-h-0 justify-center ${
              activeDrawer === 'pos'
                ? 'bg-[#54756B] text-white border-2 border-[#24231F] shadow-sm'
                : 'text-[#24231F] hover:bg-[#EEE8DC]'
            }`}
            title="Adjust Position & Pose"
          >
            <Move className="w-3.5 h-3.5 text-[#BA985D]" />
            <span className="hidden sm:inline">Pose</span>
          </button>
        </div>

        {/* Center: The Main Vintage "Take Photo" Shutter Button */}
        <div className="toolbar-shutter flex items-center justify-center px-1">
          {canClickShutter ? (
            <button
              type="button"
              onClick={onTakePhoto}
              disabled={isCountdownActive}
              className={`group relative flex items-center gap-1 sm:gap-2 px-2.5 sm:px-5 py-1.5 sm:py-2.5 rounded-xl font-retro text-[10px] sm:text-sm tracking-wider uppercase transition-all transform active:scale-95 whitespace-nowrap cursor-pointer touch-manipulation select-none ${
                isCountdownActive
                  ? 'bg-[#A89F91] text-white border-2 border-[#24231F] cursor-not-allowed opacity-70'
                  : 'retro-btn-terracotta active:brightness-95'
              }`}
            >
              <div className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-red-600 animate-ping shrink-0" />
              <span>{isCountdownActive ? 'Snapping...' : 'Take Photos'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                alert('Only the host can take photos right now. Ask the room host to tap Take Photos or toggle Anyone Can Click!');
              }}
              className="flex items-center gap-1 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#A89F91]/40 border-2 border-[#24231F] text-[10px] sm:text-xs font-retro text-[#24231F]/80 cursor-pointer shadow-inner whitespace-nowrap active:scale-95 touch-manipulation"
              title="Only 1 person (the booth host) can click to take photos"
            >
              <Lock className="w-3 h-3 text-[#B84F3B]" />
              <span>Host Controls</span>
            </button>
          )}
        </div>

        {/* Right Action Group: Hardware & Controls */}
        <div className="toolbar-hardware flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          <button
            onClick={onToggleVideo}
            className={`p-1.5 sm:p-2 rounded-xl border transition min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center ${
              isVideoEnabled
                ? 'border-transparent text-[#24231F] hover:bg-[#EEE8DC]'
                : 'bg-[#B84F3B]/20 text-[#B84F3B] border-[#B84F3B]'
            }`}
            title={isVideoEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
          >
            {isVideoEnabled ? <Camera className="w-3.5 sm:w-4 h-3.5 sm:h-4" /> : <CameraOff className="w-3.5 sm:w-4 h-3.5 sm:h-4" />}
          </button>

          <button
            onClick={onToggleAudio}
            className={`p-1.5 sm:p-2 rounded-xl border transition min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center ${
              isAudioEnabled
                ? 'border-transparent text-[#24231F] hover:bg-[#EEE8DC]'
                : 'bg-[#B84F3B]/20 text-[#B84F3B] border-[#B84F3B]'
            }`}
            title={isAudioEnabled ? 'Mute Mic' : 'Unmute Mic'}
          >
            {isAudioEnabled ? <Mic className="w-3.5 sm:w-4 h-3.5 sm:h-4" /> : <MicOff className="w-3.5 sm:w-4 h-3.5 sm:h-4" />}
          </button>

          {hasMultipleCameras && (
            <button
              onClick={onSwitchCamera}
              className="p-1.5 sm:p-2 rounded-xl text-[#24231F] hover:bg-[#EEE8DC] transition min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center"
              title="Flip Camera (Front/Back)"
            >
              <SwitchCamera className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            </button>
          )}

          <button
            onClick={onOpenShare}
            className="p-1.5 sm:p-2 rounded-xl text-[#24231F] hover:bg-[#EEE8DC] transition hidden md:flex items-center justify-center"
            title="Invite Friends"
          >
            <Share2 className="w-4 h-4" />
          </button>

          <button
            onClick={onToggleFullscreen}
            className="p-1.5 sm:p-2 rounded-xl text-[#24231F] hover:bg-[#EEE8DC] transition flex items-center justify-center min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px]"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 sm:w-4 h-3.5 sm:h-4" /> : <Maximize2 className="w-3.5 sm:w-4 h-3.5 sm:h-4" />}
          </button>

          <button
            onClick={onLeaveRoom}
            className="p-1.5 sm:p-2 rounded-xl text-[#B84F3B] hover:bg-[#B84F3B]/15 transition min-w-[32px] min-h-[32px] sm:min-w-[36px] sm:min-h-[36px] flex items-center justify-center"
            title="Leave Photobooth"
          >
            <LogOut className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
