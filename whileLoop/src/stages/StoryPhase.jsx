import React, { useEffect, useState } from 'react';
import { PhaseShell } from '../components/shared/PhaseShell.jsx';
import { MascotBubble } from '../components/shared/MascotBubble.jsx';
import { QuestionReplayButton } from '../components/shared/QuestionReplayButton.jsx';
import { StorySlideVisual } from '../components/story/StoryIllustrations.jsx';
import { TheoryGuide } from '../components/story/TheoryGuide.jsx';
import { STORY_SLIDES, THEORY_LESSONS } from '../data/storyData.js';
import { narrateStorySlide, stopNarration } from '../audio.js';

export function StoryPhase({
  muted,
  viewedSlides: propViewedSlides,
  completedLessons = [],
  onViewSlide,
  onMarkLessonDone,
  onDone,
  onSlideChange,
}) {
  const [subTab, setSubTab] = useState('story'); // 'story' | 'theory'
  const [slideIdx, setSlideIdx] = useState(0);
  const [localViewed, setLocalViewed] = useState([0]);
  const slide = STORY_SLIDES[slideIdx];
  const viewedSlides = propViewedSlides || localViewed;

  useEffect(() => {
    if (subTab !== 'story') return;
    if (onViewSlide) {
      onViewSlide(slideIdx);
    } else {
      setLocalViewed((prev) => (prev.includes(slideIdx) ? prev : [...prev, slideIdx]));
    }
  }, [slideIdx, subTab, onViewSlide]);

  useEffect(() => {
    if (onSlideChange) {
      if (subTab === 'story') {
        onSlideChange(slideIdx + 1, STORY_SLIDES.length);
      } else {
        onSlideChange(null);
      }
    }
  }, [slideIdx, subTab, onSlideChange]);

  useEffect(() => {
    if (subTab === 'story') {
      narrateStorySlide(slide.body, slide.bubble, !muted);
    } else {
      stopNarration();
    }
    return () => stopNarration();
  }, [subTab, slideIdx, slide.body, slide.bubble, muted]);

  const goNext = () => {
    if (slideIdx < STORY_SLIDES.length - 1) {
      setSlideIdx((i) => i + 1);
    } else {
      setSubTab('theory');
    }
  };

  const goPrev = () => {
    if (slideIdx > 0) setSlideIdx((i) => i - 1);
  };

  return (
    <PhaseShell>
      {/* Top Sub-Mode Switcher: Story (8 Slides) & While Loop Field Guide (9 Lessons) */}
      <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-2 mb-3 z-20">
        <div className="flex items-center gap-2 bg-[#160a38]/90 border border-purple-400/35 rounded-full p-1">
          <button
            type="button"
            onClick={() => setSubTab('story')}
            className={`min-h-[38px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm transition cursor-pointer ${
              subTab === 'story'
                ? 'bg-orange-400 text-slate-950 shadow-md'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            📖 Adventure Story ({viewedSlides.length}/{STORY_SLIDES.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('theory')}
            className={`min-h-[38px] px-4 py-1.5 rounded-full font-display text-xs sm:text-sm transition cursor-pointer ${
              subTab === 'theory'
                ? 'bg-amber-400 text-slate-950 shadow-md'
                : 'text-slate-200 hover:text-white'
            }`}
          >
            📚 While Loop Guide ({completedLessons.length}/{THEORY_LESSONS.length})
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="btn-secondary text-xs sm:text-sm px-4 py-1.5"
        >
          Skip to Simulate Lab 🧪 →
        </button>
      </div>

      {subTab === 'story' ? (
        <>
          <div className="w-full max-w-5xl glass-card grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8 items-center fade-in-up z-20 my-auto">
            {/* Left Column: 1:1 Story Illustration */}
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 aspect-square max-h-[350px] sm:max-h-[400px] w-full bg-[#1a0a39]/80 flex items-center justify-center mx-auto">
              <StorySlideVisual slide={slide} />
            </div>

            {/* Right Column: Narrative, Concept & Dialogue */}
            <div className="flex flex-col items-start text-left justify-center gap-3.5 sm:gap-4">
              <div className="w-full flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-14 h-1.5 rounded-full bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.75)]" />
                  <span className="text-supporting text-orange-300 font-800">
                    Slide {slideIdx + 1} of {STORY_SLIDES.length} · {slide.concept}
                  </span>
                </div>
                <QuestionReplayButton
                  muted={muted}
                  label="Listen"
                  onReplay={() => narrateStorySlide(slide.body, slide.bubble, true)}
                />
              </div>

              <h2 className="text-section-heading text-amber-400 drop-shadow-md">
                {slide.title}
              </h2>

              <p className="text-body text-[16px] sm:text-[18px] text-slate-100 leading-relaxed drop-shadow-sm">
                {slide.body}
              </p>

              <div className="w-full bg-[#23164e] border-2 border-amber-400/60 rounded-2xl px-4 sm:px-5 py-3 text-center text-amber-300 font-display text-[15px] sm:text-[17px] flex items-center justify-center gap-2.5 shadow-lg">
                <span className="shrink-0">✨</span>
                <span className="leading-snug">&ldquo;{slide.quote}&rdquo;</span>
                <span className="shrink-0">✨</span>
              </div>

              <MascotBubble
                speaker={slide.speaker}
                mood={slide.mood}
                text={slide.bubble}
                size="lg"
              />
            </div>
          </div>

          {/* Bottom Navigation Row */}
          <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 mt-4 z-20 px-1">
            <button
              type="button"
              onClick={goPrev}
              disabled={slideIdx === 0}
              className="btn-secondary px-6 sm:px-8 disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-0.5 sm:gap-1">
                {STORY_SLIDES.map((_, i) => {
                  const seen = viewedSlides.includes(i);
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Go to slide ${i + 1}`}
                      onClick={() => setSlideIdx(i)}
                      className="w-8 h-8 flex items-center justify-center rounded-full cursor-pointer hover:bg-white/10 transition"
                    >
                      <span
                        className={`block rounded-full transition-all ${
                          i === slideIdx
                            ? 'w-4 h-4 bg-amber-400 shadow-[0_0_14px_rgba(250,204,21,0.9)]'
                            : seen
                              ? 'w-3 h-3 bg-purple-300/80'
                              : 'w-3 h-3 bg-white/30'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              {viewedSlides.length < STORY_SLIDES.length && slideIdx === STORY_SLIDES.length - 1 && (
                <span className="text-xs font-bold text-amber-200">
                  Viewed {viewedSlides.length}/{STORY_SLIDES.length} slides — visit all slides for Story completion
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={goNext}
              className="btn-gold px-7 sm:px-9 shadow-[0_0_30px_rgba(250,204,21,0.65)]"
            >
              <span>
                {slideIdx === STORY_SLIDES.length - 1 ? 'Open While Loop Guide 📚' : 'Next'}
              </span>
              <span>→</span>
            </button>
          </div>
        </>
      ) : (
        <div className="w-full max-w-5xl glass-card z-20 my-auto">
          <TheoryGuide
            completedLessons={completedLessons}
            onMarkLessonDone={onMarkLessonDone}
            onEnterSimulate={onDone}
          />
        </div>
      )}
    </PhaseShell>
  );
}
