import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import {
  findChapterIndex,
  formatVideoTime,
  getDemoChapters,
} from '../demoVideoChapters';
import demoAmbientMusic from '@/assets/vid/music/demo-ambient.mp3';

const BGM_VOLUME = 0.32;

export default function DemoVideoModal({ open, videoSrc, title, slug, onClose }) {
  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const chapters = useMemo(() => getDemoChapters(slug), [slug]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [musicMuted, setMusicMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const chapterIndex = findChapterIndex(chapters, currentTime);
  const activeChapter = chapterIndex >= 0 ? chapters[chapterIndex] : null;

  const syncMusic = useCallback(async (shouldPlay) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicMuted ? 0 : BGM_VOLUME;
    if (shouldPlay) {
      try {
        await audio.play();
      } catch {
        /* autoplay may be blocked until user gesture — open already is a gesture */
      }
    } else {
      audio.pause();
    }
  }, [musicMuted]);

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (!chapters.length || !videoRef.current) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = Math.max(0, chapterIndex - 1);
        videoRef.current.currentTime = chapters[prev].start;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = Math.min(chapters.length - 1, chapterIndex + 1);
        videoRef.current.currentTime = chapters[next].start;
      }
    },
    [onClose, chapters, chapterIndex],
  );

  useEffect(() => {
    if (!open) return undefined;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, handleKeyDown]);

  useEffect(() => {
    const audio = audioRef.current;
    const video = videoRef.current;

    if (!open) {
      video?.pause();
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setCurrentTime(0);
      setDuration(0);
      setIsPlaying(false);
      return;
    }

    if (video) {
      video.currentTime = 0;
      video.muted = true; /* demos are silent screen recordings; BGM is the soundtrack */
      void video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
    if (audio) {
      audio.currentTime = 0;
      audio.loop = true;
      audio.volume = musicMuted ? 0 : BGM_VOLUME;
      void audio.play().catch(() => {});
    }
    // Only re-run when modal opens / video changes — mute is handled separately
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, videoSrc]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicMuted ? 0 : BGM_VOLUME;
  }, [musicMuted]);

  const seekToChapter = (index) => {
    const chapter = chapters[index];
    const video = videoRef.current;
    if (!chapter || !video) return;
    video.currentTime = chapter.start;
    void video.play().then(() => {
      setIsPlaying(true);
      void syncMusic(true);
    }).catch(() => {});
  };

  if (!open || !videoSrc) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-video-title"
      onClick={onClose}
    >
      <audio ref={audioRef} src={demoAmbientMusic} preload="auto" loop playsInline />

      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200/20 bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-4 py-3">
          <p id="demo-video-title" className="truncate text-sm font-semibold text-white">
            {title || 'Module demo video'}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setMusicMuted((v) => !v)}
              className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              aria-label={musicMuted ? 'Unmute background music' : 'Mute background music'}
              title={musicMuted ? 'Unmute music' : 'Mute music'}
            >
              {musicMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              aria-label="Close video"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="relative aspect-video w-full bg-black">
          <video
            ref={videoRef}
            key={videoSrc}
            src={videoSrc}
            className="absolute inset-0 h-full w-full"
            controls
            playsInline
            autoPlay
            muted
            preload="metadata"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onPlay={() => {
              setIsPlaying(true);
              void syncMusic(true);
            }}
            onPause={() => {
              setIsPlaying(false);
              void syncMusic(false);
            }}
            onEnded={() => {
              setIsPlaying(false);
              void syncMusic(false);
            }}
          />

          {activeChapter ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-14 z-[2] flex justify-center px-4 sm:bottom-16">
              <div className="max-w-[92%] rounded-xl border border-white/20 bg-slate-950/80 px-4 py-2.5 text-center shadow-lg backdrop-blur-md sm:px-5">
                <p className="text-sm font-semibold leading-snug text-white sm:text-base">
                  {activeChapter.text}
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {chapters.length > 0 ? (
          <div className="border-t border-white/10 bg-slate-900 px-3 py-3 sm:px-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => seekToChapter(Math.max(0, chapterIndex - 1))}
                disabled={chapterIndex <= 0}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Previous subtitle chapter"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>

              <div className="min-w-0 flex-1 text-center">
                <p className="truncate text-sm font-medium text-white">
                  {activeChapter?.text || 'Demo walkthrough'}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Chapter {Math.max(chapterIndex, 0) + 1} of {chapters.length}
                  <span className="mx-1.5 text-slate-600">·</span>
                  {formatVideoTime(currentTime)}
                  {duration ? ` / ${formatVideoTime(duration)}` : ''}
                  <span className="mx-1.5 hidden text-slate-600 sm:inline">·</span>
                  <span className="hidden sm:inline">
                    {isPlaying ? 'Music on' : 'Paused'}
                    {musicMuted ? ' · muted' : ''}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => seekToChapter(Math.min(chapters.length - 1, chapterIndex + 1))}
                disabled={chapterIndex >= chapters.length - 1}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
                aria-label="Next subtitle chapter"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
              {chapters.map((chapter, index) => {
                const active = index === chapterIndex;
                return (
                  <button
                    key={`${chapter.start}-${chapter.text}`}
                    type="button"
                    onClick={() => seekToChapter(index)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                      active
                        ? 'border-sky-400/50 bg-sky-500/20 text-sky-100'
                        : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:text-slate-200'
                    }`}
                    aria-label={`Jump to ${formatVideoTime(chapter.start)}`}
                    aria-current={active ? 'true' : undefined}
                  >
                    <span className="font-mono">{formatVideoTime(chapter.start)}</span>
                    <span className="max-w-[7rem] truncate sm:max-w-[9rem]">
                      {chapter.text.split('→')[0].trim()}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
