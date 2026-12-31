import { Head } from '@inertiajs/react';
import CourseCurriculumSidebar from '@/Components/courses/CourseCurriculumSidebar';
import CourseHeroSection from '@/Components/courses/CourseHeroSection';
import CourseWorkspacePane from '@/Components/courses/CourseWorkspacePane';
import EmptyStateCard from '@/Components/molecules/EmptyStateCard';
import { isItemDone, useCourseLearningState } from '@/hooks/useCourseLearningState';
import AppLayout from '@/Layouts/AppLayout';
import type { CourseDetail } from '@/types/course';

export default function Show({ course }: { course: CourseDetail }) {
    const {
        steps,
        activeStep,
        prevStep,
        nextStep,
        readSet,
        filter,
        setFilter,
        selectStep,
        toggleLessonRead,
        stats,
        chapterProgress,
    } = useCourseLearningState(course);

    const firstIncomplete = steps.find((s) => !isItemDone(s.item, readSet)) ?? steps[0] ?? null;

    return (
        <AppLayout>
            <Head title={course.title} />
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
                <CourseHeroSection
                    course={course}
                    stats={stats}
                    chapterProgress={chapterProgress}
                    activeChapterId={activeStep?.chapterId ?? null}
                    nextActionId={firstIncomplete?.item.id ?? null}
                    onSelectStep={selectStep}
                />

                {steps.length === 0 ? (
                    <EmptyStateCard
                        icon="book"
                        title="Belum ada konten kursus"
                        reason="Materi dan latihan untuk kursus ini sedang disiapkan."
                        actionLabel="Kembali ke Kurikulum"
                        actionHref="/courses"
                    />
                ) : (
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                        <CourseCurriculumSidebar
                            steps={steps}
                            activeStepId={activeStep?.item.id ?? null}
                            activeStepNumber={activeStep?.stepNumber ?? 1}
                            readSet={readSet}
                            filter={filter}
                            stats={stats}
                            onFilterChange={setFilter}
                            onSelectStep={selectStep}
                        />
                        {activeStep && (
                            <CourseWorkspacePane
                                courseSlug={course.slug}
                                step={activeStep}
                                prevStep={prevStep}
                                nextStep={nextStep}
                                firstIncompleteId={firstIncomplete?.item.id ?? null}
                                isRead={readSet.has(activeStep.item.id)}
                                onToggleRead={() => toggleLessonRead(activeStep.item.id)}
                                onSelectStep={selectStep}
                            />
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
