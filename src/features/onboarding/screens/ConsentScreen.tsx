import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import type { OnboardingScreenProps } from "@/navigation/types";
import { IconFlask, IconLock } from "@/shared/components/Icons/Icons";
import LoadProblem from "@/shared/components/LoadProblem/LoadProblem";
import { Colors } from "@/shared/constants/colors";
import { FontFamily } from "@/shared/constants/FontConstants";
import { usePatientDetails } from "@/shared/hooks/usePatient";

import ConsentCheck from "../components/ConsentCheck/ConsentCheck";
import DetailRow from "../components/DetailRow/DetailRow";
import DocSheet from "../components/DocSheet/DocSheet";
import InfoCard from "../components/InfoCard/InfoCard";
import OnboardingScreen from "../components/OnboardingScreen/OnboardingScreen";
import ShieldArt from "../components/ShieldArt/ShieldArt";
import { RECORD_TYPES } from "../constants";
import { useConsent } from "../hooks/useConsent";
import type { LegalDoc } from "../types";

type Props = OnboardingScreenProps<"Consent"> & {
  /** Runs once the documents are accepted. Setup's default: Connect your health records. */
  onAccepted?: () => void;
};

type Open = LegalDoc | "records" | null;

const RECORDS_SUMMARY = `${RECORD_TYPES[0]}, ${RECORD_TYPES[1].toLowerCase()} and ${RECORD_TYPES.length - 2} more`;

/**
 * The legal documents, one checkbox each (as the backend sends them). In setup it also says what
 * Inlay collects and who sees it. Later, when a document changes, it shows just that document.
 */
export default function ConsentScreen({ navigation, route, onAccepted }: Props) {
  const updateOnly = route.params?.updateOnly === true;
  const form = useConsent(onAccepted ?? (() => navigation.navigate("ConnectRecords")));
  const [open, setOpen] = useState<Open>(null);
  const practice = usePatientDetails().data?.practiceName;

  const doc = open && open !== "records" ? open : null;
  const loadDoc = useCallback(() => Promise.resolve(doc?.body ?? ""), [doc]);
  const close = () => setOpen(null);

  const title = updateOnly
    ? form.docs.length === 1
      ? `We updated our ${form.docs[0].title.toLowerCase()}`
      : "We updated our terms"
    : undefined;

  return (
    <OnboardingScreen
      title={title}
      description={updateOnly ? "Read what changed, then agree to keep using Inlay." : undefined}
      onBack={navigation.canGoBack() ? navigation.goBack : undefined}
      footerTitle="Agree and continue"
      onFooterPress={form.submit}
      footerLoading={form.saving}
      footerDisabled={form.loading || form.failed}
      error={form.formError}
    >
      {updateOnly ? null : (
        <>
          <ShieldArt />
          <InfoCard>
            <DetailRow
              icon={IconLock}
              label="Who sees them"
              strongLabel
              value={`You and ${practice ?? "your clinic"}`}
            />
            <DetailRow
              divider
              strongLabel
              icon={IconFlask}
              label="What we collect"
              value={RECORDS_SUMMARY}
              trailing={
                <Pressable accessibilityRole="link" onPress={() => setOpen("records")} hitSlop={8}>
                  <Text style={styles.seeAll}>See all</Text>
                </Pressable>
              }
            />
          </InfoCard>
        </>
      )}

      {form.loading ? (
        <ActivityIndicator color={Colors.primary} style={styles.loading} />
      ) : form.failed ? (
        <LoadProblem
          problem={form.problem}
          fallback="We couldn’t load the documents."
          onRetry={form.retry}
        />
      ) : (
        form.docs.map((d) => (
          <ConsentCheck
            key={d.id}
            checked={form.checked.has(d.id)}
            onToggle={() => form.toggle(d.id)}
            testID={`consent-${d.kind}`}
            parts={[`${d.checkboxText} `, { text: `Read the ${d.title.toLowerCase()}`, onPress: () => setOpen(d) }]}
          />
        ))
      )}

      <DocSheet
        visible={open === "records"}
        title="What we collect"
        lines={RECORD_TYPES}
        onClose={close}
      />
      <DocSheet visible={doc !== null} title={doc?.title ?? ""} load={loadDoc} onClose={close} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  seeAll: {
    fontFamily: FontFamily.medium,
    fontSize: 15,
    color: Colors.inkPrimary,
  },
  loading: { paddingVertical: 24 },
});
