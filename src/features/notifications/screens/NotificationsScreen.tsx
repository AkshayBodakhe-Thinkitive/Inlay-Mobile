import { Image, StyleSheet, Text, View } from 'react-native';

import type { AppStackScreenProps } from '@/navigation/types';
import LoadProblem from '@/shared/components/LoadProblem/LoadProblem';
import PageMessage from '@/shared/components/PageMessage/PageMessage';
import PageScreen from '@/shared/components/PageScreen/PageScreen';
import { Colors } from '@/shared/constants/colors';
import { FontFamily } from '@/shared/constants/FontConstants';
import { Type } from '@/shared/constants/typography';

import NoticeCard from '../components/NoticeCard/NoticeCard';
import { useMarkRead, useNotifications } from '../hooks/useNotifications';
import type { AppNotification } from '../types';
import { dayLabel, whenOf } from '../utils/when';

const BELL = require('../../../../assets/images/art-bell.png');

/**
 * Notifications (spec 70), from the bell on Home: what Inlay has told the patient, by day. Tapping
 * a card marks it read and opens what it's about; "Mark all read" clears them all, and the bell.
 */
export default function NotificationsScreen({ navigation }: AppStackScreenProps<'Notifications'>) {
  const now = new Date();
  const { loading, failed, groups, empty, unreadCount, problem, retry, refresh } = useNotifications(now);
  const { markRead, markAllRead } = useMarkRead();

  // An appointment has no page of its own yet, so it opens the To do list where it's listed.
  const open = (n: AppNotification) => {
    if (!n.read) markRead(n.id);
    const link = n.link;
    if (!link) return;
    if (link.type === 'biomarker') navigation.navigate('Biomarker', { id: link.id });
    else if (link.type === 'medication') navigation.navigate('Medicine', { id: link.id });
    else if (link.type === 'record_item') navigation.navigate('RecordItem', { id: link.id });
    else if (link.type === 'record') navigation.navigate('Tabs', { screen: 'Record' });
    else navigation.navigate('Tabs', { screen: 'ToDo' });
  };

  return (
    <PageScreen
      title="Notifications"
      onBack={navigation.goBack} onRefresh={refresh}
      action={unreadCount > 0 ? { label: 'Mark all read', onPress: markAllRead } : undefined}>
      {loading ? (
        <PageMessage>Loading…</PageMessage>
      ) : failed ? (
        <LoadProblem problem={problem} fallback="We couldn’t load your notifications." onRetry={retry} />
      ) : empty ? (
        <View style={styles.empty}>
          <Image source={BELL} style={styles.bell} accessibilityIgnoresInvertColors />
          <Text style={styles.emptyTitle}>No notifications yet</Text>
        </View>
      ) : (
        // The groups sit 12 apart, closer than a page's sections.
        <View style={styles.groups}>
          {groups.map((g) => (
            <View key={g.group} style={styles.group}>
              <Text style={styles.day} accessibilityRole="header">
                {dayLabel(g.group, now)}
              </Text>
              <View style={styles.list}>
                {g.items.map((n) => (
                  <NoticeCard
                    key={n.id}
                    notification={n}
                    when={whenOf(new Date(n.createdAt), now)}
                    onPress={() => open(n)}
                  />
                ))}
              </View>
            </View>
          ))}
        </View>
      )}
    </PageScreen>
  );
}


const styles = StyleSheet.create({
  groups: { gap: 12 },
  group: { gap: 12 },
  day: { fontFamily: FontFamily.medium, fontSize: 12, lineHeight: 16, color: Colors.chevron },
  list: { gap: 8 },
  empty: { alignItems: 'center', gap: 12, paddingVertical: 48 },
  bell: { width: 96, height: 96 },
  emptyTitle: { ...Type.section, color: Colors.detail },
});
