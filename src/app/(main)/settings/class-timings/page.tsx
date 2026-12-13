"use client";

import { useClassTimings } from "@/hooks/useClassTimings";
import {
  Div,
  P,
  Spinner,
  PageHeader,
  PageCol,
  EmptyState,
  ResponsiveSelect,
  PageHeaderConfig,
} from "@/components/ui";
import { CLASS_TIMINGS_PAGE } from "@/constants/school-settings.constants";
import { useIsMobile } from "@/hooks/use-mobile";
import { ClassTimingsMobile } from "@/components/settings/ClassTimingsMobile";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { usePermissions } from "@/hooks/usePermissions";

export default function ClassTimingsPage() {
  const isMobile = useIsMobile();
  const {
    classes,
    timings,
    isLoading,
    savingClassId,
    getOverrideForClass,
    setClassTiming,
  } = useClassTimings();
  const canUpdate = usePermissions().hasPermission(PERMISSIONS.schoolSettings.update);

  if (isLoading) {
    return (
      <PageCol>
        <Div type="row" justify="center" padding="p-12">
          <Spinner />
        </Div>
      </PageCol>
    );
  }

  const pageHeaderConfig: PageHeaderConfig = {
    title: CLASS_TIMINGS_PAGE.title,
    subtitle: CLASS_TIMINGS_PAGE.subtitle,
  };

  if (isMobile) {
    return (
      <ClassTimingsMobile
        classes={classes}
        timings={timings}
        savingClassId={savingClassId}
        readOnly={!canUpdate}
        getOverrideForClass={getOverrideForClass}
        onChange={setClassTiming}
      />
    );
  }

  return (
    <PageCol>
      <PageHeader {...pageHeaderConfig} />

      {classes.length === 0 ? (
        <EmptyState
          title="No classes found"
          description="Create classes first to assign timing overrides"
        />
      ) : (
        <Div variant="card" type="col" gap="none">
          {classes.map((cls) => (
            <Div
              key={cls.id}
              type="row"
              justify="between"
              align="center"
              padding="p-4"
            >
              <Div type="col" gap="xs">
                <P color="default" weight="medium">
                  {cls.name}
                </P>
                <P size="xs">
                  {getOverrideForClass(cls.id)
                    ? `Using: ${
                        timings.find(
                          (t) => t.id === getOverrideForClass(cls.id),
                        )?.name ?? "Custom"
                      }`
                    : "Using school default timing"}
                </P>
              </Div>
              <Div type="row" align="center" gap="sm">
                {savingClassId === cls.id && <Spinner size="sm" />}
                <ResponsiveSelect
                  value={getOverrideForClass(cls.id) ?? ""}
                  onChange={(e) =>
                    setClassTiming(cls.id, e.target.value || null)
                  }
                  disabled={!canUpdate || savingClassId === cls.id}
                  customPlaceholder="School Default"
                  options={timings.map((t) => ({ value: t.id, label: t.name }))}
                />
              </Div>
            </Div>
          ))}
        </Div>
      )}
    </PageCol>
  );
}
