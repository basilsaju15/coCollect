import { useState, useEffect, useRef } from 'react';

function App() {
  const [url, setUrl] = useState('');
  const [videoId, setVideoId] = useState('');
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);
  const [loopEnabled, setLoopEnabled] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');

  const playerRef = useRef(null);
  const intervalRef = useRef(null);

  // Refs to avoid stale closures in the loop interval
  const startTimeRef = useRef(startTime);
  const endTimeRef = useRef(endTime);
  const loopEnabledRef = useRef(loopEnabled);

  const API_BASE_URL = 'http://localhost:8000';

  // Keep refs in sync with state
  useEffect(() => { startTimeRef.current = startTime; }, [startTime]);
  useEffect(() => { endTimeRef.current = endTime; }, [endTime]);
  useEffect(() => { loopEnabledRef.current = loopEnabled; }, [loopEnabled]);

  const extractVideoId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const loadVideo = (id) => {
    if (playerRef.current && playerRef.current.loadVideoById) {
      playerRef.current.loadVideoById(id);
    } else {
      setVideoId(id);
    }
    fetchLoopConfig(id);
  };

  const fetchLoopConfig = async (id) => {
    try {
      const response = await fetch(`${API_BASE_URL}/loops/${id}`);
      if (response.ok) {
        const data = await response.json();
        setStartTime(data.startTime);
        setEndTime(data.endTime);
        setSaveStatus('Loaded saved loop config');
      } else {
        setStartTime(0);
        setEndTime(0);
        setSaveStatus('No saved configuration for this video');
      }
    } catch (error) {
      console.error('Error fetching loop config:', error);
      setSaveStatus('Failed to connect to backend');
    }
  };

  const saveLoopConfig = async () => {
    if (!videoId) return;
    setSaveStatus('Saving...');
    try {
      const response = await fetch(`${API_BASE_URL}/loops`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoId, startTime, endTime }),
      });
      if (response.ok) {
        setSaveStatus('Loop configuration saved!');
      } else {
        setSaveStatus('Failed to save configuration');
      }
    } catch (error) {
      console.error('Error saving loop config:', error);
      setSaveStatus('Error connecting to backend');
    }
    setTimeout(() => setSaveStatus(''), 3000);
  };

  const handleUrlChange = (e) => {
    const newUrl = e.target.value;
    setUrl(newUrl);
    const id = extractVideoId(newUrl);
    if (id) {
      setVideoId(id);
      loadVideo(id);
    }
  };

  useEffect(() => {
    const initPlayer = () => {
      if (window.YT && window.YT.Player) {
        playerRef.current = new window.YT.Player('youtube-player', {
          height: '100%',
          width: '100%',
          videoId: videoId,
          playerVars: {
            'playsinline': 1,
            'modestbranding': 1,
            'rel': 0,
          },
          events: {
            'onReady': (event) => console.log('Player Ready'),
            'onStateChange': onPlayerStateChange,
          },
        });
      }
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }

    return () => {
      stopLoopInterval();
    };
  }, []);

  const onPlayerStateChange = (event) => {
    if (event.data === window.YT.PlayerState.PLAYING) {
      startLoopInterval();
    } else {
      stopLoopInterval();
    }
  };

  const startLoopInterval = () => {
    stopLoopInterval();
    intervalRef.current = setInterval(() => {
      if (playerRef.current && playerRef.current.getCurrentTime) {
        const currentTime = playerRef.current.getCurrentTime();
        const start = startTimeRef.current;
        const end = endTimeRef.current;
        const enabled = loopEnabledRef.current;

        if (enabled && end > start && currentTime >= end) {
          playerRef.current.seekTo(start);
        }
      }
    }, 200);
  };

  const stopLoopInterval = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const setStartToCurrent = () => {
    if (playerRef.current && playerRef.current.getCurrentTime) {
      const currentTime = Math.floor(playerRef.current.getCurrentTime());
      setStartTime(currentTime);
    }
  };

  const setEndToCurrent = () => {
    if (playerRef.current && playerRef.current.getCurrentTime) {
      const currentTime = Math.floor(playerRef.current.getCurrentTime());
      setEndTime(currentTime);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] flex flex-col items-center py-12 px-4 font-sans">
      <div className="w-full max-w-3xl space-y-10">
        <header className="space-y-2 text-center">
          <h1 className="text-5xl font-extrabold tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent">
            YouTube Loop Master
          </h1>
          <p className="text-zinc-500 text-lg">Loop any section of a YouTube video with precision.</p>
        </header>

        <main className="space-y-8">
          <div className="relative group">
            <input
              type="text"
              placeholder="Paste YouTube Link (e.g., https://youtube.com/watch?v=...)"
              className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl px-6 py-4 text-lg focus:outline-none focus:ring-2 focus:ring-zinc-700 transition-all placeholder:text-zinc-600 group-hover:border-zinc-700"
              value={url}
              onChange={handleUrlChange}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
            </div>
          </div>

          <div className="aspect-video w-full bg-zinc-900 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl relative">
            {!videoId && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-700 space-y-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"><path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.934a.5.5 0 0 0-.777-.416L16 11"></path><rect width="14" height="12" x="2" y="6" rx="2"></rect></svg>
                <p className="font-medium">Enter a video link to start</p>
              </div>
            )}
            <div id="youtube-player" className="w-full h-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="start-time" className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Start Time</label>
                  <span className="text-xs text-zinc-600">{startTime}s</span>
                </div>
                <div className="flex gap-3">
                  <input
                    id="start-time"
                    type="number"
                    min="0"
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-zinc-600 transition-all"
                    value={startTime}
                    onChange={(e) => setStartTime(Number(e.target.value))}
                  />
                  <button
                    onClick={setStartToCurrent}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-3 rounded-xl transition-all active:scale-95 font-medium"
                  >
                    Set Current
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label htmlFor="end-time" className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">End Time</label>
                  <span className="text-xs text-zinc-600">{endTime}s</span>
                </div>
                <div className="flex gap-3">
                  <input
                    id="end-time"
                    type="number"
                    min="0"
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-zinc-600 transition-all"
                    value={endTime}
                    onChange={(e) => setEndTime(Number(e.target.value))}
                  />
                  <button
                    onClick={setEndToCurrent}
                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 px-4 py-3 rounded-xl transition-all active:scale-95 font-medium"
                  >
                    Set Current
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 flex flex-col items-center justify-center space-y-6">
              <div className="flex items-center gap-6">
                <span className={`text-xl font-bold transition-colors ${loopEnabled ? 'text-white' : 'text-zinc-600'}`}>
                  Looping {loopEnabled ? 'ON' : 'OFF'}
                </span>
                <button
                  aria-label="Toggle Looping"
                  onClick={() => setLoopEnabled(!loopEnabled)}
                  className={`w-16 h-8 rounded-full p-1 transition-colors duration-300 ease-in-out ${loopEnabled ? 'bg-zinc-100' : 'bg-zinc-800'}`}
                >
                  <div className={`w-6 h-6 rounded-full transition-transform duration-300 ease-in-out ${loopEnabled ? 'translate-x-8 bg-black' : 'translate-x-0 bg-zinc-500'}`} />
                </button>
              </div>

              <button
                onClick={saveLoopConfig}
                disabled={!videoId}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 shadow-lg flex items-center justify-center gap-2 ${
                  videoId ? 'bg-white text-black hover:bg-zinc-200' : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                }`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                Save Loop
              </button>

              <p className="text-zinc-500 text-center text-sm leading-relaxed min-h-[1.25rem]">
                {saveStatus || (videoId ? `Looping ${startTime}s to ${endTime}s` : '')}
              </p>
            </div>
          </div>
        </main>

        <footer className="pt-8 border-t border-zinc-900 flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-600 text-sm">
          <p>© 2024 YouTube Loop Master</p>
          <div className="flex gap-6">
            <span className="hover:text-zinc-400 cursor-default transition-colors">FastAPI Backend</span>
            <span className="hover:text-zinc-400 cursor-default transition-colors">React Frontend</span>
            <span className="hover:text-zinc-400 cursor-default transition-colors">Clean UI</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
