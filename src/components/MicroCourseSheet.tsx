// ============================================================
// MicroCourseSheet – Browse & take free micro-courses
// For youth without certificates who want to offer services
// ============================================================
import { useState } from 'react';
import { X, ChevronRight, ChevronLeft, CheckCircle2, BookOpen, Star, Clock, Award } from 'lucide-react';
import { MICRO_COURSES } from '../data/microCoursesData';
import type { MicroCourse, CourseLesson } from '../types';

interface MicroCourseSheetProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  onCourseComplete?: (course: MicroCourse) => void;
}

type View = 'list' | 'course' | 'lesson' | 'complete';

export function MicroCourseSheet({ isOpen, onClose, initialCategory, onCourseComplete }: MicroCourseSheetProps) {
  const [view, setView] = useState<View>('list');
  const [activeCourse, setActiveCourse] = useState<MicroCourse | null>(null);
  const [activeLessonIdx, setActiveLessonIdx] = useState(0);
  const [completedCourseIds, setCompletedCourseIds] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const filteredCourses = initialCategory
    ? MICRO_COURSES.filter((c) => c.category === initialCategory)
    : MICRO_COURSES;

  function openCourse(course: MicroCourse) {
    setActiveCourse(course);
    setActiveLessonIdx(0);
    setView('course');
  }

  function startLesson() {
    setView('lesson');
  }

  function nextLesson() {
    if (!activeCourse) return;
    if (activeLessonIdx < activeCourse.lessons.length - 1) {
      setActiveLessonIdx((i) => i + 1);
    } else {
      // All lessons done
      setView('complete');
    }
  }

  function prevLesson() {
    if (activeLessonIdx > 0) {
      setActiveLessonIdx((i) => i - 1);
    } else {
      setView('course');
    }
  }

  function claimBadge() {
    if (!activeCourse) return;
    setCompletedCourseIds((prev) => new Set([...prev, activeCourse.id]));
    onCourseComplete?.(activeCourse);
    setView('list');
    setActiveCourse(null);
  }

  const lesson: CourseLesson | null = activeCourse ? activeCourse.lessons[activeLessonIdx] : null;

  return (
    <div className="opp-detail-overlay" onClick={view === 'list' ? onClose : undefined} style={{ zIndex: 700, alignItems: 'flex-end' }}>
      <div
        className="course-sheet-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="course-sheet-header">
          {view !== 'list' && (
            <button
              className="course-back-btn"
              onClick={() => view === 'lesson' ? prevLesson() : setView('list')}
              aria-label="Back"
            >
              <ChevronLeft style={{ width: 18, height: 18 }} />
            </button>
          )}
          <div style={{ flex: 1 }}>
            <span className="course-sheet-label">Free Micro-Courses</span>
            <h2 className="course-sheet-title">
              {view === 'list' && '🎓 Learn a Skill, Earn Stars'}
              {view === 'course' && activeCourse?.title}
              {view === 'lesson' && lesson?.title}
              {view === 'complete' && '🎉 Course Complete!'}
            </h2>
          </div>
          <button onClick={onClose} className="opp-detail-close" style={{ position: 'static' }} aria-label="Close">
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* ── LIST VIEW ── */}
        {view === 'list' && (
          <div className="course-list">
            <p className="course-list-intro">
              No certificate? No problem. Complete a free course, earn a profile badge, and unlock more opportunities.
            </p>
            <div className="course-grid">
              {filteredCourses.map((course) => {
                const done = completedCourseIds.has(course.id);
                return (
                  <button
                    key={course.id}
                    className={`course-card ${done ? 'course-card--done' : ''}`}
                    onClick={() => !done && openCourse(course)}
                  >
                    <span className="course-emoji">{course.emoji}</span>
                    <div className="course-card-body">
                      <span className="course-card-title">{course.title}</span>
                      <div className="course-card-meta">
                        <span><Clock style={{ width: 11, height: 11 }} /> {course.durationMinutes} min</span>
                        <span><BookOpen style={{ width: 11, height: 11 }} /> {course.lessons.length} lessons</span>
                        <span><Star style={{ width: 11, height: 11 }} /> +{course.starsOnComplete} stars</span>
                      </div>
                      {done && (
                        <span className="course-done-badge">
                          <CheckCircle2 style={{ width: 12, height: 12 }} /> {course.badgeLabel}
                        </span>
                      )}
                    </div>
                    {!done && <ChevronRight style={{ width: 16, height: 16, flexShrink: 0, color: 'var(--pf-text-secondary)' }} />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ── COURSE OVERVIEW VIEW ── */}
        {view === 'course' && activeCourse && (
          <div className="course-overview">
            <div className="course-hero">
              <span className="course-hero-emoji">{activeCourse.emoji}</span>
              <div className="course-hero-info">
                <div className="course-hero-meta">
                  <span><Clock style={{ width: 12, height: 12 }} /> {activeCourse.durationMinutes} min</span>
                  <span><BookOpen style={{ width: 12, height: 12 }} /> {activeCourse.lessons.length} lessons</span>
                  <span><Star style={{ width: 12, height: 12, color: '#f59e0b' }} /> +{activeCourse.starsOnComplete} stars on completion</span>
                </div>
                <p className="course-hero-desc">{activeCourse.description}</p>
              </div>
            </div>

            <div className="course-badge-preview">
              <Award style={{ width: 18, height: 18, color: 'var(--pf-blue)' }} />
              <span>You'll earn: <strong>{activeCourse.badgeLabel}</strong> on your profile</span>
            </div>

            <h3 className="course-lessons-heading">Lessons in this course</h3>
            <div className="course-lessons-list">
              {activeCourse.lessons.map((lesson, idx) => (
                <div key={lesson.id} className="course-lesson-item">
                  <span className="course-lesson-num">{idx + 1}</span>
                  <div>
                    <div className="course-lesson-name">{lesson.title}</div>
                    <div className="course-lesson-dur"><Clock style={{ width: 10, height: 10 }} /> {lesson.durationMinutes} min</div>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn btn-primary" style={{ width: '100%', marginTop: 20, justifyContent: 'center' }} onClick={startLesson}>
              Start Course
              <ChevronRight style={{ width: 14, height: 14 }} />
            </button>
          </div>
        )}

        {/* ── LESSON VIEW ── */}
        {view === 'lesson' && activeCourse && lesson && (
          <div className="course-lesson-view">
            {/* Progress bar */}
            <div className="course-progress-bar-wrap">
              <div
                className="course-progress-bar-fill"
                style={{ width: `${((activeLessonIdx + 1) / activeCourse.lessons.length) * 100}%` }}
              />
            </div>
            <span className="course-progress-label">
              Lesson {activeLessonIdx + 1} of {activeCourse.lessons.length}
            </span>

            <h3 className="course-lesson-title">{lesson.title}</h3>
            <p className="course-lesson-content">{lesson.content}</p>

            {lesson.tips.length > 0 && (
              <div className="course-tips-box">
                <span className="course-tips-heading">💡 Pro Tips</span>
                <ul className="course-tips-list">
                  {lesson.tips.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="course-lesson-nav">
              <button className="btn btn-secondary" onClick={prevLesson}>
                <ChevronLeft style={{ width: 14, height: 14 }} /> Back
              </button>
              <button className="btn btn-primary" onClick={nextLesson}>
                {activeLessonIdx < activeCourse.lessons.length - 1 ? 'Next Lesson' : 'Finish Course'}
                <ChevronRight style={{ width: 14, height: 14 }} />
              </button>
            </div>
          </div>
        )}

        {/* ── COMPLETE VIEW ── */}
        {view === 'complete' && activeCourse && (
          <div className="course-complete-view">
            <div className="course-complete-icon">{activeCourse.emoji}</div>
            <CheckCircle2 style={{ width: 48, height: 48, color: 'var(--pf-success, #22c55e)', margin: '0 auto 12px' }} />
            <h3 className="course-complete-heading">You did it!</h3>
            <p className="course-complete-desc">
              You've completed <strong>{activeCourse.title}</strong>. Your profile will show:
            </p>
            <div className="course-complete-badge">{activeCourse.badgeLabel}</div>
            <div className="course-complete-stars">
              <Star style={{ width: 18, height: 18, color: '#f59e0b' }} />
              <span>+{activeCourse.starsOnComplete} stars added to your profile</span>
            </div>
            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 24 }} onClick={claimBadge}>
              Claim My Badge
              <Award style={{ width: 14, height: 14 }} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

