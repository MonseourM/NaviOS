from pathlib import Path
import sys
r=Path(__file__).resolve().parents[1]; p=r/'public/apps/naviplayer/js'
watch=(p/'watch-progress.js').read_text(); wave=(p/'waveform.js').read_text(); cap=(p/'captions-lyrics.js').read_text(); store=(p/'storage.js').read_text(); rel=(p/'phase-c-reliability.js').read_text(); play=(p/'playback.js').read_text(); app=(p/'app.js').read_text()
checks={
 'duration-aware watched rule': "duration >= 600 && position >= 60 && remaining <= 120" in watch and "position / duration >= 0.9 || duration - position <= 120" not in watch,
 'lifecycle progress flush': all(x in rel for x in ["'pause'","'ended'","'pagehide'","'visibilitychange'"]),
 'abortable waveform': 'AbortController' in wave and "{signal}" in wave and 'unmountWaveform' in wave,
 'waveform memory guard': '96*1024*1024' in wave and 'larger than 96 MB' in wave,
 'caption language inference': 'captionLanguage(file.name)' in cap and "track.srclang='en'" not in cap,
 'caption URL teardown': 'cleanupCaptionTrack' in cap and "'naviplayer-teardown'" in cap,
 'visible persistence errors': 'naviplayer-persistence-error' in store and 'phase-c-warning' in rel,
 'four source classes': all(x in rel for x in ['Stored inside NaviOS','Linked for this session','Remote stream','Unavailable source']),
 'unavailable source playback guard': 'This item is not currently available.' in play,
 'HLS capability gates': 'window.Hls.isSupported()' in play and "canPlayType('application/vnd.apple.mpegurl')" in play,
 'webkit fullscreen': all(x in rel for x in ['webkitRequestFullscreen','webkitEnterFullscreen','webkitExitFullscreen']),
 'reliability initialized': 'initializeReliability()' in app,
}
for n,v in checks.items():print(('PASS' if v else 'FAIL'),n)
if not all(checks.values()):sys.exit(1)
