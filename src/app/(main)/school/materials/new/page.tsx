'use client';

import { useCreateStudyMaterial } from '@/hooks/useCreateStudyMaterial';
import { useIsMobile } from '@/hooks/use-mobile';
import { StudyMaterialMobileForm } from '@/components/school/StudyMaterialMobileForm';
import {
  Div,
  Button,
  H2,
  FormField,
  Input,
  Textarea,
  Spinner,
  PageHeader,
  ResponsiveSelect,
} from '@/components/ui';
import { SessionPicker } from '@/components/shared/SessionPicker';

const CONTENT_TYPE_OPTIONS = [
  { value: 'text', label: 'Text' },
  { value: 'file', label: 'Image And PDF' },
  { value: 'youtube', label: 'Youtube Link' },
] as const;

export default function NewStudyMaterialPage() {
  const isMobile = useIsMobile();
  const {
    form, years, classes, subjects,
    isLoadingData, isLoadingSubjects, isSubmitting, isUploading,
    contentType, fileRef,
    handleSubmit, handleBack,
  } = useCreateStudyMaterial();

  const { register, formState: { errors }, watch } = form;

  if (isLoadingData && classes.length === 0) {
    return (
      <Div type="col" align="center" justify="center" className="py-20">
        <Spinner />
      </Div>
    );
  }

  if (isMobile) {
    return (
      <StudyMaterialMobileForm
        form={form}
        isSubmitting={isSubmitting || isUploading}
        onSubmit={handleSubmit}
        onCancel={handleBack}
        years={years}
        classes={classes}
        subjects={subjects}
        isLoadingSubjects={isLoadingSubjects}
        fileRef={fileRef}
      />
    );
  }

  return (
    <Div type="col" gap="lg" className="max-w-3xl">
      <PageHeader
        title="Add Material"
        backButton
        actions={<Button variant="outline" onClick={handleBack}>Cancel</Button>}
      />

      <form onSubmit={handleSubmit}>
        <Div type="col" gap="lg">
          <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-5">
            <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Course Details
            </H2>

            <SessionPicker years={years} value={form.watch('academic_year_id')}>
              <FormField label="Session *" error={errors.academic_year_id?.message}>
                <ResponsiveSelect
                  {...register('academic_year_id')}
                  defaultValue=""
                  customPlaceholder="Select session"
                  options={years.map((y) => ({ value: y.id, label: `${y.name}${y.is_current ? ' (Current)' : ''}` }))}
                />
              </FormField>
            </SessionPicker>

            <FormField label="Class *" error={errors.class_id?.message}>
              <ResponsiveSelect
                {...register('class_id')}
                defaultValue=""
                customPlaceholder="Select class"
                options={classes.map((c) => ({ value: c.id, label: c.name }))}
              />
            </FormField>

            <FormField label="Subject">
              <ResponsiveSelect
                {...register('subject_id')}
                defaultValue=""
                disabled={!watch('class_id') || isLoadingSubjects}
                customPlaceholder={
                  !watch('class_id')
                    ? 'Select subject'
                    : isLoadingSubjects
                      ? 'Loading subjects…'
                      : subjects.length === 0
                        ? 'No subjects mapped to this class'
                        : 'Select subject'
                }
                options={subjects.map((s) => ({ value: s.id, label: s.name }))}
              />
            </FormField>

            <FormField label="Document Title *" error={errors.title?.message}>
              <Input {...register('title')} placeholder="Enter Title" />
            </FormField>
          </Div>

          <Div type="col" gap="md" className="rounded-xl border border-border bg-card p-5">
            <H2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">
              Content
            </H2>

            <Div type="col" gap="sm">
              <p className="text-sm font-medium text-foreground">Study Document Content</p>
              <Div type="row" gap="xs">
                {CONTENT_TYPE_OPTIONS.map((opt) => (
                  <Button
                    key={opt.value}
                    type="button"
                    variant={contentType === opt.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => form.setValue('content_type', opt.value)}
                  >
                    {opt.label}
                  </Button>
                ))}
              </Div>
            </Div>

            {contentType === 'text' && (
              <FormField label="Study Document Text *">
                <Textarea
                  {...register('content_text')}
                  placeholder="Type something"
                  rows={8}
                />
              </FormField>
            )}

            {contentType === 'file' && (
              <FormField label="Upload File (Image / PDF) *">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
              </FormField>
            )}

            {contentType === 'youtube' && (
              <FormField label="YouTube Link *">
                <Input {...register('youtube_url')} placeholder="https://www.youtube.com/watch?v=..." />
              </FormField>
            )}
          </Div>

          <Div type="row" justify="end" gap="sm">
            <Button type="button" variant="outline" onClick={handleBack}>Cancel</Button>
            <Button type="submit" loading={isSubmitting || isUploading}>Save</Button>
          </Div>
        </Div>
      </form>
    </Div>
  );
}
